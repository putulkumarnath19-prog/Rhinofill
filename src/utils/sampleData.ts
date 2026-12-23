import type { StoredDocument, VaultData, VaultProfile } from '../types/vault';

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export const ASSAM_DISTRICTS = [
  'Baksa',
  'Barpeta',
  'Biswanath',
  'Bongaigaon',
  'Cachar',
  'Charaideo',
  'Chirang',
  'Darrang',
  'Dhemaji',
  'Dhubri',
  'Dibrugarh',
  'Dima Hasao',
  'Goalpara',
  'Golaghat',
  'Hailakandi',
  'Hojai',
  'Jorhat',
  'Kamrup',
  'Kamrup Metropolitan',
  'Karbi Anglong',
  'Karimganj',
  'Kokrajhar',
  'Lakhimpur',
  'Majuli',
  'Morigaon',
  'Nagaon',
  'Nalbari',
  'Sivasagar',
  'Sonitpur',
  'South Salmara-Mankachar',
  'Tamulpur',
  'Tinsukia',
  'Udalguri',
  'West Karbi Anglong',
];

export const EMPTY_PROFILE: VaultProfile = {
  fullName: '',
  fatherName: '',
  motherName: '',
  dob: '',
  gender: '',
  category: '',
  aadhaarNumber: '',
  mobile: '',
  email: '',
  permanentAddress: '',
  state: '',
  district: '',
  pinCode: '',
  tenthBoard: '',
  tenthRollNo: '',
  tenthPercentage: '',
  twelfthBoard: '',
  twelfthRollNo: '',
  twelfthPercentage: '',
};

export const EMPTY_VAULT: VaultData = {
  profile: { ...EMPTY_PROFILE },
  documents: {
    passportPhoto: null,
    signature: null,
    marksheet: null,
  },
  updatedAt: null,
};

function dataUrlByteSize(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return 0;
  const b64 = dataUrl.slice(commaIdx + 1);
  return Math.floor((b64.length * 3) / 4);
}

function generateSamplePhoto(): StoredDocument {
  const canvas = document.createElement('canvas');
  canvas.width = 600;
  canvas.height = 720;
  const ctx = canvas.getContext('2d')!;

  // Clean light passport studio backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, 720);
  bg.addColorStop(0, '#F8FAFC');
  bg.addColorStop(1, '#E2E8F0');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 600, 720);

  // Shoulders & formal navy collar shirt
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.moveTo(95, 720);
  ctx.quadraticCurveTo(130, 505, 300, 495);
  ctx.quadraticCurveTo(470, 505, 505, 720);
  ctx.closePath();
  ctx.fill();

  // Shirt collar
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.moveTo(235, 500);
  ctx.lineTo(300, 595);
  ctx.lineTo(365, 500);
  ctx.closePath();
  ctx.fill();

  // Neck
  ctx.fillStyle = '#D99B78';
  ctx.fillRect(256, 405, 88, 115);

  // Subtle neck shadow
  ctx.fillStyle = 'rgba(120, 62, 34, 0.18)';
  ctx.beginPath();
  ctx.ellipse(300, 435, 44, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ears
  ctx.fillStyle = '#D99B78';
  ctx.beginPath();
  ctx.ellipse(196, 300, 18, 36, 0, 0, Math.PI * 2);
  ctx.ellipse(404, 300, 18, 36, 0, 0, Math.PI * 2);
  ctx.fill();

  // Face oval
  ctx.fillStyle = '#E5AC89';
  ctx.beginPath();
  ctx.ellipse(300, 295, 102, 134, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair
  ctx.fillStyle = '#1E1B24';
  ctx.beginPath();
  ctx.ellipse(300, 198, 112, 82, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(192, 235);
  ctx.quadraticCurveTo(220, 150, 325, 148);
  ctx.quadraticCurveTo(405, 155, 408, 240);
  ctx.quadraticCurveTo(375, 195, 295, 192);
  ctx.quadraticCurveTo(230, 195, 192, 235);
  ctx.fill();

  // Eyebrows & Eyes
  ctx.strokeStyle = '#1E1B24';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(236, 260);
  ctx.quadraticCurveTo(258, 251, 276, 259);
  ctx.moveTo(324, 259);
  ctx.quadraticCurveTo(342, 251, 364, 260);
  ctx.stroke();

  ctx.fillStyle = '#1E1B24';
  ctx.beginPath();
  ctx.arc(258, 286, 8.5, 0, Math.PI * 2);
  ctx.arc(342, 286, 8.5, 0, Math.PI * 2);
  ctx.fill();

  // Nose & gentle neutral smile
  ctx.strokeStyle = '#B57756';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(300, 286);
  ctx.lineTo(295, 338);
  ctx.lineTo(310, 342);
  ctx.stroke();

  ctx.strokeStyle = '#9D5346';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(270, 372);
  ctx.quadraticCurveTo(300, 386, 330, 372);
  ctx.stroke();

  // Formal studio border subtle vignette
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 596, 716);

  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
  return {
    dataUrl,
    fileName: 'aarav_passport_sample.jpg',
    width: 600,
    height: 720,
    sizeBytes: dataUrlByteSize(dataUrl),
    updatedAt: new Date().toISOString(),
  };
}

function generateSampleSignature(): StoredDocument {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 240;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 640, 240);

  // Crisp royal blue ballpoint ink signature
  ctx.strokeStyle = '#1E3A8A';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Stylized "Aarav S." cursive ink path
  ctx.beginPath();
  ctx.moveTo(95, 165);
  ctx.bezierCurveTo(125, 65, 155, 55, 178, 155);
  ctx.moveTo(114, 125);
  ctx.quadraticCurveTo(155, 118, 195, 125);
  ctx.bezierCurveTo(212, 130, 210, 155, 230, 148);
  ctx.bezierCurveTo(248, 142, 245, 118, 265, 124);
  ctx.bezierCurveTo(282, 130, 280, 152, 298, 146);
  ctx.bezierCurveTo(318, 140, 322, 112, 340, 124);
  ctx.bezierCurveTo(354, 134, 348, 152, 372, 142);
  ctx.bezierCurveTo(395, 132, 418, 86, 444, 84);
  ctx.bezierCurveTo(465, 82, 435, 122, 466, 134);
  ctx.bezierCurveTo(492, 144, 488, 165, 446, 166);
  ctx.stroke();

  // Signature underline flourish
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(110, 184);
  ctx.quadraticCurveTo(315, 172, 520, 180);
  ctx.stroke();

  const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
  return {
    dataUrl,
    fileName: 'aarav_signature_sample.jpg',
    width: 640,
    height: 240,
    sizeBytes: dataUrlByteSize(dataUrl),
    updatedAt: new Date().toISOString(),
  };
}

function generateSampleMarksheet(): StoredDocument {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 840;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(0, 0, 640, 840);

  // Double institutional border
  ctx.strokeStyle = '#312E81';
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, 592, 792);
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(34, 34, 572, 772);

  // Header
  ctx.fillStyle = '#1E1B4B';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CENTRAL BOARD OF SECONDARY EDUCATION', 320, 88);
  ctx.fillStyle = '#475569';
  ctx.font = '600 14px sans-serif';
  ctx.fillText('ALL INDIA SECONDARY SCHOOL EXAMINATION — MARKS STATEMENT', 320, 118);

  ctx.strokeStyle = '#CBD5E1';
  ctx.beginPath();
  ctx.moveTo(64, 142);
  ctx.lineTo(576, 142);
  ctx.stroke();

  // Candidate Metadata
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0F172A';
  ctx.font = '600 14px sans-serif';
  const rows = [
    ['Candidate Name:', 'AARAV SHARMA'],
    ['Roll Number:', '17642891'],
    ["Mother's Name:", 'SUNITA SHARMA'],
    ["Father's Name:", 'RAJESH SHARMA'],
    ['Date of Birth:', '14-08-2007'],
  ];
  rows.forEach(([k, v], idx) => {
    const y = 180 + idx * 30;
    ctx.fillStyle = '#64748B';
    ctx.fillText(k, 64, y);
    ctx.fillStyle = '#0F172A';
    ctx.fillText(v, 220, y);
  });

  // Table header
  ctx.fillStyle = '#EEF2FF';
  ctx.fillRect(64, 345, 512, 36);
  ctx.fillStyle = '#312E81';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('SUBJECT', 80, 368);
  ctx.fillText('THEORY', 320, 368);
  ctx.fillText('PRAC.', 410, 368);
  ctx.fillText('TOTAL', 495, 368);

  const subjects = [
    ['ENGLISH LNG & LIT.', '76', '20', '096'],
    ['MATHEMATICS STANDARD', '74', '20', '094'],
    ['SCIENCE', '75', '20', '095'],
    ['SOCIAL SCIENCE', '72', '20', '092'],
    ['HINDI COURSE-A', '73', '20', '093'],
  ];

  ctx.font = '500 13px sans-serif';
  subjects.forEach(([sub, th, pr, tot], idx) => {
    const y = 408 + idx * 36;
    ctx.fillStyle = '#1E293B';
    ctx.fillText(sub, 80, y);
    ctx.fillText(th, 330, y);
    ctx.fillText(pr, 418, y);
    ctx.fillText(tot, 500, y);
    ctx.strokeStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.moveTo(64, y + 12);
    ctx.lineTo(576, y + 12);
    ctx.stroke();
  });

  // Result footer
  ctx.fillStyle = '#059669';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('RESULT: PASS  |  AGGREGATE: 94.0%', 64, 635);

  // Sample Seal
  ctx.strokeStyle = '#4338CA';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(490, 705, 48, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#4338CA';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SAMPLE', 490, 702);
  ctx.fillText('VERIFIED', 490, 718);

  const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
  return {
    dataUrl,
    fileName: 'aarav_10th_marksheet_sample.jpg',
    width: 640,
    height: 840,
    sizeBytes: dataUrlByteSize(dataUrl),
    updatedAt: new Date().toISOString(),
  };
}

export function createSampleVaultData(): VaultData {
  return {
    profile: {
      fullName: 'Aarav Sharma',
      fatherName: 'Rajesh Sharma',
      motherName: 'Sunita Sharma',
      dob: '2007-08-14',
      gender: 'Male',
      category: 'General',
      aadhaarNumber: '482910375612',
      mobile: '9864012345',
      email: 'aarav.sharma2007@example.in',
      permanentAddress: 'House No. 18, Zoo Road Tiniali, Near Commerce College',
      state: 'Assam',
      district: 'Kamrup Metropolitan',
      pinCode: '781003',
      tenthBoard: 'CBSE',
      tenthRollNo: '17642891',
      tenthPercentage: '94.0',
      twelfthBoard: 'CBSE',
      twelfthRollNo: '22684510',
      twelfthPercentage: '91.6',
    },
    documents: {
      passportPhoto: generateSamplePhoto(),
      signature: generateSampleSignature(),
      marksheet: generateSampleMarksheet(),
    },
    updatedAt: new Date().toISOString(),
  };
}
