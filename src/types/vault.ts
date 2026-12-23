export type GenderOption = '' | 'Male' | 'Female' | 'Other';
export type CategoryOption = '' | 'General' | 'OBC' | 'SC' | 'ST' | 'EWS';

export interface VaultProfile {
  fullName: string;
  fatherName: string;
  motherName: string;
  dob: string;
  gender: GenderOption;
  category: CategoryOption;
  aadhaarNumber: string;
  mobile: string;
  email: string;
  permanentAddress: string;
  state: string;
  district: string;
  pinCode: string;
  tenthBoard: string;
  tenthRollNo: string;
  tenthPercentage: string;
  twelfthBoard: string;
  twelfthRollNo: string;
  twelfthPercentage: string;
}

export interface StoredDocument {
  dataUrl: string;
  fileName: string;
  width: number;
  height: number;
  sizeBytes: number;
  updatedAt: string;
}

export interface VaultDocuments {
  passportPhoto: StoredDocument | null;
  signature: StoredDocument | null;
  marksheet: StoredDocument | null;
}

export interface VaultData {
  profile: VaultProfile;
  documents: VaultDocuments;
  updatedAt: string | null;
}

export interface PinMeta {
  salt: string;
  hash: string;
  createdAt: string;
}

export type ExamPresetKey = 'apsc' | 'slprb' | 'adre' | 'neet' | 'ssc_upsc' | 'assam_custom';

export type DocSourceKey = 'passportPhoto' | 'signature';

export interface ImageSpec {
  id: string;
  label: string;
  sourceDoc: DocSourceKey;
  fitMode: 'cover' | 'contain';
  width: number;
  height: number;
  minKB: number;
  maxKB: number;
  format: 'JPG';
  downloadName: string;
  note: string;
}

export interface ProcessedImageResult {
  spec: ImageSpec;
  dataUrl: string;
  blob: Blob;
  sizeBytes: number;
  sizeKB: number;
  quality: number;
  withinRange: boolean;
  elapsedMs: number;
}
