import type { VaultData } from '../types/vault';

export type ValidationSeverity = 'error' | 'warning' | 'pass';

export interface ValidationIssue {
  id: string;
  field: string;
  label: string;
  severity: ValidationSeverity;
  message: string;
  target: 'vault' | 'documents';
}

export interface ValidationReport {
  issues: ValidationIssue[];
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  passed: ValidationIssue[];
  isReadyToFill: boolean;
  scorePct: number;
}

// Official Verhoeff checksum tables used by UIDAI for 12-digit Aadhaar validation
const VERHOEFF_D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];

const VERHOEFF_P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

export function isValidVerhoeffChecksum(digits: string): boolean {
  if (!/^\d{12}$/.test(digits)) return false;
  let c = 0;
  const reversed = digits.split('').reverse().map(Number);
  for (let i = 0; i < reversed.length; i++) {
    c = VERHOEFF_D[c][VERHOEFF_P[i % 8][reversed[i]]];
  }
  return c === 0;
}

export function validateVaultProfile(vault: VaultData): ValidationReport {
  const { profile, documents } = vault;
  const issues: ValidationIssue[] = [];

  const push = (
    id: string,
    field: string,
    label: string,
    severity: ValidationSeverity,
    message: string,
    target: 'vault' | 'documents' = 'vault'
  ) => {
    issues.push({ id, field, label, severity, message, target });
  };

  // 1. Full Name
  const name = profile.fullName.trim();
  if (!name) {
    push('fullName', 'fullName', 'Full Name', 'error', 'Candidate full name is required as per 10th/HSLC certificate.');
  } else if (name.length < 3 || !/[a-zA-Z]/.test(name)) {
    push('fullName', 'fullName', 'Full Name', 'error', 'Enter a valid full name with alphabetic characters.');
  } else if (!name.includes(' ')) {
    push('fullName', 'fullName', 'Full Name', 'warning', 'Only a single word entered — verify if surname is required by the exam portal.');
  } else {
    push('fullName', 'fullName', 'Full Name', 'pass', 'Name format looks valid.');
  }

  // 2. Parents' Names
  if (!profile.fatherName.trim()) {
    push('fatherName', 'fatherName', "Father's Name", 'error', "Father's / Guardian's name is required on most Indian exam forms.");
  } else {
    push('fatherName', 'fatherName', "Father's Name", 'pass', "Father's name saved.");
  }

  if (!profile.motherName.trim()) {
    push('motherName', 'motherName', "Mother's Name", 'warning', "Mother's name is missing — required by APSC, NEET, and SSC.");
  } else {
    push('motherName', 'motherName', "Mother's Name", 'pass', "Mother's name saved.");
  }

  // 3. Date of Birth
  if (!profile.dob.trim()) {
    push('dob', 'dob', 'Date of Birth', 'error', 'Date of Birth is required.');
  } else {
    const dobDate = new Date(profile.dob);
    const now = new Date();
    if (Number.isNaN(dobDate.getTime()) || dobDate > now) {
      push('dob', 'dob', 'Date of Birth', 'error', 'Date of Birth cannot be in the future or invalid.');
    } else {
      const ageYears = Math.floor((now.getTime() - dobDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000));
      if (ageYears < 14 || ageYears > 60) {
        push('dob', 'dob', 'Date of Birth', 'warning', `Calculated age is ${ageYears} yrs — double-check eligibility for competitive exams.`);
      } else {
        push('dob', 'dob', 'Date of Birth', 'pass', `Valid DOB (${ageYears} yrs old).`);
      }
    }
  }

  // 4. Gender & Category
  if (!profile.gender) {
    push('gender', 'gender', 'Gender', 'error', 'Select your gender.');
  } else {
    push('gender', 'gender', 'Gender', 'pass', `Gender set to ${profile.gender}.`);
  }

  if (!profile.category) {
    push('category', 'category', 'Category', 'error', 'Select reservation category (General/OBC/SC/ST/EWS).');
  } else {
    push('category', 'category', 'Category', 'pass', `Category set to ${profile.category}.`);
  }

  // 5. Aadhaar Number (format + Verhoeff check)
  const aadhaarClean = profile.aadhaarNumber.replace(/\D/g, '');
  if (!aadhaarClean) {
    push('aadhaar', 'aadhaarNumber', 'Aadhaar Number', 'warning', 'Optional, but needed for Aadhaar-verified exams like NEET & SSC.');
  } else if (aadhaarClean.length !== 12) {
    push('aadhaar', 'aadhaarNumber', 'Aadhaar Number', 'error', `Aadhaar must be 12 digits (currently ${aadhaarClean.length}).`);
  } else if (/^[01]/.test(aadhaarClean)) {
    push('aadhaar', 'aadhaarNumber', 'Aadhaar Number', 'error', 'Valid Aadhaar numbers never begin with 0 or 1.');
  } else if (!isValidVerhoeffChecksum(aadhaarClean)) {
    push('aadhaar', 'aadhaarNumber', 'Aadhaar Number', 'warning', '12 digits entered, though Verhoeff checksum did not match (fine for sample data; double-check real Aadhaar).');
  } else {
    push('aadhaar', 'aadhaarNumber', 'Aadhaar Number', 'pass', 'Valid 12-digit Aadhaar checksum verified.');
  }

  // 6. Indian Mobile Number
  const mobileClean = profile.mobile.replace(/\D/g, '');
  if (!mobileClean) {
    push('mobile', 'mobile', 'Mobile Number', 'error', '10-digit Indian mobile number is required for OTP verification.');
  } else if (!/^[6-9]\d{9}$/.test(mobileClean)) {
    push('mobile', 'mobile', 'Mobile Number', 'error', 'Indian mobile numbers must be 10 digits starting with 6, 7, 8, or 9.');
  } else {
    push('mobile', 'mobile', 'Mobile Number', 'pass', 'Valid 10-digit mobile number.');
  }

  // 7. Email
  const email = profile.email.trim();
  if (!email) {
    push('email', 'email', 'Email Address', 'error', 'Email address is required for admit card & portal alerts.');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    push('email', 'email', 'Email Address', 'error', 'Email address format appears invalid.');
  } else {
    push('email', 'email', 'Email Address', 'pass', 'Valid email format.');
  }

  // 8. Address, State, District, PIN
  if (!profile.permanentAddress.trim()) {
    push('address', 'permanentAddress', 'Permanent Address', 'warning', 'Permanent residential address is empty.');
  } else {
    push('address', 'permanentAddress', 'Permanent Address', 'pass', 'Permanent address saved.');
  }

  if (!profile.state.trim()) {
    push('state', 'state', 'State / UT', 'error', 'Select your domicile State / UT.');
  } else {
    push('state', 'state', 'State / UT', 'pass', `State set to ${profile.state}.`);
  }

  if (!profile.district.trim()) {
    push('district', 'district', 'District', 'warning', 'District is required for Assam & state-level recruitment forms.');
  } else {
    push('district', 'district', 'District', 'pass', `District set to ${profile.district}.`);
  }

  const pinClean = profile.pinCode.replace(/\D/g, '');
  if (!pinClean) {
    push('pinCode', 'pinCode', 'PIN Code', 'error', '6-digit postal PIN code is required.');
  } else if (!/^[1-9]\d{5}$/.test(pinClean)) {
    push('pinCode', 'pinCode', 'PIN Code', 'error', 'PIN code must be exactly 6 digits (cannot start with 0).');
  } else if (profile.state === 'Assam' && !/^78\d{4}$/.test(pinClean)) {
    push('pinCode', 'pinCode', 'PIN Code', 'warning', `State is Assam, but PIN ${pinClean} does not start with 78 — please double-check.`);
  } else {
    push('pinCode', 'pinCode', 'PIN Code', 'pass', 'Valid 6-digit PIN code.');
  }

  // 9. Academic Percentages
  const checkPct = (val: string, label: string, id: string) => {
    const trimmed = val.trim();
    if (!trimmed) {
      push(id, id, label, 'warning', `${label} is missing.`);
      return;
    }
    const num = Number(trimmed);
    if (Number.isNaN(num) || num < 0 || num > 100) {
      push(id, id, label, 'error', `${label} must be between 0 and 100.`);
    } else {
      push(id, id, label, 'pass', `${label}: ${num}%`);
    }
  };
  checkPct(profile.tenthPercentage, '10th / HSLC Percentage', 'tenthPercentage');
  checkPct(profile.twelfthPercentage, '12th / HS Percentage', 'twelfthPercentage');

  // 10. Master Documents
  if (!documents.passportPhoto) {
    push('passportPhoto', 'passportPhoto', 'Passport Photo', 'error', 'Upload your master passport photo for automatic resizing.', 'documents');
  } else if (documents.passportPhoto.width < 180 || documents.passportPhoto.height < 200) {
    push('passportPhoto', 'passportPhoto', 'Passport Photo', 'warning', `Photo resolution (${documents.passportPhoto.width}×${documents.passportPhoto.height}) is low — sharper photos avoid portal rejection.`, 'documents');
  } else {
    push('passportPhoto', 'passportPhoto', 'Passport Photo', 'pass', `Ready (${documents.passportPhoto.width}×${documents.passportPhoto.height} px).`, 'documents');
  }

  if (!documents.signature) {
    push('signature', 'signature', 'Signature Scan', 'error', 'Upload your master signature scan for automatic resizing.', 'documents');
  } else if (documents.signature.width < 120 || documents.signature.height < 40) {
    push('signature', 'signature', 'Signature Scan', 'warning', `Signature resolution (${documents.signature.width}×${documents.signature.height}) is low.`, 'documents');
  } else {
    push('signature', 'signature', 'Signature Scan', 'pass', `Ready (${documents.signature.width}×${documents.signature.height} px).`, 'documents');
  }

  if (!documents.marksheet) {
    push('marksheet', 'marksheet', '10th Marksheet / ID', 'warning', 'Optional — upload to auto-attach when portals request HSLC certificate/ID proof.', 'documents');
  } else {
    push('marksheet', 'marksheet', '10th Marksheet / ID', 'pass', 'Marksheet / ID proof ready.', 'documents');
  }

  const errors = issues.filter((i) => i.severity === 'error');
  const warnings = issues.filter((i) => i.severity === 'warning');
  const passed = issues.filter((i) => i.severity === 'pass');

  const scorePct = Math.round(((passed.length + warnings.length * 0.5) / issues.length) * 100);

  return {
    issues,
    errors,
    warnings,
    passed,
    isReadyToFill: errors.length === 0,
    scorePct,
  };
}
