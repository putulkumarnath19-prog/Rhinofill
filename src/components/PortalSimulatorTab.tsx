import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  FileCheck2,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import type { ProcessedImageResult, VaultData, VaultProfile } from '../types/vault';
import {
  attachBlobToFileInput,
  detectDocumentRequirement,
  getMasterDocByKind,
  toImageSpec,
} from '../utils/docMatcher';
import { formatKB, processImageToSpec } from '../utils/imageEngine';
import { INDIAN_STATES } from '../utils/sampleData';
import { validateVaultProfile } from '../utils/validator';

interface PortalSimulatorTabProps {
  vault: VaultData;
  onLoadSample: () => void;
  onGoToVault: () => void;
}

type TargetPortalType = 'apsc_portal' | 'custom_ai' | 'neet_portal' | 'ssc_portal';

interface PortalFieldDef {
  id: string;
  key: keyof VaultProfile;
  label: string;
  placeholder: string;
  type: 'text' | 'date' | 'email' | 'select';
  options?: string[];
  required?: boolean;
}

interface PortalFileSlot {
  id: string;
  label: string;
  hint: string;
  accept: string;
}

interface AiMappingRow {
  fieldId: string;
  vaultKey: string;
  confidence: number;
  reason: string;
  detectedWidth?: number;
  detectedHeight?: number;
  detectedMinKB?: number;
  detectedMaxKB?: number;
}

interface AttachedSlotResult {
  slotId: string;
  fileName: string;
  docLabel: string;
  sizeKB: number;
  width: number;
  height: number;
  minKB: number;
  maxKB: number;
  withinRange: boolean;
  dataUrl: string;
  rationale: string;
  domAttached: boolean;
}

function generateCaptchaCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function getPortalConfig(type: TargetPortalType): {
  url: string;
  title: string;
  badge: string;
  fields: PortalFieldDef[];
  fileSlots: PortalFileSlot[];
} {
  if (type === 'custom_ai') {
    return {
      url: 'https://state-portal.assam.gov.in/regional-recruitment/apply',
      title: 'Unfamiliar Regional Portal — AI Recognition Test Form',
      badge: 'Tricky Labels for AI Testing',
      fields: [
        { id: 'u_applicant', key: 'fullName', label: "Applicant's Legal Name (as in HSLC)", placeholder: 'Full name', type: 'text', required: true },
        { id: 'u_pita', key: 'fatherName', label: "Pita / Guardian's Name", placeholder: 'Father or guardian', type: 'text', required: true },
        { id: 'u_mata', key: 'motherName', label: "Mata's Full Name", placeholder: 'Mother name', type: 'text', required: true },
        { id: 'u_janm', key: 'dob', label: 'Janm Tarikh / Date of Birth', placeholder: '', type: 'date', required: true },
        { id: 'u_sex', key: 'gender', label: 'Applicant Gender', placeholder: '', type: 'select', options: ['Male', 'Female', 'Other'], required: true },
        { id: 'u_caste', key: 'category', label: 'Social / Reservation Group', placeholder: '', type: 'select', options: ['General', 'OBC', 'SC', 'ST', 'EWS'], required: true },
        { id: 'u_uid', key: 'aadhaarNumber', label: 'Unique ID Ref (UID / Aadhaar)', placeholder: '12-digit UID', type: 'text' },
        { id: 'u_cell', key: 'mobile', label: 'Contact Cell Number', placeholder: '10 digits', type: 'text', required: true },
        { id: 'u_mail', key: 'email', label: 'Electronic Mail ID', placeholder: 'email@example.in', type: 'email', required: true },
        { id: 'u_addr', key: 'permanentAddress', label: 'Permanent Village / Locality', placeholder: 'Residential address', type: 'text', required: true },
        { id: 'u_dom', key: 'state', label: 'Domicile State / UT', placeholder: '', type: 'select', options: INDIAN_STATES, required: true },
        { id: 'u_zilla', key: 'district', label: 'Home Zilla / Dist.', placeholder: 'District', type: 'text', required: true },
        { id: 'u_postal', key: 'pinCode', label: 'Postal Code', placeholder: '6 digits', type: 'text', required: true },
        { id: 'u_mboard', key: 'tenthBoard', label: 'Matriculation Board', placeholder: 'SEBA / CBSE', type: 'text' },
        { id: 'u_mroll', key: 'tenthRollNo', label: 'HSLC Exam Roll', placeholder: 'Roll No', type: 'text' },
        { id: 'u_mpct', key: 'tenthPercentage', label: 'HSLC Aggregate (%)', placeholder: '%', type: 'text' },
        { id: 'u_hsboard', key: 'twelfthBoard', label: 'Higher Secondary Board', placeholder: 'AHSEC / CBSE', type: 'text' },
        { id: 'u_hsroll', key: 'twelfthRollNo', label: 'HS / 10+2 Roll No', placeholder: 'Roll No', type: 'text' },
        { id: 'u_hspct', key: 'twelfthPercentage', label: '10+2 Overall Marks (%)', placeholder: '%', type: 'text' },
      ],
      fileSlots: [
        { id: 'slot_pic', label: 'Recent Color Passport Pic (210x270 px, 20-50 KB)', hint: 'Upload JPG photograph', accept: 'image/jpeg,image/png' },
        { id: 'slot_sig', label: 'Specimen Running Signature (180x60 px, 10-30 KB)', hint: 'Upload JPG signature', accept: 'image/jpeg,image/png' },
        { id: 'slot_hslc', label: 'HSLC / 10th Marksheet Proof (max 250 KB)', hint: 'Optional document image', accept: 'image/jpeg,image/png' },
      ],
    };
  }

  if (type === 'neet_portal') {
    return {
      url: 'https://examinationservices.nic.in/neet-ug/ApplicationForm.aspx',
      title: 'NEET (UG) — Online Application Form Simulator',
      badge: 'NTA Preset Rules',
      fields: [
        { id: 'fullName', key: 'fullName', label: "Candidate's Name", placeholder: 'Full name', type: 'text', required: true },
        { id: 'fatherName', key: 'fatherName', label: "Father's Name", placeholder: "Father's name", type: 'text', required: true },
        { id: 'motherName', key: 'motherName', label: "Mother's Name", placeholder: "Mother's name", type: 'text', required: true },
        { id: 'dob', key: 'dob', label: 'Date of Birth', placeholder: '', type: 'date', required: true },
        { id: 'gender', key: 'gender', label: 'Gender', placeholder: '', type: 'select', options: ['Male', 'Female', 'Other'], required: true },
        { id: 'category', key: 'category', label: 'Category', placeholder: '', type: 'select', options: ['General', 'OBC', 'SC', 'ST', 'EWS'], required: true },
        { id: 'aadhaarNumber', key: 'aadhaarNumber', label: 'Aadhaar Number', placeholder: 'XXXX-XXXX-0000', type: 'text' },
        { id: 'mobile', key: 'mobile', label: 'Mobile Number', placeholder: '10 digits', type: 'text', required: true },
        { id: 'email', key: 'email', label: 'Email ID', placeholder: 'email@example.in', type: 'email', required: true },
        { id: 'permanentAddress', key: 'permanentAddress', label: 'Permanent Address', placeholder: 'Address', type: 'text', required: true },
        { id: 'state', key: 'state', label: 'State / UT', placeholder: '', type: 'select', options: INDIAN_STATES, required: true },
        { id: 'district', key: 'district', label: 'District', placeholder: 'District', type: 'text', required: true },
        { id: 'pinCode', key: 'pinCode', label: 'PIN Code', placeholder: '6 digits', type: 'text', required: true },
        { id: 'tenthBoard', key: 'tenthBoard', label: '10th Board', placeholder: 'CBSE / SEBA', type: 'text' },
        { id: 'tenthRollNo', key: 'tenthRollNo', label: '10th Roll Number', placeholder: 'Roll No', type: 'text' },
        { id: 'tenthPercentage', key: 'tenthPercentage', label: '10th Percentage (%)', placeholder: '%', type: 'text' },
        { id: 'twelfthBoard', key: 'twelfthBoard', label: '12th Board', placeholder: 'CBSE / AHSEC', type: 'text' },
        { id: 'twelfthRollNo', key: 'twelfthRollNo', label: '12th Roll Number', placeholder: 'Roll No', type: 'text' },
        { id: 'twelfthPercentage', key: 'twelfthPercentage', label: '12th Percentage (%)', placeholder: '%', type: 'text' },
      ],
      fileSlots: [
        { id: 'neet_photo', label: 'Passport Photograph (200x230 px, 10-200 KB)', hint: 'JPG required', accept: 'image/jpeg,image/png' },
        { id: 'neet_sig', label: 'Candidate Signature (140x60 px, 4-30 KB)', hint: 'JPG required', accept: 'image/jpeg,image/png' },
        { id: 'neet_cert', label: 'Class 10th Certificate / Marksheet (max 250 KB)', hint: 'Optional document', accept: 'image/jpeg,image/png' },
      ],
    };
  }

  if (type === 'ssc_portal') {
    return {
      url: 'https://ssc.gov.in/portal/one-time-registration/apply',
      title: 'SSC Combined Examination — Application Simulator',
      badge: 'SSC Strict KB Limits',
      fields: [
        { id: 'fullName', key: 'fullName', label: 'Candidate Name', placeholder: 'Full name', type: 'text', required: true },
        { id: 'fatherName', key: 'fatherName', label: "Father's Name", placeholder: "Father's name", type: 'text', required: true },
        { id: 'motherName', key: 'motherName', label: "Mother's Name", placeholder: "Mother's name", type: 'text', required: true },
        { id: 'dob', key: 'dob', label: 'Date of Birth', placeholder: '', type: 'date', required: true },
        { id: 'gender', key: 'gender', label: 'Gender', placeholder: '', type: 'select', options: ['Male', 'Female', 'Other'], required: true },
        { id: 'category', key: 'category', label: 'Reservation Category', placeholder: '', type: 'select', options: ['General', 'OBC', 'SC', 'ST', 'EWS'], required: true },
        { id: 'aadhaarNumber', key: 'aadhaarNumber', label: 'Aadhaar ID', placeholder: 'XXXX-XXXX-0000', type: 'text' },
        { id: 'mobile', key: 'mobile', label: 'Mobile Number', placeholder: '10 digits', type: 'text', required: true },
        { id: 'email', key: 'email', label: 'Email Address', placeholder: 'email@example.in', type: 'email', required: true },
        { id: 'permanentAddress', key: 'permanentAddress', label: 'Permanent Address', placeholder: 'Address', type: 'text', required: true },
        { id: 'state', key: 'state', label: 'State', placeholder: '', type: 'select', options: INDIAN_STATES, required: true },
        { id: 'district', key: 'district', label: 'District', placeholder: 'District', type: 'text', required: true },
        { id: 'pinCode', key: 'pinCode', label: 'PIN Code', placeholder: '6 digits', type: 'text', required: true },
        { id: 'tenthBoard', key: 'tenthBoard', label: 'Matriculation Board', placeholder: 'SEBA / CBSE', type: 'text' },
        { id: 'tenthRollNo', key: 'tenthRollNo', label: 'Matric Roll Number', placeholder: 'Roll No', type: 'text' },
        { id: 'tenthPercentage', key: 'tenthPercentage', label: '10th Percentage (%)', placeholder: '%', type: 'text' },
        { id: 'twelfthBoard', key: 'twelfthBoard', label: '12th Board', placeholder: 'AHSEC / CBSE', type: 'text' },
        { id: 'twelfthRollNo', key: 'twelfthRollNo', label: '12th Roll Number', placeholder: 'Roll No', type: 'text' },
        { id: 'twelfthPercentage', key: 'twelfthPercentage', label: '12th Percentage (%)', placeholder: '%', type: 'text' },
      ],
      fileSlots: [
        { id: 'ssc_photo', label: 'Passport Photo 3.5x4.5cm (275x354 px, 20-50 KB)', hint: 'Strict 20-50 KB', accept: 'image/jpeg,image/png' },
        { id: 'ssc_sig', label: 'Candidate Signature (140x60 px, 10-20 KB)', hint: 'Strict 10-20 KB', accept: 'image/jpeg,image/png' },
      ],
    };
  }

  return {
    url: 'https://apscrecruitment.in/cce/online-application',
    title: 'APSC Assam CCE — Online Application Simulator',
    badge: 'Assam State Rules',
    fields: [
      { id: 'fullName', key: 'fullName', label: "Candidate's Full Name", placeholder: 'Full name', type: 'text', required: true },
      { id: 'fatherName', key: 'fatherName', label: "Father's Name", placeholder: "Father's name", type: 'text', required: true },
      { id: 'motherName', key: 'motherName', label: "Mother's Name", placeholder: "Mother's name", type: 'text', required: true },
      { id: 'dob', key: 'dob', label: 'Date of Birth', placeholder: '', type: 'date', required: true },
      { id: 'gender', key: 'gender', label: 'Gender', placeholder: '', type: 'select', options: ['Male', 'Female', 'Other'], required: true },
      { id: 'category', key: 'category', label: 'Reservation Category', placeholder: '', type: 'select', options: ['General', 'OBC', 'SC', 'ST', 'EWS'], required: true },
      { id: 'aadhaarNumber', key: 'aadhaarNumber', label: 'Aadhaar Verification ID', placeholder: 'XXXX-XXXX-0000', type: 'text' },
      { id: 'mobile', key: 'mobile', label: 'Mobile Number', placeholder: '10 digits', type: 'text', required: true },
      { id: 'email', key: 'email', label: 'Email ID', placeholder: 'email@example.in', type: 'email', required: true },
      { id: 'permanentAddress', key: 'permanentAddress', label: 'Permanent Address', placeholder: 'Address', type: 'text', required: true },
      { id: 'state', key: 'state', label: 'Domicile State', placeholder: '', type: 'select', options: INDIAN_STATES, required: true },
      { id: 'district', key: 'district', label: 'Home District', placeholder: 'District', type: 'text', required: true },
      { id: 'pinCode', key: 'pinCode', label: 'PIN Code', placeholder: '6 digits', type: 'text', required: true },
      { id: 'tenthBoard', key: 'tenthBoard', label: 'HSLC / 10th Board', placeholder: 'SEBA / CBSE', type: 'text' },
      { id: 'tenthRollNo', key: 'tenthRollNo', label: 'HSLC Roll Number', placeholder: 'Roll No', type: 'text' },
      { id: 'tenthPercentage', key: 'tenthPercentage', label: 'HSLC Percentage (%)', placeholder: '%', type: 'text' },
      { id: 'twelfthBoard', key: 'twelfthBoard', label: 'HS / 12th Board', placeholder: 'AHSEC / CBSE', type: 'text' },
      { id: 'twelfthRollNo', key: 'twelfthRollNo', label: 'HS Roll Number', placeholder: 'Roll No', type: 'text' },
      { id: 'twelfthPercentage', key: 'twelfthPercentage', label: 'HS Percentage (%)', placeholder: '%', type: 'text' },
    ],
    fileSlots: [
      { id: 'apsc_photo', label: 'APSC Passport Photograph (210x270 px, 20-50 KB)', hint: 'Light background JPG', accept: 'image/jpeg,image/png' },
      { id: 'apsc_sig', label: 'Candidate Signature (180x60 px, 10-30 KB)', hint: 'Running hand JPG', accept: 'image/jpeg,image/png' },
      { id: 'apsc_hslc', label: 'HSLC Admit / 10th Marksheet (max 250 KB)', hint: 'Optional document', accept: 'image/jpeg,image/png' },
    ],
  };
}

export function PortalSimulatorTab({
  vault,
  onLoadSample,
  onGoToVault,
}: PortalSimulatorTabProps) {
  const [targetPortal, setTargetPortal] = useState<TargetPortalType>('apsc_portal');
  const [values, setValues] = useState<Record<string, string>>({});
  const [filledIds, setFilledIds] = useState<Set<string>>(new Set());
  const [attachedDocs, setAttachedDocs] = useState<Record<string, AttachedSlotResult>>({});
  const [captchaCode, setCaptchaCode] = useState<string>(() => generateCaptchaCode());
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaError, setCaptchaError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiMappings, setAiMappings] = useState<AiMappingRow[]>([]);
  const [showAiReport, setShowAiReport] = useState(false);
  const [showValidationPanel, setShowValidationPanel] = useState(false);
  const [isFilling, setIsFilling] = useState(false);
  const [isAiRunning, setIsAiRunning] = useState(false);

  // Pre-Submission User Confirmation Modal
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [declaredChecked, setDeclaredChecked] = useState(false);
  const [revealAadhaarInConfirm, setRevealAadhaarInConfirm] = useState(false);
  const [submitReceipt, setSubmitReceipt] = useState<string | null>(null);

  const captchaCanvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const config = useMemo(() => getPortalConfig(targetPortal), [targetPortal]);
  const validation = useMemo(() => validateVaultProfile(vault), [vault]);

  const drawCaptcha = useCallback((code: string) => {
    const canvas = captchaCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#F1F5F4';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(33, 68, 67, 0.25)' : 'rgba(242, 172, 41, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
      ctx.stroke();
    }

    ctx.font = 'bold 22px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    const spacing = canvas.width / (code.length + 1);
    for (let i = 0; i < code.length; i++) {
      ctx.save();
      const x = spacing * (i + 0.85);
      const y = canvas.height / 2 + (Math.random() * 6 - 3);
      const angle = (Math.random() - 0.5) * 0.28;
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = i % 2 === 0 ? '#214443' : '#334155';
      ctx.fillText(code[i], 0, 0);
      ctx.restore();
    }
  }, []);

  useEffect(() => {
    drawCaptcha(captchaCode);
  }, [captchaCode, drawCaptcha]);

  function refreshCaptcha() {
    setCaptchaCode(generateCaptchaCode());
    setCaptchaInput('');
    setCaptchaError(null);
  }

  function resetPortal(nextPortal?: TargetPortalType) {
    if (nextPortal) setTargetPortal(nextPortal);
    setValues({});
    setFilledIds(new Set());
    setAttachedDocs({});
    setToastMessage(null);
    setAiError(null);
    setAiMappings([]);
    setShowAiReport(false);
    setSubmitReceipt(null);
    setConfirmOpen(false);
    setDeclaredChecked(false);
    refreshCaptcha();
  }

  async function autoAttachDocuments(aiOverrideMap?: Map<string, AiMappingRow>) {
    const nextAttached: Record<string, AttachedSlotResult> = {};
    let attachedCount = 0;

    for (const slot of config.fileSlots) {
      const aiRow = aiOverrideMap?.get(slot.id);
      const fallbackKind =
        aiRow?.vaultKey === 'passportPhoto' ||
        aiRow?.vaultKey === 'signature' ||
        aiRow?.vaultKey === 'marksheet'
          ? aiRow.vaultKey
          : undefined;

      const req = detectDocumentRequirement(slot.label + ' ' + slot.hint, fallbackKind, {
        width: aiRow?.detectedWidth,
        height: aiRow?.detectedHeight,
        minKB: aiRow?.detectedMinKB,
        maxKB: aiRow?.detectedMaxKB,
      });

      const masterDoc = getMasterDocByKind(vault.documents, req.docKind);
      if (!masterDoc) continue;

      if (req.docKind === 'marksheet') {
        const spec = toImageSpec(req, slot.id, slot.label);
        const processed: ProcessedImageResult = await processImageToSpec(masterDoc.dataUrl, {
          ...spec,
          sourceDoc: 'passportPhoto',
        });
        const domAttached = attachBlobToFileInput(
          fileInputRefs.current[slot.id] || null,
          processed.blob,
          spec.downloadName
        );
        nextAttached[slot.id] = {
          slotId: slot.id,
          fileName: spec.downloadName,
          docLabel: '10th Marksheet / ID',
          sizeKB: processed.sizeKB,
          width: spec.width,
          height: spec.height,
          minKB: spec.minKB,
          maxKB: spec.maxKB,
          withinRange: processed.withinRange,
          dataUrl: processed.dataUrl,
          rationale: req.rationale,
          domAttached,
        };
        attachedCount += 1;
      } else {
        const spec = toImageSpec(req, slot.id, slot.label);
        const processed = await processImageToSpec(masterDoc.dataUrl, spec);
        const domAttached = attachBlobToFileInput(
          fileInputRefs.current[slot.id] || null,
          processed.blob,
          spec.downloadName
        );
        nextAttached[slot.id] = {
          slotId: slot.id,
          fileName: spec.downloadName,
          docLabel: req.docKind === 'signature' ? 'Signature Scan' : 'Passport Photo',
          sizeKB: processed.sizeKB,
          width: spec.width,
          height: spec.height,
          minKB: spec.minKB,
          maxKB: spec.maxKB,
          withinRange: processed.withinRange,
          dataUrl: processed.dataUrl,
          rationale: req.rationale,
          domAttached,
        };
        attachedCount += 1;
      }
    }

    setAttachedDocs(nextAttached);
    return attachedCount;
  }

  async function handleOneClickLocalFill() {
    const t0 = performance.now();
    setIsFilling(true);
    setAiError(null);
    setSubmitReceipt(null);

    const nextVals: Record<string, string> = {};
    const nextFilled = new Set<string>();

    for (const f of config.fields) {
      const raw = vault.profile[f.key] || '';
      if (raw.trim().length > 0) {
        nextVals[f.id] = f.key === 'aadhaarNumber' ? `XXXX-XXXX-${raw.slice(-4)}` : raw;
        nextFilled.add(f.id);
      }
    }

    setValues(nextVals);
    setFilledIds(nextFilled);
    const attachedCount = await autoAttachDocuments();
    const secs = Math.max(0.1, (performance.now() - t0) / 1000).toFixed(1);
    setIsFilling(false);

    if (nextFilled.size === 0 && attachedCount === 0) {
      setToastMessage('RHINO Vault is empty — load sample student data or fill your profile first.');
      return;
    }

    setToastMessage(
      `${nextFilled.size} fields filled & ${attachedCount} document(s) auto-selected, resized & attached in ${secs}s — enter CAPTCHA & confirm before submit`
    );
  }

  async function handleAiRecognizeAndFill() {
    const t0 = performance.now();
    setIsAiRunning(true);
    setAiError(null);
    setSubmitReceipt(null);

    // Send ONLY empty form field schema metadata — NEVER user personal values!
    const descriptors = [
      ...config.fields.map((f) => ({
        id: f.id,
        label: f.label,
        name: f.id,
        placeholder: f.placeholder,
        type: f.type,
        options: f.options,
      })),
      ...config.fileSlots.map((s) => ({
        id: s.id,
        label: s.label,
        name: s.id,
        type: 'file',
        accept: s.accept,
        surroundingText: s.hint,
      })),
      {
        id: 'portal_captcha',
        label: 'Security Verification PIN (CAPTCHA)',
        name: 'captcha',
        type: 'text',
      },
    ];

    try {
      const resp = await fetch('/api/ai/map-fields', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          portalTitle: config.title,
          portalUrl: config.url,
          fields: descriptors,
        }),
      });
      const data = (await resp.json()) as {
        detectedPortal?: string;
        mappings?: AiMappingRow[];
        error?: string;
      };
      if (!resp.ok) {
        throw new Error(data.error || 'Gemini AI recognition failed.');
      }

      const rows = Array.isArray(data.mappings) ? data.mappings : [];
      setAiMappings(rows);
      setShowAiReport(true);

      const mapById = new Map(rows.map((r) => [r.fieldId, r]));
      const nextVals: Record<string, string> = {};
      const nextFilled = new Set<string>();

      for (const f of config.fields) {
        const mapped = mapById.get(f.id);
        const key = mapped?.vaultKey as keyof VaultProfile | undefined;
        if (!key || !(key in vault.profile)) continue;
        const val = vault.profile[key] || '';
        if (val.trim().length > 0) {
          nextVals[f.id] = key === 'aadhaarNumber' ? `XXXX-XXXX-${val.slice(-4)}` : val;
          nextFilled.add(f.id);
        }
      }

      setValues(nextVals);
      setFilledIds(nextFilled);
      const attachedCount = await autoAttachDocuments(mapById);
      const secs = Math.max(0.2, (performance.now() - t0) / 1000).toFixed(1);

      setToastMessage(
        `Gemini AI mapped ${rows.length} fields, filled ${nextFilled.size} values & auto-attached ${attachedCount} resized file(s) in ${secs}s.`
      );
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach AI field recognizer.');
    } finally {
      setIsAiRunning(false);
    }
  }

  function handleRequestSubmit(e: React.FormEvent) {
    e.preventDefault();
    setCaptchaError(null);

    if (captchaInput.trim().toUpperCase() !== captchaCode) {
      setCaptchaError('Security CAPTCHA does not match. Please verify the characters shown.');
      return;
    }

    // Priority #5: Always require explicit user confirmation before final submission!
    setDeclaredChecked(false);
    setRevealAadhaarInConfirm(false);
    setConfirmOpen(true);
  }

  function handleConfirmFinalSubmit() {
    if (!declaredChecked) return;
    setConfirmOpen(false);
    const code =
      targetPortal === 'apsc_portal'
        ? 'APSC'
        : targetPortal === 'custom_ai'
        ? 'ASSAM'
        : targetPortal === 'neet_portal'
        ? 'NTA'
        : 'SSC';
    const refId = `RHINO-${code}-${Math.floor(10000000 + Math.random() * 90000000)}`;
    const applicantName =
      values[config.fields.find((f) => f.key === 'fullName')?.id || ''] ||
      vault.profile.fullName ||
      'Applicant';
    setSubmitReceipt(
      `User-confirmed submission completed locally for ${applicantName} · Reference ID ${refId} (No personal data left your device).`
    );
  }

  function fieldClass(fieldId: string): string {
    const isFilled = filledIds.has(fieldId);
    return `w-full min-h-[42px] rounded-xl border px-3 py-2 text-sm transition-colors focus:outline-none focus:ring-2 ${
      isFilled
        ? 'border-emerald-500 bg-emerald-50/75 text-emerald-950 font-medium focus:border-emerald-600 focus:ring-emerald-500/20'
        : 'border-[#CBD8D7] bg-white text-[#162B2A] focus:border-[#214443] focus:ring-[#214443]/20'
    }`;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5 pb-28 md:pb-24">
      {/* Header & Portal Switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#DCE6E5] pb-4">
        <div>
          <h1 className="font-display text-xl sm:text-3xl font-extrabold text-[#162B2A] tracking-tight">
            Live Portal Autofill Simulator
          </h1>
          <p className="mt-1 text-sm text-[#536867]">
            Test AI field recognition, automatic document resizing, validation, and user confirmation before submit.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex flex-wrap rounded-2xl border border-[#DCE6E5] bg-white p-1 gap-0.5">
            {(
              [
                ['apsc_portal', 'APSC Assam'],
                ['custom_ai', 'AI Test Form'],
                ['neet_portal', 'NEET UG'],
                ['ssc_portal', 'SSC'],
              ] as [TargetPortalType, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => resetPortal(id)}
                className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  targetPortal === id
                    ? 'bg-[#214443] text-white'
                    : 'text-[#536867] hover:text-[#162B2A]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => resetPortal()}
            className="min-h-[42px] px-3.5 py-2 rounded-full border border-[#DCE6E5] bg-white text-xs font-semibold text-[#162B2A] hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Priority #4: Pre-Fill Profile Validation Bar */}
      <section className="rounded-2xl border border-[#DCE6E5] bg-white p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 font-bold ${
                validation.errors.length === 0 ? 'text-emerald-700' : 'text-amber-800'
              }`}
            >
              {validation.errors.length === 0 ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-amber-600" />
              )}
              <span>
                {validation.errors.length === 0
                  ? 'Pre-Fill Validation Passed'
                  : `${validation.errors.length} Error(s) Found Before Filling`}
              </span>
            </span>
            <span className="text-[#536867] font-mono tabular-nums">
              {validation.passed.length} passed · {validation.warnings.length} warning(s) ·{' '}
              {validation.scorePct}% ready
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowValidationPanel((v) => !v)}
              className="min-h-[38px] px-3 py-1.5 rounded-full border border-[#DCE6E5] text-xs font-semibold text-[#162B2A] hover:bg-slate-50 cursor-pointer"
            >
              {showValidationPanel ? 'Hide Checklist' : 'Inspect Validation'}
            </button>
            {validation.errors.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={onLoadSample}
                  className="min-h-[38px] px-3 py-1.5 rounded-full bg-[#F2AC29] text-[#162B2A] text-xs font-bold hover:bg-[#E0991B] cursor-pointer"
                >
                  Load Sample Data
                </button>
                <button
                  type="button"
                  onClick={onGoToVault}
                  className="min-h-[38px] px-3 py-1.5 rounded-full bg-[#214443] text-white text-xs font-semibold hover:bg-[#183231] cursor-pointer"
                >
                  Fix in Vault
                </button>
              </>
            )}
          </div>
        </div>

        {showValidationPanel && (
          <div className="border-t border-slate-100 pt-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {validation.issues
              .filter((i) => i.severity !== 'pass')
              .map((issue) => (
                <div
                  key={issue.id}
                  className={`rounded-xl border px-3 py-2 text-xs ${
                    issue.severity === 'error'
                      ? 'border-rose-200 bg-rose-50 text-rose-900'
                      : 'border-amber-200 bg-amber-50 text-amber-900'
                  }`}
                >
                  <p className="font-bold">{issue.label}</p>
                  <p className="text-[11px] mt-0.5 leading-snug">{issue.message}</p>
                </div>
              ))}
            {validation.errors.length === 0 && validation.warnings.length === 0 && (
              <p className="text-xs text-emerald-700 font-medium">
                All required fields, checksums, and documents passed pre-fill verification.
              </p>
            )}
          </div>
        )}
      </section>

      {toastMessage && (
        <div
          role="status"
          className="rounded-xl border border-[#F2AC29]/50 bg-[#214443] text-white px-4 py-3 flex items-center gap-3 shadow-sm"
        >
          <CheckCircle2 className="h-5 w-5 text-[#F2AC29] shrink-0" />
          <span className="text-xs sm:text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {aiError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 flex items-center gap-2.5 text-rose-900 text-xs sm:text-sm font-medium"
        >
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>{aiError}</span>
        </div>
      )}

      {submitReceipt && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 flex items-center gap-3 text-emerald-950"
        >
          <ShieldCheck className="h-5 w-5 text-emerald-700 shrink-0" />
          <span className="text-xs sm:text-sm font-semibold">{submitReceipt}</span>
        </div>
      )}

      {/* AI Field Recognition Report Drawer */}
      {showAiReport && aiMappings.length > 0 && (
        <section className="rounded-2xl border border-[#214443]/30 bg-white overflow-hidden">
          <div className="bg-[#214443] text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold">
              <Sparkles className="h-4 w-4 text-[#F2AC29]" />
              <span>Gemini AI Field Recognition Report ({aiMappings.length} mapped)</span>
            </div>
            <button
              type="button"
              onClick={() => setShowAiReport(false)}
              className="text-xs text-white/80 hover:text-white cursor-pointer"
            >
              Hide
            </button>
          </div>
          <div className="max-h-60 overflow-y-auto overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F6F9F9] border-b border-slate-200 text-[#536867]">
                <tr>
                  <th className="py-2 px-3">Portal Field ID</th>
                  <th className="py-2 px-3">Matched Vault Key</th>
                  <th className="py-2 px-3">Confidence</th>
                  <th className="py-2 px-3">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {aiMappings.map((row) => (
                  <tr key={row.fieldId}>
                    <td className="py-2 px-3 font-mono text-[#162B2A]">{row.fieldId}</td>
                    <td className="py-2 px-3 font-mono font-semibold text-emerald-700">
                      {row.vaultKey}
                    </td>
                    <td className="py-2 px-3 font-mono tabular-nums text-[#536867]">
                      {Math.round(row.confidence * 100)}%
                    </td>
                    <td className="py-2 px-3 text-[#536867]">{row.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Mock Browser Portal Window */}
      <div className="rounded-2xl border border-[#CBD8D7] bg-white overflow-hidden">
        <div className="border-b border-slate-200 bg-[#F1F5F4] px-4 py-2.5 flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          </div>
          <div className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 flex items-center gap-2 text-xs text-[#536867] font-mono truncate">
            <Lock className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            <span className="truncate">{config.url}</span>
          </div>
        </div>

        <div className="bg-[#214443] text-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-medium text-[#F2AC29]">
              Simulated Examination Portal · {config.badge}
            </p>
            <h2 className="font-display text-base sm:text-lg font-bold mt-0.5">{config.title}</h2>
          </div>
          <span className="text-[11px] text-white/75 font-mono">
            AI sends labels only · zero PII sent
          </span>
        </div>

        <form onSubmit={handleRequestSubmit} className="p-5 sm:p-6 space-y-6">
          {/* Dynamic Form Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {config.fields.map((field) => (
              <div
                key={field.id}
                className={field.key === 'permanentAddress' ? 'sm:col-span-2 lg:col-span-3' : ''}
              >
                <label htmlFor={`sim-${field.id}`} className="block text-xs font-medium text-[#536867] mb-1">
                  {field.label}
                  {field.required ? ' *' : ''}
                </label>
                {field.type === 'select' ? (
                  <select
                    id={`sim-${field.id}`}
                    value={values[field.id] || ''}
                    onChange={(e) => setValues((prev) => ({ ...prev, [field.id]: e.target.value }))}
                    className={fieldClass(field.id)}
                  >
                    <option value="">-- Select --</option>
                    {(field.options || []).map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={`sim-${field.id}`}
                    type={field.type}
                    value={values[field.id] || ''}
                    onChange={(e) => setValues((prev) => ({ ...prev, [field.id]: e.target.value }))}
                    placeholder={field.placeholder}
                    className={`${fieldClass(field.id)} ${
                      ['dob', 'aadhaarNumber', 'mobile', 'pinCode', 'tenthRollNo', 'tenthPercentage', 'twelfthRollNo', 'twelfthPercentage'].includes(field.key)
                        ? 'font-mono tabular-nums'
                        : ''
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Priority #3: Automatic Document Selection & Resized File Inputs */}
          <div className="border-t border-slate-200 pt-5 space-y-3">
            <div className="flex items-center gap-2">
              <FileCheck2 className="h-4 w-4 text-[#214443]" />
              <h3 className="text-sm font-bold text-[#162B2A]">
                Automatic Document Selection &amp; Resized Attachments
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {config.fileSlots.map((slot) => {
                const attached = attachedDocs[slot.id];
                return (
                  <div
                    key={slot.id}
                    className={`rounded-xl border p-4 space-y-3 transition-colors ${
                      attached
                        ? 'border-emerald-500 bg-emerald-50/50'
                        : 'border-dashed border-slate-300 bg-[#F6F9F9]'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold text-[#162B2A] leading-snug">{slot.label}</p>
                      <p className="text-[11px] text-[#536867] mt-0.5">{slot.hint}</p>
                    </div>

                    <input
                      ref={(el) => {
                        fileInputRefs.current[slot.id] = el;
                      }}
                      type="file"
                      accept={slot.accept}
                      className="block w-full text-[11px] text-slate-600 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:bg-[#214443] file:text-white file:text-[11px] file:font-semibold"
                    />

                    {attached ? (
                      <div className="flex items-center gap-3 pt-1">
                        <img
                          src={attached.dataUrl}
                          alt={attached.docLabel}
                          referrerPolicy="no-referrer"
                          className="h-16 w-16 rounded border border-emerald-300 bg-white object-contain shrink-0"
                        />
                        <div className="min-w-0 text-[11px] space-y-0.5">
                          <p className="font-bold text-emerald-800 truncate">{attached.docLabel}</p>
                          <p className="font-mono text-[#162B2A] tabular-nums">
                            {attached.width}×{attached.height} · {attached.sizeKB} KB
                          </p>
                          <p className="text-emerald-700 truncate">
                            {attached.domAttached ? 'Attached to file input' : 'Ready to download'}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-[11px] text-[#536867]">
                        Waiting for auto-selection &amp; resize...
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* CAPTCHA & Review-Before-Submit Trigger */}
          <div className="border-t border-slate-200 pt-5 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <label htmlFor="portal-captcha" className="block text-xs font-semibold text-[#162B2A]">
                Security Verification PIN (Enter CAPTCHA)
              </label>
              <div className="flex flex-wrap items-center gap-2.5">
                <canvas
                  ref={captchaCanvasRef}
                  width={168}
                  height={44}
                  className="rounded-lg border border-slate-300 bg-[#F1F5F4] shrink-0"
                />
                <button
                  type="button"
                  onClick={refreshCaptcha}
                  aria-label="Refresh CAPTCHA"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-slate-300 bg-white text-[#536867] hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
                <input
                  id="portal-captcha"
                  type="text"
                  value={captchaInput}
                  onChange={(e) => setCaptchaInput(e.target.value.toUpperCase())}
                  placeholder="Enter CAPTCHA"
                  maxLength={6}
                  className="w-40 min-h-[44px] rounded-lg border border-[#CBD8D7] px-3 py-2 text-sm font-mono uppercase tracking-widest focus:border-[#214443] focus:outline-none focus:ring-2 focus:ring-[#214443]/20"
                />
              </div>
              {captchaError && <p className="text-xs font-medium text-rose-700">{captchaError}</p>}
            </div>

            <button
              type="submit"
              className="min-h-[46px] px-6 py-2.5 rounded-full bg-[#214443] text-white text-sm font-semibold hover:bg-[#183231] transition-colors shrink-0 cursor-pointer"
            >
              Review &amp; Submit Application
            </button>
          </div>
        </form>
      </div>

      {/* Floating Autofill Bar (Fast Local + Gemini AI Field Recognition) */}
      <div className="fixed bottom-[72px] md:bottom-6 left-4 right-4 md:left-auto md:right-6 z-30 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 pointer-events-none">
        <button
          type="button"
          onClick={() => void handleAiRecognizeAndFill()}
          disabled={isAiRunning || isFilling}
          className="pointer-events-auto min-h-[48px] px-5 py-2.5 rounded-full bg-[#214443] hover:bg-[#183231] border border-[#F2AC29]/60 text-white font-semibold text-xs sm:text-sm shadow-xl flex items-center justify-center gap-2 transition-all disabled:opacity-70 cursor-pointer"
        >
          {isAiRunning ? (
            <RefreshCw className="h-4 w-4 animate-spin text-[#F2AC29]" />
          ) : (
            <Sparkles className="h-4 w-4 text-[#F2AC29]" />
          )}
          <span>{isAiRunning ? 'AI Scanning Form...' : 'AI Recognize & Fill'}</span>
        </button>

        <button
          type="button"
          onClick={() => void handleOneClickLocalFill()}
          disabled={isFilling || isAiRunning}
          className="pointer-events-auto min-h-[48px] px-5 py-2.5 rounded-full bg-[#F2AC29] hover:bg-[#E0991B] active:scale-[0.99] text-[#162B2A] font-extrabold text-xs sm:text-sm shadow-xl flex items-center justify-center gap-2 transition-all disabled:opacity-70 cursor-pointer"
        >
          <Zap className="h-4 w-4 shrink-0 fill-current" />
          <span>{isFilling ? 'Formatting...' : '1-Click Auto-Fill'}</span>
        </button>
      </div>

      {/* Priority #5: Mandatory User Confirmation Modal Before Final Submission */}
      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirm application before final submission"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/65 backdrop-blur-sm p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between bg-[#214443] text-white px-5 py-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#F2AC29]" />
                <h2 className="font-display text-base sm:text-lg font-bold">
                  Final Confirmation Before Submission
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                aria-label="Close confirmation dialog"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-white/80 hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#162B2A]">{config.title}</span>
                <button
                  type="button"
                  onClick={() => setRevealAadhaarInConfirm((r) => !r)}
                  className="inline-flex items-center gap-1.5 text-[#214443] font-semibold cursor-pointer"
                >
                  {revealAadhaarInConfirm ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span>{revealAadhaarInConfirm ? 'Mask Aadhaar' : 'Show Full Aadhaar'}</span>
                </button>
              </div>

              {validation.errors.length > 0 && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-900 flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>
                    Warning: {validation.errors.length} validation issue(s) remain in your vault (
                    {validation.errors.map((e) => e.label).join(', ')}). Review carefully before submitting.
                  </span>
                </div>
              )}

              {/* Summary Table */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs bg-[#F6F9F9] rounded-2xl border border-[#DCE6E5] p-4">
                {config.fields.map((f) => {
                  let display = values[f.id] || '—';
                  if (f.key === 'aadhaarNumber' && revealAadhaarInConfirm && vault.profile.aadhaarNumber) {
                    display = vault.profile.aadhaarNumber.replace(/(.{4})(?=.)/g, '$1-');
                  }
                  return (
                    <div key={f.id} className="min-w-0">
                      <p className="text-[11px] text-[#536867] truncate">{f.label}</p>
                      <p className="font-mono font-semibold text-[#162B2A] truncate">{display}</p>
                    </div>
                  );
                })}
              </div>

              {/* Attached Resized Files Summary */}
              <div className="space-y-2">
                <p className="text-xs font-bold text-[#162B2A]">
                  Attached Resized Documents ({Object.keys(attachedDocs).length})
                </p>
                <div className="flex flex-wrap gap-3">
                  {Object.values(attachedDocs).map((doc) => (
                    <div
                      key={doc.slotId}
                      className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/50 p-2 pr-3 text-xs"
                    >
                      <img
                        src={doc.dataUrl}
                        alt={doc.docLabel}
                        referrerPolicy="no-referrer"
                        className="h-11 w-11 rounded object-contain bg-white border border-emerald-200"
                      />
                      <div>
                        <p className="font-semibold text-[#162B2A]">{doc.docLabel}</p>
                        <p className="font-mono text-[11px] text-emerald-800">
                          {doc.width}×{doc.height} px · {formatKB(doc.sizeKB * 1024)}
                        </p>
                      </div>
                    </div>
                  ))}
                  {Object.keys(attachedDocs).length === 0 && (
                    <p className="text-xs text-[#536867]">No documents attached yet.</p>
                  )}
                </div>
              </div>

              {/* Explicit Declaration Checkbox */}
              <label className="flex items-start gap-3 rounded-xl border border-[#214443]/30 bg-[#FFFBF2] p-3.5 text-xs text-[#162B2A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={declaredChecked}
                  onChange={(e) => setDeclaredChecked(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#214443] shrink-0"
                />
                <span className="leading-relaxed">
                  <strong>Candidate Declaration:</strong> I have carefully checked every autofilled field, spelling (matching my 10th/HSLC certificate), category, and resized photo/signature before final submission.
                </span>
              </label>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setConfirmOpen(false)}
                  className="min-h-[44px] px-5 py-2 rounded-full border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Go Back &amp; Edit
                </button>
                <button
                  type="button"
                  disabled={!declaredChecked}
                  onClick={handleConfirmFinalSubmit}
                  className="min-h-[44px] px-6 py-2 rounded-full bg-[#F2AC29] hover:bg-[#E0991B] text-[#162B2A] text-xs font-extrabold disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  Confirm &amp; Submit Application
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
