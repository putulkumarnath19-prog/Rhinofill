import type { ExamPresetKey, ImageSpec } from '../types/vault';

export interface CustomPortalSettings {
  photoWidth: number;
  photoHeight: number;
  photoMaxKB: number;
  sigWidth: number;
  sigHeight: number;
  sigMaxKB: number;
}

export const DEFAULT_CUSTOM_SETTINGS: CustomPortalSettings = {
  photoWidth: 250,
  photoHeight: 320,
  photoMaxKB: 80,
  sigWidth: 180,
  sigHeight: 70,
  sigMaxKB: 30,
};

export interface PresetMeta {
  key: ExamPresetKey;
  title: string;
  authority: string;
  summary: string;
  portalUrl: string;
  region: 'Assam' | 'National' | 'Custom';
}

export const EXAM_PRESETS: PresetMeta[] = [
  {
    key: 'apsc',
    title: 'APSC CCE / Assam',
    authority: 'Assam Public Service Commission',
    summary: 'Photo 210×270 (20–50 KB) · Signature 180×60 (10–30 KB)',
    portalUrl: 'apscrecruitment.in',
    region: 'Assam',
  },
  {
    key: 'slprb',
    title: 'SLPRB Assam Police',
    authority: 'State Level Police Recruitment Board, Assam',
    summary: 'Photo 320×400 (10–45 KB) · Signature 180×60 (5–30 KB)',
    portalUrl: 'slprbassam.in',
    region: 'Assam',
  },
  {
    key: 'adre',
    title: 'ADRE Grade III & IV',
    authority: 'Assam Direct Recruitment (SEBA / SLRC)',
    summary: 'Photo 200×250 (15–100 KB) · Signature 150×60 (10–50 KB)',
    portalUrl: 'site.sebaonline.org',
    region: 'Assam',
  },
  {
    key: 'neet',
    title: 'NEET UG',
    authority: 'National Testing Agency (NTA)',
    summary: 'Passport 200×230 · Signature 140×60 · Postcard 4×6',
    portalUrl: 'examinationservices.nic.in',
    region: 'National',
  },
  {
    key: 'ssc_upsc',
    title: 'SSC / UPSC',
    authority: 'Staff Selection & Union Public Service Commission',
    summary: '3.5×4.5 cm Photo 275×354 · Signature 140×60',
    portalUrl: 'ssc.gov.in',
    region: 'National',
  },
  {
    key: 'assam_custom',
    title: 'Custom Portal',
    authority: 'Any Assam University, DHS, DME or State Portal',
    summary: 'Custom width, height, and max KB slider',
    portalUrl: 'custom-portal.gov.in',
    region: 'Custom',
  },
];

export function getSpecsForPreset(
  preset: ExamPresetKey,
  custom: CustomPortalSettings
): ImageSpec[] {
  if (preset === 'apsc') {
    return [
      {
        id: 'apsc-photo',
        label: 'APSC Passport Photograph',
        sourceDoc: 'passportPhoto',
        fitMode: 'cover',
        width: 210,
        height: 270,
        minKB: 20,
        maxKB: 50,
        format: 'JPG',
        downloadName: 'RHINO_APSC_Photo_210x270.jpg',
        note: 'Clean light background · 20–50 KB JPG',
      },
      {
        id: 'apsc-signature',
        label: 'APSC Candidate Signature',
        sourceDoc: 'signature',
        fitMode: 'contain',
        width: 180,
        height: 60,
        minKB: 10,
        maxKB: 30,
        format: 'JPG',
        downloadName: 'RHINO_APSC_Signature_180x60.jpg',
        note: 'Black/blue ink on white sheet · 10–30 KB JPG',
      },
    ];
  }

  if (preset === 'slprb') {
    return [
      {
        id: 'slprb-photo',
        label: 'SLPRB Assam Police Photo',
        sourceDoc: 'passportPhoto',
        fitMode: 'cover',
        width: 320,
        height: 400,
        minKB: 10,
        maxKB: 45,
        format: 'JPG',
        downloadName: 'RHINO_SLPRB_Photo_320x400.jpg',
        note: 'Recent passport color photo · 10–45 KB JPG',
      },
      {
        id: 'slprb-signature',
        label: 'SLPRB Candidate Signature',
        sourceDoc: 'signature',
        fitMode: 'contain',
        width: 180,
        height: 60,
        minKB: 5,
        maxKB: 30,
        format: 'JPG',
        downloadName: 'RHINO_SLPRB_Signature_180x60.jpg',
        note: 'Clear signature on white background · 5–30 KB JPG',
      },
    ];
  }

  if (preset === 'adre') {
    return [
      {
        id: 'adre-photo',
        label: 'ADRE Passport Photograph',
        sourceDoc: 'passportPhoto',
        fitMode: 'cover',
        width: 200,
        height: 250,
        minKB: 15,
        maxKB: 100,
        format: 'JPG',
        downloadName: 'RHINO_ADRE_Photo_200x250.jpg',
        note: 'Clear face portrait · 15–100 KB JPG',
      },
      {
        id: 'adre-signature',
        label: 'ADRE Candidate Signature',
        sourceDoc: 'signature',
        fitMode: 'contain',
        width: 150,
        height: 60,
        minKB: 10,
        maxKB: 50,
        format: 'JPG',
        downloadName: 'RHINO_ADRE_Signature_150x60.jpg',
        note: 'Running hand ink signature · 10–50 KB JPG',
      },
    ];
  }

  if (preset === 'neet') {
    return [
      {
        id: 'neet-passport',
        label: 'NEET Passport Photograph',
        sourceDoc: 'passportPhoto',
        fitMode: 'cover',
        width: 200,
        height: 230,
        minKB: 10,
        maxKB: 200,
        format: 'JPG',
        downloadName: 'RHINO_NEET_Passport_Photo_200x230.jpg',
        note: '80% face coverage on white background',
      },
      {
        id: 'neet-signature',
        label: 'NEET Candidate Signature',
        sourceDoc: 'signature',
        fitMode: 'contain',
        width: 140,
        height: 60,
        minKB: 4,
        maxKB: 30,
        format: 'JPG',
        downloadName: 'RHINO_NEET_Signature_140x60.jpg',
        note: 'Running hand black/blue ink on white paper',
      },
      {
        id: 'neet-postcard',
        label: 'Postcard Photo (4×6 Ratio)',
        sourceDoc: 'passportPhoto',
        fitMode: 'cover',
        width: 400,
        height: 600,
        minKB: 10,
        maxKB: 200,
        format: 'JPG',
        downloadName: 'RHINO_NEET_Postcard_Photo_4x6.jpg',
        note: '4×6 inch proportional high-clarity portrait',
      },
    ];
  }

  if (preset === 'ssc_upsc') {
    return [
      {
        id: 'ssc-photo',
        label: 'Passport Photo (3.5 × 4.5 cm)',
        sourceDoc: 'passportPhoto',
        fitMode: 'cover',
        width: 275,
        height: 354,
        minKB: 20,
        maxKB: 50,
        format: 'JPG',
        downloadName: 'RHINO_SSC_UPSC_Photo_275x354.jpg',
        note: 'Strict 20–50 KB compliance at 275×354 px',
      },
      {
        id: 'ssc-signature',
        label: 'Candidate Signature',
        sourceDoc: 'signature',
        fitMode: 'contain',
        width: 140,
        height: 60,
        minKB: 10,
        maxKB: 20,
        format: 'JPG',
        downloadName: 'RHINO_SSC_UPSC_Signature_140x60.jpg',
        note: 'Strict 10–20 KB compliance at 140×60 px',
      },
    ];
  }

  const photoMinKB = Math.min(10, Math.max(2, Math.round(custom.photoMaxKB * 0.15)));
  const sigMinKB = Math.min(5, Math.max(2, Math.round(custom.sigMaxKB * 0.15)));

  return [
    {
      id: 'custom-photo',
      label: 'Custom Portal Photograph',
      sourceDoc: 'passportPhoto',
      fitMode: 'cover',
      width: custom.photoWidth,
      height: custom.photoHeight,
      minKB: photoMinKB,
      maxKB: custom.photoMaxKB,
      format: 'JPG',
      downloadName: `RHINO_Portal_Photo_${custom.photoWidth}x${custom.photoHeight}.jpg`,
      note: `Target ${custom.photoWidth}×${custom.photoHeight} px · Max ${custom.photoMaxKB} KB`,
    },
    {
      id: 'custom-signature',
      label: 'Custom Portal Signature',
      sourceDoc: 'signature',
      fitMode: 'contain',
      width: custom.sigWidth,
      height: custom.sigHeight,
      minKB: sigMinKB,
      maxKB: custom.sigMaxKB,
      format: 'JPG',
      downloadName: `RHINO_Portal_Signature_${custom.sigWidth}x${custom.sigHeight}.jpg`,
      note: `Target ${custom.sigWidth}×${custom.sigHeight} px · Max ${custom.sigMaxKB} KB`,
    },
  ];
}
