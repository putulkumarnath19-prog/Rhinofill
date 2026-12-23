import { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  ImagePlus,
  PenTool,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  CategoryOption,
  GenderOption,
  StoredDocument,
  VaultData,
  VaultDocuments,
  VaultProfile,
} from '../types/vault';
import { formatKB, getImageDimensions } from '../utils/imageEngine';
import { ASSAM_DISTRICTS, INDIAN_STATES } from '../utils/sampleData';
import { validateVaultProfile } from '../utils/validator';

interface MasterVaultTabProps {
  vault: VaultData;
  onProfileChange: <K extends keyof VaultProfile>(key: K, value: VaultProfile[K]) => void;
  onDocumentChange: <K extends keyof VaultDocuments>(key: K, doc: StoredDocument | null) => void;
  onJumpToTab: (tab: 'resizer' | 'simulator' | 'extension') => void;
}

function formatMaskedAadhaar(digits: string): string {
  const clean = digits.replace(/\D/g, '').slice(0, 12);
  if (!clean) return '';
  if (clean.length <= 4) return clean;
  const last4 = clean.slice(-4);
  const maskedCount = clean.length - 4;
  const prefix = 'X'.repeat(maskedCount);
  const combined = `${prefix}${last4}`;
  return combined.replace(/(.{4})(?=.)/g, '$1-');
}

function formatSpacedAadhaar(digits: string): string {
  const clean = digits.replace(/\D/g, '').slice(0, 12);
  return clean.replace(/(.{4})(?=.)/g, '$1-');
}

export function MasterVaultTab({
  vault,
  onProfileChange,
  onDocumentChange,
  onJumpToTab,
}: MasterVaultTabProps) {
  const [showAadhaar, setShowAadhaar] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const photoInputRef = useRef<HTMLInputElement>(null);
  const sigInputRef = useRef<HTMLInputElement>(null);
  const marksheetInputRef = useRef<HTMLInputElement>(null);

  const { profile, documents, updatedAt } = vault;

  const filledFieldsCount = Object.values(profile).filter((v) => v.trim().length > 0).length;
  const uploadedDocsCount = [documents.passportPhoto, documents.signature, documents.marksheet].filter(
    Boolean
  ).length;
  const validation = validateVaultProfile(vault);

  async function handleFileUpload(key: keyof VaultDocuments, file: File | undefined) {
    if (!file) return;
    setUploadError(null);

    if (!file.type.startsWith('image/')) {
      setUploadError('Please upload a JPG, PNG, or WebP image file.');
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setUploadError('Image exceeds 8 MB browser storage safety limit. Please choose a smaller image.');
      return;
    }

    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Could not read file'));
        reader.readAsDataURL(file);
      });

      const dims = await getImageDimensions(dataUrl);
      onDocumentChange(key, {
        dataUrl,
        fileName: file.name,
        width: dims.width,
        height: dims.height,
        sizeBytes: file.size,
        updatedAt: new Date().toISOString(),
      });
    } catch {
      setUploadError('Could not process the selected image. Try another JPG or PNG file.');
    }
  }

  const savedLabel = updatedAt
    ? `Saved Locally on Device · ${new Date(updatedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })}`
    : 'Saved Locally on Device';

  const inputClass =
    'w-full min-h-[44px] rounded-xl border border-[#CBD8D7] bg-white px-3.5 py-2.5 text-sm text-[#162B2A] placeholder:text-slate-400 transition-colors focus:border-[#214443] focus:outline-none focus:ring-2 focus:ring-[#214443]/15';
  const labelClass = 'block text-xs font-medium text-[#536867] mb-1.5';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Workspace Header & Local Save Confirmation */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#DCE6E5] pb-5">
        <div>
          <h1 className="font-display text-xl sm:text-3xl font-extrabold text-[#162B2A] tracking-tight">
            One-Time Master Vault
          </h1>
          <p className="mt-1 text-sm text-[#536867]">
            Enter your Assam &amp; national exam profile once. Everything stays strictly inside this browser.
          </p>
        </div>
        <div className="flex flex-col sm:items-end gap-1 shrink-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{savedLabel}</span>
          </div>
          <p className="text-xs text-[#536867] font-mono tabular-nums">
            {filledFieldsCount}/19 fields · {uploadedDocsCount}/3 documents ready
          </p>
        </div>
      </div>

      {/* Main 2-Column Desktop Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Columns: Personal & Academic Profile Form */}
        <div className="lg:col-span-8 space-y-6">
          {/* Section 1: Personal Identity */}
          <section className="rounded-2xl border border-[#DCE6E5] bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-5">
              <h2 className="font-display text-base font-bold text-[#162B2A]">
                01. Personal &amp; Identity Details
              </h2>
              <span className="text-xs text-[#536867]">Auto-saved on edit</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="vault-fullName" className={labelClass}>
                  Candidate Full Name (as per 10th Certificate)
                </label>
                <input
                  id="vault-fullName"
                  type="text"
                  value={profile.fullName}
                  onChange={(e) => onProfileChange('fullName', e.target.value)}
                  placeholder="e.g. Aarav Sharma"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="vault-fatherName" className={labelClass}>
                  Father&apos;s Name
                </label>
                <input
                  id="vault-fatherName"
                  type="text"
                  value={profile.fatherName}
                  onChange={(e) => onProfileChange('fatherName', e.target.value)}
                  placeholder="e.g. Rajesh Sharma"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="vault-motherName" className={labelClass}>
                  Mother&apos;s Name
                </label>
                <input
                  id="vault-motherName"
                  type="text"
                  value={profile.motherName}
                  onChange={(e) => onProfileChange('motherName', e.target.value)}
                  placeholder="e.g. Sunita Sharma"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="vault-dob" className={labelClass}>
                  Date of Birth
                </label>
                <input
                  id="vault-dob"
                  type="date"
                  value={profile.dob}
                  onChange={(e) => onProfileChange('dob', e.target.value)}
                  className={`${inputClass} font-mono tabular-nums`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="vault-gender" className={labelClass}>
                    Gender
                  </label>
                  <select
                    id="vault-gender"
                    value={profile.gender}
                    onChange={(e) => onProfileChange('gender', e.target.value as GenderOption)}
                    className={inputClass}
                  >
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="vault-category" className={labelClass}>
                    Category
                  </label>
                  <select
                    id="vault-category"
                    value={profile.category}
                    onChange={(e) => onProfileChange('category', e.target.value as CategoryOption)}
                    className={inputClass}
                  >
                    <option value="">Select</option>
                    <option value="General">General</option>
                    <option value="OBC">OBC</option>
                    <option value="SC">SC</option>
                    <option value="ST">ST</option>
                    <option value="EWS">EWS</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="vault-aadhaar" className={labelClass}>
                  Aadhaar Number (12 Digits)
                </label>
                <div className="relative">
                  <input
                    id="vault-aadhaar"
                    type="text"
                    inputMode="numeric"
                    value={
                      showAadhaar
                        ? formatSpacedAadhaar(profile.aadhaarNumber)
                        : formatMaskedAadhaar(profile.aadhaarNumber)
                    }
                    onFocus={() => setShowAadhaar(true)}
                    onChange={(e) =>
                      onProfileChange(
                        'aadhaarNumber',
                        e.target.value.replace(/\D/g, '').slice(0, 12)
                      )
                    }
                    placeholder="XXXX-XXXX-1234"
                    className={`${inputClass} pr-12 font-mono tabular-nums tracking-wider`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowAadhaar((s) => !s)}
                    aria-label={showAadhaar ? 'Mask Aadhaar number' : 'Reveal Aadhaar number'}
                    className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                  >
                    {showAadhaar ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="vault-mobile" className={labelClass}>
                    Mobile Number
                  </label>
                  <input
                    id="vault-mobile"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={profile.mobile}
                    onChange={(e) =>
                      onProfileChange('mobile', e.target.value.replace(/\D/g, '').slice(0, 10))
                    }
                    placeholder="9864012345"
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>

                <div>
                  <label htmlFor="vault-email" className={labelClass}>
                    Email Address
                  </label>
                  <input
                    id="vault-email"
                    type="email"
                    value={profile.email}
                    onChange={(e) => onProfileChange('email', e.target.value)}
                    placeholder="student@example.in"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Section 2: Contact & Permanent Address */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-5">
              <h2 className="font-display text-base font-semibold text-slate-900">
                02. Permanent Address
              </h2>
              <span className="text-xs text-slate-500">State &amp; PIN validation</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-3">
                <label htmlFor="vault-address" className={labelClass}>
                  Street / House No. / Locality
                </label>
                <input
                  id="vault-address"
                  type="text"
                  value={profile.permanentAddress}
                  onChange={(e) => onProfileChange('permanentAddress', e.target.value)}
                  placeholder="House No., Street, Landmark"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="vault-state" className={labelClass}>
                  State / UT
                </label>
                <select
                  id="vault-state"
                  value={profile.state}
                  onChange={(e) => onProfileChange('state', e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select State</option>
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="vault-district" className={labelClass}>
                  District (Assam suggestions available)
                </label>
                <input
                  id="vault-district"
                  type="text"
                  list="rhino-assam-districts"
                  value={profile.district}
                  onChange={(e) => onProfileChange('district', e.target.value)}
                  placeholder="e.g. Kamrup Metropolitan"
                  className={inputClass}
                />
                <datalist id="rhino-assam-districts">
                  {ASSAM_DISTRICTS.map((dist) => (
                    <option key={dist} value={dist} />
                  ))}
                </datalist>
              </div>

              <div>
                <label htmlFor="vault-pincode" className={labelClass}>
                  PIN Code
                </label>
                <input
                  id="vault-pincode"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={profile.pinCode}
                  onChange={(e) =>
                    onProfileChange('pinCode', e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  placeholder="781003"
                  className={`${inputClass} font-mono tabular-nums`}
                />
              </div>
            </div>
          </section>

          {/* Section 3: Academic Records */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-5">
              <h2 className="font-display text-base font-semibold text-slate-900">
                03. Academic Qualifications (10th &amp; 12th)
              </h2>
              <span className="text-xs text-slate-500">Board, Roll No &amp; %</span>
            </div>

            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="vault-10board" className={labelClass}>
                    10th Board Name
                  </label>
                  <input
                    id="vault-10board"
                    type="text"
                    value={profile.tenthBoard}
                    onChange={(e) => onProfileChange('tenthBoard', e.target.value)}
                    placeholder="CBSE / SEBA / ICSE"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="vault-10roll" className={labelClass}>
                    10th Roll Number
                  </label>
                  <input
                    id="vault-10roll"
                    type="text"
                    value={profile.tenthRollNo}
                    onChange={(e) => onProfileChange('tenthRollNo', e.target.value)}
                    placeholder="17642891"
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
                <div>
                  <label htmlFor="vault-10pct" className={labelClass}>
                    10th Percentage (%)
                  </label>
                  <input
                    id="vault-10pct"
                    type="text"
                    inputMode="decimal"
                    value={profile.tenthPercentage}
                    onChange={(e) => onProfileChange('tenthPercentage', e.target.value)}
                    placeholder="94.0"
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="vault-12board" className={labelClass}>
                    12th Board Name
                  </label>
                  <input
                    id="vault-12board"
                    type="text"
                    value={profile.twelfthBoard}
                    onChange={(e) => onProfileChange('twelfthBoard', e.target.value)}
                    placeholder="CBSE / AHSEC / ISC"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="vault-12roll" className={labelClass}>
                    12th Roll Number
                  </label>
                  <input
                    id="vault-12roll"
                    type="text"
                    value={profile.twelfthRollNo}
                    onChange={(e) => onProfileChange('twelfthRollNo', e.target.value)}
                    placeholder="22684510"
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
                <div>
                  <label htmlFor="vault-12pct" className={labelClass}>
                    12th Percentage (%)
                  </label>
                  <input
                    id="vault-12pct"
                    type="text"
                    inputMode="decimal"
                    value={profile.twelfthPercentage}
                    onChange={(e) => onProfileChange('twelfthPercentage', e.target.value)}
                    placeholder="91.6"
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right 4 Columns: Master Document Uploads */}
        <aside className="lg:col-span-4 space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="border-b border-slate-100 pb-3.5 mb-5">
              <h2 className="font-display text-base font-semibold text-slate-900">
                04. Master Document Uploads
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Upload crisp originals once. The Resizer formats them for any portal.
              </p>
            </div>

            {uploadError && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
              >
                {uploadError}
              </div>
            )}

            <div className="space-y-5">
              {/* Passport Photo */}
              <div className="pb-5 border-b border-slate-100">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-sm font-semibold text-slate-900">Passport Photo</span>
                  {documents.passportPhoto ? (
                    <span className="text-xs font-mono tabular-nums text-emerald-700">
                      {documents.passportPhoto.width}×{documents.passportPhoto.height} ·{' '}
                      {formatKB(documents.passportPhoto.sizeBytes)}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">Not uploaded</span>
                  )}
                </div>

                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    void handleFileUpload('passportPhoto', e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />

                {documents.passportPhoto ? (
                  <div className="flex items-center gap-3.5">
                    <img
                      src={documents.passportPhoto.dataUrl}
                      alt="Master Passport Photo"
                      referrerPolicy="no-referrer"
                      className="h-24 w-20 rounded-xl border border-slate-200 object-cover bg-slate-50 shrink-0"
                    />
                    <div className="min-w-0 flex-1 space-y-2">
                      <p className="truncate text-xs text-slate-600">
                        {documents.passportPhoto.fileName}
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => photoInputRef.current?.click()}
                          className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                          Replace
                        </button>
                        <button
                          type="button"
                          onClick={() => onDocumentChange('passportPhoto', null)}
                          aria-label="Remove Passport Photo"
                          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    className="w-full min-h-[96px] rounded-xl border border-dashed border-slate-300 bg-slate-50/70 hover:bg-indigo-50/50 hover:border-indigo-300 transition-colors flex flex-col items-center justify-center gap-1.5 p-4 text-center"
                  >
                    <ImagePlus className="h-5 w-5 text-indigo-600" />
                    <span className="text-xs font-medium text-slate-800">Upload Passport Photo</span>
                    <span className="text-[11px] text-slate-500">JPG or PNG · Stored locally</span>
                  </button>
                )}
              </div>

              {/* Signature */}
              <div className="pb-5 border-b border-slate-100">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-sm font-semibold text-slate-900">Signature</span>
                  {documents.signature ? (
                    <span className="text-xs font-mono tabular-nums text-emerald-700">
                      {documents.signature.width}×{documents.signature.height} ·{' '}
                      {formatKB(documents.signature.sizeBytes)}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">Not uploaded</span>
                  )}
                </div>

                <input
                  ref={sigInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    void handleFileUpload('signature', e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />

                {documents.signature ? (
                  <div className="space-y-2.5">
                    <div className="h-20 w-full rounded-xl border border-slate-200 bg-white flex items-center justify-center p-2">
                      <img
                        src={documents.signature.dataUrl}
                        alt="Master Signature"
                        referrerPolicy="no-referrer"
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs text-slate-600">
                        {documents.signature.fileName}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => sigInputRef.current?.click()}
                          className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                          Replace
                        </button>
                        <button
                          type="button"
                          onClick={() => onDocumentChange('signature', null)}
                          aria-label="Remove Signature"
                          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => sigInputRef.current?.click()}
                    className="w-full min-h-[84px] rounded-xl border border-dashed border-slate-300 bg-slate-50/70 hover:bg-indigo-50/50 hover:border-indigo-300 transition-colors flex flex-col items-center justify-center gap-1.5 p-4 text-center"
                  >
                    <PenTool className="h-5 w-5 text-indigo-600" />
                    <span className="text-xs font-medium text-slate-800">Upload Signature Scan</span>
                    <span className="text-[11px] text-slate-500">White paper ink scan</span>
                  </button>
                )}
              </div>

              {/* 10th Marksheet / ID Proof */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-sm font-semibold text-slate-900">10th Marksheet / ID</span>
                  {documents.marksheet ? (
                    <span className="text-xs font-mono tabular-nums text-emerald-700">
                      {formatKB(documents.marksheet.sizeBytes)}
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">Optional</span>
                  )}
                </div>

                <input
                  ref={marksheetInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    void handleFileUpload('marksheet', e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />

                {documents.marksheet ? (
                  <div className="flex items-center gap-3.5">
                    <img
                      src={documents.marksheet.dataUrl}
                      alt="10th Marksheet Preview"
                      referrerPolicy="no-referrer"
                      className="h-24 w-20 rounded-xl border border-slate-200 object-cover bg-slate-50 shrink-0"
                    />
                    <div className="min-w-0 flex-1 space-y-2">
                      <p className="truncate text-xs text-slate-600">
                        {documents.marksheet.fileName}
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => marksheetInputRef.current?.click()}
                          className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                          Replace
                        </button>
                        <button
                          type="button"
                          onClick={() => onDocumentChange('marksheet', null)}
                          aria-label="Remove Marksheet"
                          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => marksheetInputRef.current?.click()}
                    className="w-full min-h-[84px] rounded-xl border border-dashed border-slate-300 bg-slate-50/70 hover:bg-indigo-50/50 hover:border-indigo-300 transition-colors flex flex-col items-center justify-center gap-1.5 p-4 text-center"
                  >
                    <FileText className="h-5 w-5 text-indigo-600" />
                    <span className="text-xs font-medium text-slate-800">
                      Upload 10th Marksheet / ID Proof
                    </span>
                    <span className="text-[11px] text-slate-500">Quick reference preview</span>
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Inline Pre-Fill Validation Checklist */}
          <section className="rounded-2xl border border-[#DCE6E5] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {validation.errors.length === 0 ? (
                  <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                )}
                <h3 className="font-display text-sm font-bold text-[#162B2A]">
                  Pre-Fill Validation
                </h3>
              </div>
              <span className="font-mono text-xs font-semibold tabular-nums text-[#214443]">
                {validation.scorePct}% ready
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-1.5">
                <p className="font-mono font-bold text-emerald-800">{validation.passed.length}</p>
                <p className="text-emerald-700">Passed</p>
              </div>
              <div className="rounded-lg bg-amber-50 border border-amber-200 px-2 py-1.5">
                <p className="font-mono font-bold text-amber-800">{validation.warnings.length}</p>
                <p className="text-amber-700">Warnings</p>
              </div>
              <div className="rounded-lg bg-rose-50 border border-rose-200 px-2 py-1.5">
                <p className="font-mono font-bold text-rose-800">{validation.errors.length}</p>
                <p className="text-rose-700">Errors</p>
              </div>
            </div>

            {validation.errors.length > 0 || validation.warnings.length > 0 ? (
              <ul className="space-y-1.5 max-h-44 overflow-y-auto pr-1 text-xs">
                {[...validation.errors, ...validation.warnings].slice(0, 6).map((issue) => (
                  <li
                    key={issue.id}
                    className={`rounded-lg px-2.5 py-2 border leading-snug ${
                      issue.severity === 'error'
                        ? 'bg-rose-50/70 border-rose-200 text-rose-900'
                        : 'bg-amber-50/70 border-amber-200 text-amber-900'
                    }`}
                  >
                    <span className="font-semibold">{issue.label}:</span> {issue.message}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-emerald-700 leading-relaxed">
                All required details and document checks passed. You are ready for AI-assisted autofill.
              </p>
            )}
          </section>

          {/* Next-step action card */}
          <div className="rounded-2xl border border-[#214443] bg-[#214443] text-white p-5 space-y-3">
            <h3 className="font-display text-sm font-bold">Ready to Format or Autofill?</h3>
            <p className="text-xs text-white/80 leading-relaxed">
              Convert your saved photo and signature for APSC, SLPRB, ADRE, NEET, SSC, or use RHINO on external websites.
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onJumpToTab('resizer')}
                className="min-h-[44px] px-3 py-2 rounded-full bg-white text-[#162B2A] text-xs font-bold hover:bg-[#E8F0F0] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Exam Resizer</span>
              </button>
              <button
                type="button"
                onClick={() => onJumpToTab('extension')}
                className="min-h-[44px] px-3 py-2 rounded-full bg-[#F2AC29] text-[#162B2A] text-xs font-bold hover:bg-[#E0991B] transition-colors flex items-center justify-center cursor-pointer"
              >
                Get Extension
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
