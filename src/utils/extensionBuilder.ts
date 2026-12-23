import type { VaultDocuments, VaultProfile } from '../types/vault';

/**
 * Generates a real, self-contained JavaScript bookmarklet that can be dragged
 * to the browser bookmarks bar and executed on ANY external government portal
 * (APSC, SLPRB, ADRE, NEET, SSC, UPSC, etc.) to autofill matching form fields
 * and add a pre-submission confirmation banner.
 */
export function generateAutofillBookmarklet(
  profile: VaultProfile,
  includeAadhaar: boolean
): string {
  const payload = {
    fullName: profile.fullName || '',
    fatherName: profile.fatherName || '',
    motherName: profile.motherName || '',
    dob: profile.dob || '',
    gender: profile.gender || '',
    category: profile.category || '',
    aadhaarNumber: includeAadhaar ? profile.aadhaarNumber || '' : '',
    mobile: profile.mobile || '',
    email: profile.email || '',
    permanentAddress: profile.permanentAddress || '',
    state: profile.state || '',
    district: profile.district || '',
    pinCode: profile.pinCode || '',
    tenthBoard: profile.tenthBoard || '',
    tenthRollNo: profile.tenthRollNo || '',
    tenthPercentage: profile.tenthPercentage || '',
    twelfthBoard: profile.twelfthBoard || '',
    twelfthRollNo: profile.twelfthRollNo || '',
    twelfthPercentage: profile.twelfthPercentage || '',
  };

  const json = JSON.stringify(payload);
  const script = `(function(){var d=${json};var rules=[['fatherName',/father|guardian.*name|pita/i],['motherName',/mother|mata/i],['fullName',/full.?name|candidate.?name|applicant.?name|student.?name|\\bname\\b/i],['dob',/dob|birth|janm/i],['gender',/gender|\\bsex\\b/i],['category',/category|caste|reservation/i],['aadhaarNumber',/aadhaar|aadhar|uid/i],['mobile',/mobile|phone|contact|cell/i],['email',/email|e-mail/i],['pinCode',/pin.?code|postal|zip/i],['district',/district|dist|zilla/i],['state',/\\bstate\\b|domicile/i],['permanentAddress',/address|street|locality|village/i],['tenthRollNo',/(10|tenth|hslc|matric|seba).*roll/i],['tenthPercentage',/(10|tenth|hslc|matric|seba).*(percent|pct|marks|cgpa|agg)/i],['tenthBoard',/(10|tenth|hslc|matric|seba).*board/i],['twelfthRollNo',/(12|twelfth|\\bhs\\b|ahsec|higher.?sec).*roll/i],['twelfthPercentage',/(12|twelfth|\\bhs\\b|ahsec|higher.?sec).*(percent|pct|marks|cgpa|agg)/i],['twelfthBoard',/(12|twelfth|\\bhs\\b|ahsec|higher.?sec).*board/i]];function getHint(el){var l='';if(el.id){var lb=document.querySelector('label[for="'+CSS.escape(el.id)+'"]');if(lb)l+=lb.innerText;}var p=el.closest('div,td,tr,label');if(p&&p.innerText&&p.innerText.length<160)l+=' '+p.innerText;return [el.name,el.id,el.placeholder,el.getAttribute('aria-label'),l].join(' ');}function setVal(el,val){if(!val)return false;var tag=el.tagName;if(tag==='SELECT'){var opts=Array.from(el.options);var m=opts.find(function(o){return o.text.trim().toLowerCase()===val.toLowerCase()||o.value.trim().toLowerCase()===val.toLowerCase();})||opts.find(function(o){return o.text.toLowerCase().includes(val.toLowerCase());});if(m){el.value=m.value;el.dispatchEvent(new Event('change',{bubbles:true}));return true;}return false;}var setter=Object.getOwnPropertyDescriptor(tag==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,'value').set;if(setter)setter.call(el,val);else el.value=val;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));return true;}var filled=0;document.querySelectorAll('input,select,textarea').forEach(function(el){if(el.disabled||el.readOnly||el.type==='hidden'||el.type==='file'||el.type==='password'||el.type==='submit'||el.type==='button')return;var h=getHint(el);for(var i=0;i<rules.length;i++){var k=rules[i][0],rx=rules[i][1];if(d[k]&&rx.test(h)){if(setVal(el,d[k])){el.style.border='2px solid #059669';el.style.backgroundColor='#ECFDF5';filled++;break;}}}});var confirmed=false;document.querySelectorAll('form').forEach(function(form){if(form.dataset.rhinoGuarded)return;form.dataset.rhinoGuarded='1';form.addEventListener('submit',function(e){if(!confirmed){e.preventDefault();if(window.confirm('RHINO Confirm Before Submit: Have you verified all '+filled+' autofilled fields, spelling, and CAPTCHA?')){confirmed=true;form.submit();}}});});var old=document.getElementById('rhino-ext-toast');if(old)old.remove();var t=document.createElement('div');t.id='rhino-ext-toast';t.textContent='RHINO Assam: '+filled+' field(s) filled. Submit guard enabled — review before submitting.';t.style.cssText='position:fixed;bottom:20px;right:20px;z-index:2147483647;background:#214443;color:#fff;padding:12px 18px;border-radius:12px;border:1px solid #F2AC29;font:600 13px system-ui,sans-serif;box-shadow:0 12px 30px rgba(0,0,0,0.28);';document.body.appendChild(t);setTimeout(function(){if(t.parentNode)t.remove();},5500);})();`;

  return `javascript:${encodeURIComponent(script)}`;
}

/**
 * Generates the real Manifest V3 files for the installable RHINO Chrome/Edge/Brave Extension
 * with:
 *  - Live sync from the RHINO web app into chrome.storage.local
 *  - AI-based field recognition via the RHINO server (/api/ai/map-fields)
 *  - Automatic document selection, HTML5 Canvas resizing & DataTransfer attachment
 *  - Mandatory pre-submission user confirmation bar on external websites
 */
export function buildExtensionFiles(
  profile: VaultProfile,
  documents: VaultDocuments,
  includeAadhaar: boolean,
  serverOrigin: string
): Record<string, string> {
  const safeProfile = {
    ...profile,
    aadhaarNumber: includeAadhaar ? profile.aadhaarNumber : '',
  };

  const embeddedDocs = {
    passportPhoto: documents.passportPhoto?.dataUrl || '',
    signature: documents.signature?.dataUrl || '',
    marksheet: documents.marksheet?.dataUrl || '',
  };

  const manifest = JSON.stringify(
    {
      manifest_version: 3,
      name: 'RHINO — Assam AI Exam Autofill Extension',
      version: '2.0.0',
      description:
        'Cross-website autofill with AI field recognition, automatic document resizing, validation, and submit confirmation for APSC, SLPRB, ADRE, NEET, SSC & UPSC.',
      permissions: ['activeTab', 'scripting', 'storage'],
      host_permissions: ['<all_urls>'],
      background: {
        service_worker: 'background.js',
      },
      action: {
        default_popup: 'popup.html',
        default_title: 'RHINO Assam AI Autofill',
      },
      content_scripts: [
        {
          matches: ['<all_urls>'],
          js: ['content.js'],
          run_at: 'document_idle',
        },
      ],
    },
    null,
    2
  );

  const contentJs = `// RHINO v2.0 — Cross-Website Autofill Content Script (Manifest V3)
// Features: Live RHINO App Sync, AI Field Mapping, Auto Document Resize & Attach, Confirm-Before-Submit Guard.
const RHINO_SEED_PROFILE = ${JSON.stringify(safeProfile)};
const RHINO_SEED_DOCS = ${JSON.stringify(embeddedDocs)};
const RHINO_DEFAULT_SERVER = ${JSON.stringify(serverOrigin || '')};

// Listen for live sync broadcasts from the RHINO web app
window.addEventListener('message', (event) => {
  if (event.source !== window || !event.data || event.data.type !== 'RHINO_VAULT_SYNC') return;
  try {
    const payload = event.data.payload || {};
    chrome.storage.local.set({
      rhinoProfile: payload.profile || RHINO_SEED_PROFILE,
      rhinoDocs: payload.documents || RHINO_SEED_DOCS,
      rhinoServerOrigin: event.data.serverOrigin || RHINO_DEFAULT_SERVER,
      rhinoSyncedAt: new Date().toISOString(),
    });
    window.postMessage({ type: 'RHINO_VAULT_SYNC_ACK', syncedAt: new Date().toISOString() }, '*');
  } catch (err) {
    console.warn('[RHINO Sync]', err);
  }
});

// Advertise installed status to the RHINO web app
window.postMessage({ type: 'RHINO_EXTENSION_READY', version: '2.0.0' }, '*');

function getRhinoFieldHint(el) {
  let label = '';
  if (el.id) {
    const lb = document.querySelector('label[for="' + CSS.escape(el.id) + '"]');
    if (lb) label += lb.innerText;
  }
  const parent = el.closest('div,td,tr,label,fieldset');
  const surroundingText = parent && parent.innerText && parent.innerText.length < 220 ? parent.innerText : '';
  return {
    label: (label || surroundingText).trim().slice(0, 180),
    surroundingText: surroundingText.trim().slice(0, 220),
    hint: [el.name, el.id, el.placeholder, el.getAttribute('aria-label'), label, surroundingText].join(' '),
  };
}

function collectEmptyFormFields() {
  const nodes = Array.from(document.querySelectorAll('input, select, textarea'));
  const descriptors = [];
  const nodeMap = new Map();

  nodes.forEach((el, idx) => {
    if (el.disabled || el.readOnly || ['hidden', 'password', 'submit', 'button', 'reset'].includes(el.type)) {
      return;
    }
    const id = el.id || el.name || ('rhino_field_' + idx);
    const meta = getRhinoFieldHint(el);
    nodeMap.set(id, el);
    descriptors.push({
      id,
      label: meta.label,
      name: el.name || '',
      placeholder: el.placeholder || '',
      type: el.type || el.tagName.toLowerCase(),
      accept: el.accept || '',
      surroundingText: meta.surroundingText,
      options: el.tagName === 'SELECT'
        ? Array.from(el.options).slice(0, 25).map((o) => o.text.trim()).filter(Boolean)
        : undefined,
    });
  });

  return { descriptors: descriptors.slice(0, 80), nodeMap };
}

function localFallbackRules(hint) {
  const rules = [
    ['fatherName', /father|guardian.*name|pita/i],
    ['motherName', /mother|mata/i],
    ['fullName', /full.?name|candidate.?name|applicant.?name|student.?name|\\bname\\b/i],
    ['dob', /dob|birth|janm/i],
    ['gender', /gender|\\bsex\\b/i],
    ['category', /category|caste|reservation/i],
    ['aadhaarNumber', /aadhaar|aadhar|uid/i],
    ['mobile', /mobile|phone|contact|cell/i],
    ['email', /email|e-mail/i],
    ['pinCode', /pin.?code|postal|zip/i],
    ['district', /district|dist|zilla/i],
    ['state', /\\bstate\\b|domicile/i],
    ['permanentAddress', /address|street|locality|village/i],
    ['tenthRollNo', /(10|tenth|hslc|matric|seba).*roll/i],
    ['tenthPercentage', /(10|tenth|hslc|matric|seba).*(percent|pct|marks|cgpa|agg)/i],
    ['tenthBoard', /(10|tenth|hslc|matric|seba).*board/i],
    ['twelfthRollNo', /(12|twelfth|\\bhs\\b|ahsec|higher.?sec).*roll/i],
    ['twelfthPercentage', /(12|twelfth|\\bhs\\b|ahsec|higher.?sec).*(percent|pct|marks|cgpa|agg)/i],
    ['twelfthBoard', /(12|twelfth|\\bhs\\b|ahsec|higher.?sec).*board/i],
  ];
  for (const [k, rx] of rules) {
    if (rx.test(hint)) return k;
  }
  return 'ignore';
}

function parseDocSpec(text, kind, aiMeta) {
  const defaults = kind === 'signature'
    ? { width: 140, height: 60, minKB: 5, maxKB: 30, fit: 'contain' }
    : kind === 'marksheet'
    ? { width: 640, height: 840, minKB: 20, maxKB: 250, fit: 'contain' }
    : { width: 210, height: 270, minKB: 15, maxKB: 100, fit: 'cover' };

  let width = aiMeta?.detectedWidth || defaults.width;
  let height = aiMeta?.detectedHeight || defaults.height;
  let minKB = aiMeta?.detectedMinKB || defaults.minKB;
  let maxKB = aiMeta?.detectedMaxKB || defaults.maxKB;

  const dm = text.match(/(\\d{2,4})\\s*[x×*]\\s*(\\d{2,4})/i);
  if (dm && !aiMeta?.detectedWidth) { width = Number(dm[1]); height = Number(dm[2]); }
  const km = text.match(/(\\d{1,3})\\s*(?:[-–—]|to)\\s*(\\d{1,4})\\s*kb/i);
  if (km && !aiMeta?.detectedMaxKB) { minKB = Number(km[1]); maxKB = Number(km[2]); }

  return { width, height, minKB, maxKB, fit: defaults.fit };
}

function resizeDataUrlToFile(dataUrl, spec, fileName) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = async () => {
      const c = document.createElement('canvas');
      c.width = spec.width;
      c.height = spec.height;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, spec.width, spec.height);
      if (spec.fit === 'cover') {
        const s = Math.max(spec.width / img.width, spec.height / img.height);
        const dw = img.width * s, dh = img.height * s;
        ctx.drawImage(img, (spec.width - dw) / 2, (spec.height - dh) * 0.28, dw, dh);
      } else {
        const s = Math.min((spec.width * 0.9) / img.width, (spec.height * 0.9) / img.height);
        const dw = img.width * s, dh = img.height * s;
        ctx.drawImage(img, (spec.width - dw) / 2, (spec.height - dh) / 2, dw, dh);
      }
      let lo = 0.05, hi = 0.98, best = null;
      for (let i = 0; i < 9; i++) {
        const mid = (lo + hi) / 2;
        const b = await new Promise((res) => c.toBlob(res, 'image/jpeg', mid));
        best = b;
        if (b.size > spec.maxKB * 1024) hi = mid;
        else lo = mid;
      }
      resolve(new File([best], fileName, { type: 'image/jpeg', lastModified: Date.now() }));
    };
    img.onerror = reject;
    img.src = dataUrl;
  });
}

function applyTextOrSelect(el, val) {
  if (!val) return false;
  if (el.tagName === 'SELECT') {
    const opts = Array.from(el.options);
    const match =
      opts.find((o) => o.text.trim().toLowerCase() === val.toLowerCase() || o.value.trim().toLowerCase() === val.toLowerCase()) ||
      opts.find((o) => o.text.toLowerCase().includes(val.toLowerCase()));
    if (!match) return false;
    el.value = match.value;
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }
  const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  if (setter) setter.call(el, val);
  else el.value = val;
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
}

function installConfirmBeforeSubmitGuard(summaryText) {
  document.querySelectorAll('form').forEach((form) => {
    if (form.dataset.rhinoGuarded) return;
    form.dataset.rhinoGuarded = '1';
    let approved = false;
    form.addEventListener('submit', (e) => {
      if (approved) return;
      e.preventDefault();
      showConfirmOverlay(summaryText, () => {
        approved = true;
        form.submit();
      });
    });
  });
}

function showConfirmOverlay(summaryText, onConfirm) {
  const prev = document.getElementById('rhino-confirm-bar');
  if (prev) prev.remove();
  const bar = document.createElement('div');
  bar.id = 'rhino-confirm-bar';
  bar.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:rgba(15,23,42,0.65);display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif;';
  const card = document.createElement('div');
  card.style.cssText = 'background:#fff;border-radius:18px;max-width:420px;width:100%;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.35);';
  const hdr = document.createElement('div');
  hdr.style.cssText = 'background:#214443;color:#fff;padding:16px 20px;font-weight:800;font-size:15px;';
  hdr.textContent = 'RHINO Confirm Before Submit';
  const body = document.createElement('div');
  body.style.cssText = 'padding:18px 20px;font-size:13px;color:#334155;line-height:1.5;';
  body.textContent = summaryText + ' Verify spelling, photo, signature, and CAPTCHA before final submission.';
  const row = document.createElement('div');
  row.style.cssText = 'padding:0 20px 18px;display:flex;gap:10px;justify-content:flex-end;';
  const cancelBtn = document.createElement('button');
  cancelBtn.textContent = 'Review Form';
  cancelBtn.style.cssText = 'padding:10px 14px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;font-weight:600;font-size:12px;cursor:pointer;';
  cancelBtn.onclick = () => bar.remove();
  const okBtn = document.createElement('button');
  okBtn.textContent = 'Confirm & Submit';
  okBtn.style.cssText = 'padding:10px 16px;border-radius:10px;border:0;background:#F2AC29;color:#162B2A;font-weight:700;font-size:12px;cursor:pointer;';
  okBtn.onclick = () => { bar.remove(); onConfirm(); };
  row.append(cancelBtn, okBtn);
  card.append(hdr, body, row);
  bar.append(card);
  document.body.appendChild(bar);
}

function showRhinoToast(msg) {
  const prev = document.getElementById('rhino-ext-toast');
  if (prev) prev.remove();
  const el = document.createElement('div');
  el.id = 'rhino-ext-toast';
  el.textContent = msg;
  el.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:2147483647;background:#214443;color:#fff;padding:12px 18px;border-radius:12px;border:1px solid #F2AC29;font:600 13px system-ui,sans-serif;box-shadow:0 12px 30px rgba(0,0,0,0.28);';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 5000);
}

async function runRhinoAutofill(useAI) {
  const stored = await chrome.storage.local.get(['rhinoProfile', 'rhinoDocs', 'rhinoServerOrigin']);
  const profile = stored.rhinoProfile || RHINO_SEED_PROFILE;
  const docs = stored.rhinoDocs || RHINO_SEED_DOCS;
  const serverOrigin = stored.rhinoServerOrigin || RHINO_DEFAULT_SERVER;

  const { descriptors, nodeMap } = collectEmptyFormFields();
  let mappings = [];
  let modeLabel = 'Smart Local Matcher';

  if (useAI && serverOrigin && descriptors.length > 0) {
    try {
      const json = await new Promise((resolve) => {
        chrome.runtime.sendMessage(
          {
            action: 'RHINO_AI_MAP_FIELDS',
            serverOrigin,
            payload: {
              portalTitle: document.title,
              portalUrl: location.href,
              fields: descriptors,
            },
          },
          (resp) => {
            if (chrome.runtime.lastError || !resp || !resp.ok) {
              resolve(null);
              return;
            }
            resolve(resp.data);
          }
        );
      });
      if (json && Array.isArray(json.mappings) && json.mappings.length > 0) {
        mappings = json.mappings;
        modeLabel = 'Gemini AI Recognition';
      }
    } catch (e) {
      console.warn('[RHINO AI fallback to local]', e);
    }
  }

  let filled = 0;
  let attached = 0;
  const aiMapById = new Map(mappings.map((m) => [m.fieldId, m]));

  for (const desc of descriptors) {
    const el = nodeMap.get(desc.id);
    if (!el) continue;
    const aiMatch = aiMapById.get(desc.id);
    const key = aiMatch ? aiMatch.vaultKey : localFallbackRules(desc.label + ' ' + desc.name + ' ' + desc.placeholder + ' ' + desc.surroundingText);
    if (!key || key === 'ignore') continue;

    if (el.type === 'file') {
      const docKind = ['passportPhoto', 'signature', 'marksheet'].includes(key)
        ? key
        : /sign/i.test(desc.label + desc.surroundingText)
        ? 'signature'
        : /marksheet|hslc|certificate/i.test(desc.label + desc.surroundingText)
        ? 'marksheet'
        : 'passportPhoto';
      const src = docs[docKind];
      if (src) {
        try {
          const spec = parseDocSpec(desc.label + ' ' + desc.surroundingText, docKind, aiMatch);
          const file = await resizeDataUrlToFile(src, spec, 'RHINO_' + docKind + '.jpg');
          const dt = new DataTransfer();
          dt.items.add(file);
          el.files = dt.files;
          el.dispatchEvent(new Event('change', { bubbles: true }));
          el.style.outline = '2px solid #059669';
          attached++;
        } catch (err) {
          console.warn('[RHINO File Attach]', err);
        }
      }
      continue;
    }

    const val = profile[key];
    if (val && applyTextOrSelect(el, String(val))) {
      el.style.border = '2px solid #059669';
      el.style.backgroundColor = '#ECFDF5';
      filled++;
    }
  }

  const summary = 'RHINO (' + modeLabel + '): ' + filled + ' field(s) filled & ' + attached + ' resized file(s) attached.';
  installConfirmBeforeSubmitGuard(summary);
  showRhinoToast(summary + ' Submit guard active.');
  return { filled, attached, modeLabel };
}

chrome.runtime.onMessage.addListener((req, _sender, sendResponse) => {
  if (req && req.action === 'RHINO_AUTOFILL') {
    runRhinoAutofill(Boolean(req.useAI)).then(sendResponse);
    return true;
  }
});
`;

  const popupHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>RHINO Assam</title>
  <style>
    body { width: 310px; margin: 0; font-family: system-ui, sans-serif; background: #F6F9F9; color: #162B2A; }
    .top { background: #214443; color: #fff; padding: 14px 16px; display: flex; justify-content: space-between; align-items: center; }
    .brand { font-weight: 800; font-size: 16px; letter-spacing: 0.04em; color: #F2AC29; }
    .body { padding: 14px 16px; }
    p { font-size: 12px; color: #536867; margin: 0 0 12px; line-height: 1.45; }
    label { display: flex; align-items: center; gap: 8px; font-size: 12px; margin-bottom: 12px; cursor: pointer; }
    button { width: 100%; padding: 11px; border: 0; border-radius: 99px; background: #F2AC29; color: #162B2A; font-weight: 700; font-size: 13px; cursor: pointer; }
    button:hover { background: #E0991B; }
    #status { margin-top: 10px; font-size: 12px; font-weight: 600; color: #059669; min-height: 18px; line-height: 1.4; }
  </style>
</head>
<body>
  <div class="top">
    <span class="brand">RHINO v2</span>
    <span style="font-size:11px;opacity:0.85">Assam AI Autofill</span>
  </div>
  <div class="body">
    <p>Autofill text fields, auto-resize &amp; attach documents, and guard the submit button on this website.</p>
    <label>
      <input type="checkbox" id="useAiToggle" checked />
      <span>Use Gemini AI for unfamiliar field labels</span>
    </label>
    <button id="fillBtn">Autofill &amp; Attach Files</button>
    <div id="status"></div>
  </div>
  <script src="popup.js"></script>
</body>
</html>`;

  const popupJs = `document.getElementById('fillBtn').addEventListener('click', async () => {
  const status = document.getElementById('status');
  const useAI = document.getElementById('useAiToggle').checked;
  status.style.color = '#214443';
  status.textContent = useAI ? 'Scanning form with AI...' : 'Filling fields locally...';
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) {
    status.textContent = 'No active tab detected.';
    return;
  }
  chrome.tabs.sendMessage(tab.id, { action: 'RHINO_AUTOFILL', useAI }, (res) => {
    if (chrome.runtime.lastError) {
      status.style.color = '#B45309';
      status.textContent = 'Refresh the target webpage once and click again.';
      return;
    }
    status.style.color = '#059669';
    status.textContent = res.modeLabel + ': Filled ' + res.filled + ' field(s) & attached ' + res.attached + ' file(s). Submit guard active!';
  });
});
`;

  const readmeTxt = `RHINO v2.0 — Assam AI Exam Autofill Browser Extension (Manifest V3)
====================================================================

What's included in v2.0:
1. Actual cross-website autofill (APSC, SLPRB, ADRE, NEET, SSC, UPSC & any portal)
2. Gemini AI field recognition for unfamiliar / regional labels (never sends your personal values)
3. Automatic document selection, HTML5 Canvas resizing & DataTransfer file attachment
4. Live sync bridge with the RHINO web app (chrome.storage.local)
5. Mandatory Confirm-Before-Submit overlay guarding external portal forms

How to install in Chrome, Edge, or Brave:
1. Extract this ZIP folder to your computer.
2. Open chrome://extensions (or edge://extensions).
3. Turn ON "Developer mode" in the top-right corner.
4. Click "Load unpacked" and choose the extracted folder.
5. Open any exam portal and click the RHINO icon -> Autofill & Attach Files.
`;

  const backgroundJs = `// RHINO v2.0 Background Service Worker
// Proxies schema-only AI field mapping requests to bypass external portal CORS/CSP restrictions.
chrome.runtime.onMessage.addListener((req, _sender, sendResponse) => {
  if (!req || req.action !== 'RHINO_AI_MAP_FIELDS') return;
  const origin = String(req.serverOrigin || '').replace(/\\/$/, '');
  if (!origin || !/^https?:\\/\\//i.test(origin)) {
    sendResponse({ ok: false, error: 'Invalid RHINO server origin.' });
    return;
  }
  fetch(origin + '/api/ai/map-fields', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req.payload || {}),
  })
    .then(async (resp) => {
      if (!resp.ok) {
        sendResponse({ ok: false, status: resp.status });
        return;
      }
      const data = await resp.json();
      sendResponse({ ok: true, data });
    })
    .catch((err) => {
      sendResponse({ ok: false, error: String(err) });
    });
  return true;
});
`;

  return {
    'manifest.json': manifest,
    'background.js': backgroundJs,
    'content.js': contentJs,
    'popup.html': popupHtml,
    'popup.js': popupJs,
    'README.txt': readmeTxt,
  };
}

// Lightweight zero-dependency CRC32 & uncompressed ZIP generator for instant downloads
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function createZipBlob(files: Record<string, string>): Blob {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  const entries = Object.entries(files);
  for (const [name, content] of entries) {
    const nameBytes = encoder.encode(name);
    const dataBytes = encoder.encode(content);
    const crc = crc32(dataBytes);
    const size = dataBytes.length;

    const lh = new Uint8Array(30 + nameBytes.length);
    const lhv = new DataView(lh.buffer);
    lhv.setUint32(0, 0x04034b50, true);
    lhv.setUint16(4, 20, true);
    lhv.setUint16(6, 0, true);
    lhv.setUint16(8, 0, true);
    lhv.setUint16(10, 0, true);
    lhv.setUint16(12, 0, true);
    lhv.setUint32(14, crc, true);
    lhv.setUint32(18, size, true);
    lhv.setUint32(22, size, true);
    lhv.setUint16(26, nameBytes.length, true);
    lhv.setUint16(28, 0, true);
    lh.set(nameBytes, 30);

    localParts.push(lh, dataBytes);

    const ch = new Uint8Array(46 + nameBytes.length);
    const chv = new DataView(ch.buffer);
    chv.setUint32(0, 0x02014b50, true);
    chv.setUint16(4, 20, true);
    chv.setUint16(6, 20, true);
    chv.setUint16(8, 0, true);
    chv.setUint16(10, 0, true);
    chv.setUint16(12, 0, true);
    chv.setUint16(14, 0, true);
    chv.setUint32(16, crc, true);
    chv.setUint32(20, size, true);
    chv.setUint32(24, size, true);
    chv.setUint16(28, nameBytes.length, true);
    chv.setUint16(30, 0, true);
    chv.setUint16(32, 0, true);
    chv.setUint16(34, 0, true);
    chv.setUint16(36, 0, true);
    chv.setUint32(38, 0, true);
    chv.setUint32(42, offset, true);
    ch.set(nameBytes, 46);

    centralParts.push(ch);
    offset += lh.length + dataBytes.length;
  }

  let centralSize = 0;
  for (const part of centralParts) centralSize += part.length;

  const eocd = new Uint8Array(22);
  const eocdv = new DataView(eocd.buffer);
  eocdv.setUint32(0, 0x06054b50, true);
  eocdv.setUint16(4, 0, true);
  eocdv.setUint16(6, 0, true);
  eocdv.setUint16(8, entries.length, true);
  eocdv.setUint16(10, entries.length, true);
  eocdv.setUint32(12, centralSize, true);
  eocdv.setUint32(16, offset, true);
  eocdv.setUint16(20, 0, true);

  return new Blob([...localParts, ...centralParts, eocd] as BlobPart[], {
    type: 'application/zip',
  });
}
