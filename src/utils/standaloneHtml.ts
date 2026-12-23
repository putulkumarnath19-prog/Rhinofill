export function buildStandaloneHtml(): string {
  const closeScript = '</' + 'script>';
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>RHINO — Assam Standalone Exam Vault &amp; Resizer</title>
  <script src="https://cdn.tailwindcss.com">${closeScript}
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=JetBrains+Mono:wght@400;600&family=Plus+Jakarta+Sans:wght@600;700&display=swap" rel="stylesheet" />
  <style>
    body { font-family: 'DM Sans', system-ui, sans-serif; }
    h1, h2, h3, .font-display { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }
    .font-mono { font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }
  </style>
</head>
<body class="bg-slate-50 text-slate-900 min-h-screen pb-24 md:pb-10">
  <!-- PIN Lock Gate -->
  <div id="pinGate" class="hidden fixed inset-0 z-50 bg-slate-950 text-white flex items-center justify-center p-4">
    <div class="w-full max-w-sm rounded-3xl border border-slate-800 bg-slate-900 p-6 space-y-5 text-center">
      <h2 class="font-display text-xl font-bold">FormFlow Local Locked</h2>
      <p class="text-xs text-slate-400">Enter your 4-digit PIN to unlock your local vault.</p>
      <div id="pinDots" class="flex justify-center gap-4 py-2"></div>
      <p id="pinError" class="text-xs text-rose-400 hidden">Incorrect PIN. Try again.</p>
      <div class="grid grid-cols-3 gap-3" id="pinKeypad"></div>
      <button type="button" onclick="wipeAllLocalData()" class="text-xs text-slate-400 underline pt-2">Forgot PIN? Wipe &amp; Reset Vault</button>
    </div>
  </div>

  <!-- Top Header -->
  <header class="sticky top-0 z-30 bg-[#214443] text-white border-b border-white/10">
    <div class="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
      <span class="font-display text-lg font-extrabold tracking-wide text-[#F2AC29] whitespace-nowrap">RHINO</span>
      <nav class="hidden md:flex items-center gap-6 text-sm font-medium">
        <button type="button" onclick="switchTab('vault')" id="dtab-vault" class="tab-btn whitespace-nowrap">Master Vault</button>
        <button type="button" onclick="switchTab('resizer')" id="dtab-resizer" class="tab-btn whitespace-nowrap">Exam Resizer</button>
        <button type="button" onclick="switchTab('simulator')" id="dtab-simulator" class="tab-btn whitespace-nowrap">Portal Simulator</button>
      </nav>
      <button type="button" onclick="openSecurityModal()" class="min-h-[40px] px-4 py-1.5 rounded-full bg-[#F2AC29] text-[#162B2A] text-xs font-bold whitespace-nowrap">Security</button>
    </div>
  </header>

  <!-- Workspace Toolbar -->
  <div class="max-w-6xl mx-auto px-4 sm:px-6 pt-4 flex flex-wrap items-center justify-between gap-2">
    <span id="saveBadge" class="text-xs font-medium text-emerald-700">Saved Locally on Device (100% Offline)</span>
    <div class="flex flex-wrap items-center gap-2">
      <button type="button" onclick="loadSampleStudentData()" class="min-h-[40px] px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs font-semibold">Load Sample Student Data</button>
      <button type="button" onclick="if(confirm('Clear all local data?')) wipeAllLocalData()" class="min-h-[40px] px-3 py-1.5 rounded-xl border border-rose-200 bg-white text-rose-700 text-xs font-semibold">Clear All Local Data</button>
    </div>
  </div>

  <!-- Main Content -->
  <main class="max-w-6xl mx-auto px-4 sm:px-6 py-5">
    <!-- TAB 1: MASTER VAULT -->
    <section id="view-vault" class="space-y-6">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 class="font-display text-base font-bold border-b border-slate-100 pb-3">Applicant Profile &amp; Academics</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3" id="vaultFormGrid"></div>
        </div>
        <div class="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 class="font-display text-base font-bold border-b border-slate-100 pb-3">Master Uploads</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-xs font-semibold mb-1">Passport Photo</label>
              <input type="file" accept="image/*" onchange="handleUpload('passportPhoto', this)" class="text-xs w-full" />
              <div id="prev-passportPhoto" class="mt-2"></div>
            </div>
            <div class="border-t border-slate-100 pt-3">
              <label class="block text-xs font-semibold mb-1">Signature</label>
              <input type="file" accept="image/*" onchange="handleUpload('signature', this)" class="text-xs w-full" />
              <div id="prev-signature" class="mt-2"></div>
            </div>
            <div class="border-t border-slate-100 pt-3">
              <label class="block text-xs font-semibold mb-1">10th Marksheet / ID Proof</label>
              <input type="file" accept="image/*" onchange="handleUpload('marksheet', this)" class="text-xs w-full" />
              <div id="prev-marksheet" class="mt-2"></div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- TAB 2: RESIZER -->
    <section id="view-resizer" class="hidden space-y-5">
      <div class="flex flex-wrap gap-2">
        <button type="button" onclick="selectPreset('neet')" id="pre-neet" class="min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold border">NEET UG</button>
        <button type="button" onclick="selectPreset('ssc')" id="pre-ssc" class="min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold border">SSC / UPSC</button>
        <button type="button" onclick="selectPreset('custom')" id="pre-custom" class="min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold border">Assam State / Custom</button>
      </div>
      <div id="customControls" class="hidden rounded-2xl border border-slate-200 bg-white p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div><label class="text-xs font-medium">Photo Width (px)</label><input id="cw" type="number" value="250" oninput="renderResizer()" class="w-full mt-1 border rounded-lg px-3 py-2 text-sm font-mono" /></div>
        <div><label class="text-xs font-medium">Photo Height (px)</label><input id="ch" type="number" value="320" oninput="renderResizer()" class="w-full mt-1 border rounded-lg px-3 py-2 text-sm font-mono" /></div>
        <div><label class="text-xs font-medium">Max Size: <span id="ckbVal" class="font-mono">80</span> KB</label><input id="ckb" type="range" min="15" max="300" step="5" value="80" oninput="document.getElementById('ckbVal').textContent=this.value; renderResizer()" class="w-full mt-3" /></div>
      </div>
      <div id="resizerCards" class="grid grid-cols-1 md:grid-cols-3 gap-4"></div>
    </section>

    <!-- TAB 3: PORTAL SIMULATOR -->
    <section id="view-simulator" class="hidden space-y-4">
      <div id="simToast" class="hidden rounded-xl bg-emerald-950 text-white px-4 py-3 text-xs font-semibold"></div>
      <div class="rounded-2xl border border-slate-300 bg-white overflow-hidden">
        <div class="bg-indigo-950 text-white px-5 py-3.5">
          <h2 class="font-display text-base font-bold">Simulated Government Application Portal (NEET / SSC Rules)</h2>
        </div>
        <form onsubmit="submitSimulator(event)" class="p-5 space-y-5">
          <div id="simFields" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"></div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div id="simPhotoSlot" class="rounded-xl border border-dashed border-slate-300 p-4 text-xs text-slate-500">Photo slot (200×230 px · 10–200 KB)</div>
            <div id="simSigSlot" class="rounded-xl border border-dashed border-slate-300 p-4 text-xs text-slate-500">Signature slot (140×60 px · 4–30 KB)</div>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <div class="flex items-center gap-2">
              <canvas id="simCaptchaCanvas" width="140" height="40" class="rounded border border-slate-300 bg-slate-100"></canvas>
              <button type="button" onclick="drawSimCaptcha()" class="min-h-[40px] px-3 rounded-lg border text-xs font-semibold">Refresh</button>
              <input id="simCaptchaInput" type="text" placeholder="CAPTCHA" class="w-32 min-h-[40px] border rounded-lg px-3 text-sm font-mono uppercase" />
            </div>
            <button type="submit" class="min-h-[44px] px-5 rounded-xl bg-slate-900 text-white text-xs font-semibold">Submit Application</button>
          </div>
        </form>
      </div>
      <div class="fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto z-30 flex justify-end">
        <button type="button" onclick="runOneClickAutofill()" class="min-h-[48px] w-full md:w-auto px-5 py-3 rounded-2xl bg-emerald-600 text-white text-sm font-semibold shadow-xl">⚡ 1-Click Auto-Fill &amp; Attach Resized Files</button>
      </div>
    </section>
  </main>

  <!-- Mobile Bottom Nav -->
  <nav class="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur border-t border-slate-200 grid grid-cols-3">
    <button type="button" onclick="switchTab('vault')" id="mtab-vault" class="text-xs font-semibold">Master Vault</button>
    <button type="button" onclick="switchTab('resizer')" id="mtab-resizer" class="text-xs font-semibold">Exam Resizer</button>
    <button type="button" onclick="switchTab('simulator')" id="mtab-simulator" class="text-xs font-semibold">Portal Demo</button>
  </nav>

  <!-- Security Modal -->
  <div id="secModal" class="hidden fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
    <div class="w-full max-w-lg rounded-2xl bg-white p-5 space-y-4">
      <div class="flex justify-between items-center border-b pb-3">
        <h3 class="font-display font-bold">PIN Lock &amp; AES-GCM Backup</h3>
        <button type="button" onclick="closeSecurityModal()" class="text-xs font-semibold px-3 py-1.5 rounded-lg border">Close</button>
      </div>
      <div class="space-y-2">
        <label class="block text-xs font-semibold">Set 4-Digit PIN</label>
        <div class="flex gap-2">
          <input id="newPinInput" maxlength="4" type="password" placeholder="4 digits" class="border rounded-lg px-3 py-2 text-sm font-mono flex-1" />
          <button type="button" onclick="saveNewPin()" class="px-4 py-2 rounded-xl bg-indigo-900 text-white text-xs font-semibold">Save PIN</button>
          <button type="button" onclick="clearPin()" class="px-3 py-2 rounded-xl border text-xs">Disable</button>
        </div>
      </div>
      <div class="space-y-2 border-t pt-3">
        <label class="block text-xs font-semibold">Export AES-GCM Encrypted Backup (.json)</label>
        <div class="flex gap-2">
          <input id="expPass" type="password" placeholder="Passphrase" class="border rounded-lg px-3 py-2 text-sm flex-1" />
          <button type="button" onclick="exportEncryptedJson()" class="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold">Export</button>
        </div>
      </div>
      <div class="space-y-2 border-t pt-3">
        <label class="block text-xs font-semibold">Import Encrypted Backup (.json)</label>
        <input id="impFile" type="file" accept=".json" class="text-xs w-full" />
        <div class="flex gap-2">
          <input id="impPass" type="password" placeholder="Passphrase" class="border rounded-lg px-3 py-2 text-sm flex-1" />
          <button type="button" onclick="importEncryptedJson()" class="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold">Restore</button>
        </div>
      </div>
    </div>
  </div>

  <script>
    const VAULT_KEY = 'formflow_local_vault_v1';
    const PIN_KEY = 'formflow_local_pin_v1';
    const FIELDS = [
      ['fullName','Full Name'],['fatherName',"Father's Name"],['motherName',"Mother's Name"],
      ['dob','Date of Birth','date'],['gender','Gender'],['category','Category'],
      ['aadhaarNumber','Aadhaar Number'],['mobile','Mobile'],['email','Email'],
      ['permanentAddress','Permanent Address'],['state','State'],['district','District'],
      ['pinCode','PIN Code'],['tenthBoard','10th Board'],['tenthRollNo','10th Roll No'],
      ['tenthPercentage','10th %'],['twelfthBoard','12th Board'],['twelfthRollNo','12th Roll No'],['twelfthPercentage','12th %']
    ];
    let vault = JSON.parse(localStorage.getItem(VAULT_KEY) || 'null') || { profile:{}, documents:{} };
    let currentPreset = 'neet';
    let currentCaptcha = '';
    let enteredPin = '';

    function saveVault() {
      vault.updatedAt = new Date().toISOString();
      localStorage.setItem(VAULT_KEY, JSON.stringify(vault));
      document.getElementById('saveBadge').textContent = 'Saved Locally on Device · ' + new Date().toLocaleTimeString();
    }

    function renderVaultForm() {
      const grid = document.getElementById('vaultFormGrid');
      grid.innerHTML = FIELDS.map(([k, lbl, type]) => {
        const val = vault.profile[k] || '';
        const displayVal = (k === 'aadhaarNumber' && val.length > 4) ? ('XXXX-XXXX-' + val.slice(-4)) : val;
        return '<div><label class="block text-xs font-medium text-slate-600 mb-1">' + lbl + '</label>' +
          '<input data-field="' + k + '" type="' + (type || 'text') + '" value="' + String(displayVal).replace(/"/g,'&quot;') + '" ' +
          'class="vault-input w-full min-h-[42px] rounded-lg border border-slate-300 px-3 py-2 text-sm" /></div>';
      }).join('');
      grid.querySelectorAll('.vault-input').forEach(inp => {
        const key = inp.getAttribute('data-field');
        inp.addEventListener('focus', () => {
          if (key === 'aadhaarNumber') inp.value = vault.profile.aadhaarNumber || '';
        });
        inp.addEventListener('input', () => {
          vault.profile[key] = inp.value;
          saveVault();
        });
      });
      ['passportPhoto','signature','marksheet'].forEach(docKey => {
        const doc = vault.documents[docKey];
        const el = document.getElementById('prev-' + docKey);
        el.innerHTML = doc ? '<div class="flex items-center gap-3"><img src="'+doc.dataUrl+'" class="h-16 w-16 object-cover rounded border" /><span class="text-xs font-mono text-emerald-700">'+Math.round(doc.sizeBytes/1024)+' KB</span></div>' : '<span class="text-xs text-slate-400">No file uploaded</span>';
      });
    }

    function handleUpload(key, input) {
      const file = input.files[0];
      if (!file) return;
      const r = new FileReader();
      r.onload = () => {
        vault.documents[key] = { dataUrl: r.result, sizeBytes: file.size, fileName: file.name };
        saveVault();
        renderVaultForm();
        renderResizer();
      };
      r.readAsDataURL(file);
    }

    function switchTab(tab) {
      ['vault','resizer','simulator'].forEach(t => {
        document.getElementById('view-' + t).classList.toggle('hidden', t !== tab);
        document.getElementById('dtab-' + t).className = t === tab ? 'font-bold text-indigo-900 border-b-2 border-indigo-900 pb-1' : 'text-slate-600';
        document.getElementById('mtab-' + t).className = t === tab ? 'text-xs font-bold text-indigo-900' : 'text-xs text-slate-500';
      });
      if (tab === 'resizer') renderResizer();
      if (tab === 'simulator') { renderSimulatorFields(); drawSimCaptcha(); }
    }

    function selectPreset(p) {
      currentPreset = p;
      document.getElementById('customControls').classList.toggle('hidden', p !== 'custom');
      ['neet','ssc','custom'].forEach(k => {
        const btn = document.getElementById('pre-' + k);
        btn.className = k === p ? 'min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-950 text-white' : 'min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold border bg-white text-slate-700';
      });
      renderResizer();
    }

    function resizeImageCanvas(dataUrl, w, h, minKB, maxKB, fit) {
      return new Promise(resolve => {
        const img = new Image();
        img.onload = async () => {
          const c = document.createElement('canvas');
          c.width = w; c.height = h;
          const ctx = c.getContext('2d');
          ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0,0,w,h);
          if (fit === 'cover') {
            const scale = Math.max(w / img.width, h / img.height);
            const dw = img.width * scale, dh = img.height * scale;
            ctx.drawImage(img, (w - dw)/2, (h - dh)*0.28, dw, dh);
          } else {
            const scale = Math.min((w*0.9)/img.width, (h*0.9)/img.height);
            const dw = img.width * scale, dh = img.height * scale;
            ctx.drawImage(img, (w - dw)/2, (h - dh)/2, dw, dh);
          }
          let lo = 0.05, hi = 0.98, best = null;
          for (let i=0; i<9; i++) {
            const mid = (lo + hi) / 2;
            const b = await new Promise(res => c.toBlob(res, 'image/jpeg', mid));
            best = b;
            if (b.size > maxKB * 1024) hi = mid; else lo = mid;
          }
          const outUrl = await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(best); });
          resolve({ url: outUrl, kb: (best.size/1024).toFixed(1) });
        };
        img.src = dataUrl;
      });
    }

    async function renderResizer() {
      const box = document.getElementById('resizerCards');
      const specs = currentPreset === 'neet'
        ? [['Passport Photo','passportPhoto',200,230,10,200,'cover'],['Signature','signature',140,60,4,30,'contain'],['Postcard 4×6','passportPhoto',400,600,10,200,'cover']]
        : currentPreset === 'ssc'
        ? [['SSC Photo (3.5×4.5cm)','passportPhoto',275,354,20,50,'cover'],['SSC Signature','signature',140,60,10,20,'contain']]
        : [['Custom Photo','passportPhoto',Number(document.getElementById('cw').value)||250,Number(document.getElementById('ch').value)||320,5,Number(document.getElementById('ckb').value)||80,'cover'],['Signature','signature',140,60,4,30,'contain']];

      const html = [];
      for (const [label, key, w, h, minK, maxK, fit] of specs) {
        const doc = vault.documents[key];
        if (!doc) {
          html.push('<div class="rounded-2xl border bg-white p-5 text-xs text-slate-500">Upload '+label+' in Master Vault</div>');
          continue;
        }
        const res = await resizeImageCanvas(doc.dataUrl, w, h, minK, maxK, fit);
        html.push('<div class="rounded-2xl border bg-white p-5 space-y-3"><h3 class="font-display font-semibold text-sm">'+label+'</h3>' +
          '<div class="bg-slate-50 border rounded-xl p-3 flex justify-center"><img src="'+res.url+'" class="max-h-40 object-contain border bg-white"/></div>' +
          '<p class="text-xs font-mono text-emerald-700">'+w+'×'+h+' px · '+res.kb+' KB JPG</p>' +
          '<a href="'+res.url+'" download="'+label.replace(/\\s+/g,'_')+'.jpg" class="inline-flex min-h-[42px] items-center px-4 rounded-xl bg-indigo-900 text-white text-xs font-semibold">Download Ready File</a></div>');
      }
      box.innerHTML = html.join('');
    }

    function renderSimulatorFields() {
      const el = document.getElementById('simFields');
      if (el.children.length > 0) return;
      el.innerHTML = FIELDS.map(([k, lbl, type]) =>
        '<div><label class="block text-xs text-slate-600 mb-1">'+lbl+'</label>' +
        '<input id="sim-'+k+'" type="'+(type||'text')+'" class="w-full min-h-[40px] rounded border border-slate-300 px-3 py-1.5 text-sm" /></div>'
      ).join('');
    }

    function drawSimCaptcha() {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      currentCaptcha = Array.from({length:6}, () => chars[Math.floor(Math.random()*chars.length)]).join('');
      const c = document.getElementById('simCaptchaCanvas');
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#F1F5F9'; ctx.fillRect(0,0,140,40);
      ctx.fillStyle = '#1E1B4B'; ctx.font = 'bold 20px monospace';
      ctx.fillText(currentCaptcha, 18, 27);
    }

    async function runOneClickAutofill() {
      const t0 = performance.now();
      let count = 0;
      FIELDS.forEach(([k]) => {
        const inp = document.getElementById('sim-' + k);
        const val = vault.profile[k] || '';
        if (inp && val) {
          inp.value = k === 'aadhaarNumber' ? 'XXXX-XXXX-' + val.slice(-4) : val;
          inp.className = 'w-full min-h-[40px] rounded border border-emerald-500 bg-emerald-50 px-3 py-1.5 text-sm font-medium';
          count++;
        }
      });
      let imgs = 0;
      if (vault.documents.passportPhoto) {
        const r = await resizeImageCanvas(vault.documents.passportPhoto.dataUrl, 200, 230, 10, 200, 'cover');
        document.getElementById('simPhotoSlot').innerHTML = '<div class="flex items-center gap-3 text-emerald-800"><img src="'+r.url+'" class="h-20 border"/><span>Attached · 200×230 px · '+r.kb+' KB JPG</span></div>';
        imgs++;
      }
      if (vault.documents.signature) {
        const r = await resizeImageCanvas(vault.documents.signature.dataUrl, 140, 60, 4, 30, 'contain');
        document.getElementById('simSigSlot').innerHTML = '<div class="flex items-center gap-3 text-emerald-800"><img src="'+r.url+'" class="h-14 border bg-white p-1"/><span>Attached · 140×60 px · '+r.kb+' KB JPG</span></div>';
        imgs++;
      }
      const secs = Math.max(0.1, (performance.now() - t0)/1000).toFixed(1);
      const toast = document.getElementById('simToast');
      toast.textContent = count + ' fields filled & ' + imgs + ' images auto-formatted in ' + secs + 's — verify and enter CAPTCHA to submit';
      toast.classList.remove('hidden');
    }

    function submitSimulator(e) {
      e.preventDefault();
      const val = document.getElementById('simCaptchaInput').value.trim().toUpperCase();
      const toast = document.getElementById('simToast');
      if (val !== currentCaptcha) {
        toast.textContent = 'Invalid CAPTCHA. Please match the characters shown.';
        toast.classList.remove('hidden');
        return;
      }
      toast.textContent = 'Simulated Portal Application Submitted Locally (Zero server requests sent).';
      toast.classList.remove('hidden');
    }

    function loadSampleStudentData() {
      const c1 = document.createElement('canvas'); c1.width = 400; c1.height = 480;
      const g1 = c1.getContext('2d'); g1.fillStyle='#E2E8F0'; g1.fillRect(0,0,400,480);
      g1.fillStyle='#1E293B'; g1.beginPath(); g1.arc(200,480,140,Math.PI,0); g1.fill();
      g1.fillStyle='#E5AC89'; g1.beginPath(); g1.arc(200,200,72,0,Math.PI*2); g1.fill();
      const pUrl = c1.toDataURL('image/jpeg', 0.9);

      const c2 = document.createElement('canvas'); c2.width = 400; c2.height = 160;
      const g2 = c2.getContext('2d'); g2.fillStyle='#FFFFFF'; g2.fillRect(0,0,400,160);
      g2.strokeStyle='#1E3A8A'; g2.lineWidth=5; g2.beginPath(); g2.moveTo(40,100); g2.quadraticCurveTo(180,30,340,105); g2.stroke();
      const sUrl = c2.toDataURL('image/jpeg', 0.9);

      vault = {
        profile: {
          fullName:'Aarav Sharma', fatherName:'Rajesh Sharma', motherName:'Sunita Sharma',
          dob:'2007-08-14', gender:'Male', category:'General', aadhaarNumber:'482910375612',
          mobile:'9864012345', email:'aarav.sharma@example.in', permanentAddress:'House 18, Zoo Road Tiniali',
          state:'Assam', district:'Kamrup Metropolitan', pinCode:'781003',
          tenthBoard:'CBSE', tenthRollNo:'17642891', tenthPercentage:'94.0',
          twelfthBoard:'CBSE', twelfthRollNo:'22684510', twelfthPercentage:'91.6'
        },
        documents: {
          passportPhoto: { dataUrl: pUrl, sizeBytes: Math.round(pUrl.length * 0.75), fileName: 'sample_photo.jpg' },
          signature: { dataUrl: sUrl, sizeBytes: Math.round(sUrl.length * 0.75), fileName: 'sample_sig.jpg' }
        }
      };
      saveVault();
      renderVaultForm();
      renderResizer();
    }

    function wipeAllLocalData() {
      localStorage.removeItem(VAULT_KEY);
      localStorage.removeItem(PIN_KEY);
      location.reload();
    }

    function openSecurityModal() { document.getElementById('secModal').classList.remove('hidden'); }
    function closeSecurityModal() { document.getElementById('secModal').classList.add('hidden'); }

    async function sha256(str) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,'0')).join('');
    }
    async function saveNewPin() {
      const pin = document.getElementById('newPinInput').value;
      if (!/^\\d{4}$/.test(pin)) return;
      localStorage.setItem(PIN_KEY, await sha256(pin));
      closeSecurityModal();
    }
    function clearPin() { localStorage.removeItem(PIN_KEY); closeSecurityModal(); }

    async function exportEncryptedJson() {
      const pass = document.getElementById('expPass').value;
      if (pass.length < 4) return;
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const baseKey = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
      const key = await crypto.subtle.deriveKey({name:'PBKDF2', salt, iterations:100000, hash:'SHA-256'}, baseKey, {name:'AES-GCM', length:256}, false, ['encrypt']);
      const ct = await crypto.subtle.encrypt({name:'AES-GCM', iv}, key, new TextEncoder().encode(JSON.stringify(vault)));
      const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u)));
      const bundle = JSON.stringify({format:'formflow-local-encrypted-v1', iterations:100000, salt:b64(salt), iv:b64(iv), ciphertext:b64(ct)});
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([bundle], {type:'application/json'}));
      a.download = 'formflow-backup.json';
      a.click();
    }

    async function importEncryptedJson() {
      const f = document.getElementById('impFile').files[0];
      const pass = document.getElementById('impPass').value;
      if (!f || !pass) return;
      try {
        const d = JSON.parse(await f.text());
        const ub64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
        const baseKey = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
        const key = await crypto.subtle.deriveKey({name:'PBKDF2', salt:ub64(d.salt), iterations:d.iterations||100000, hash:'SHA-256'}, baseKey, {name:'AES-GCM', length:256}, false, ['decrypt']);
        const pt = await crypto.subtle.decrypt({name:'AES-GCM', iv:ub64(d.iv)}, key, ub64(d.ciphertext));
        vault = JSON.parse(new TextDecoder().decode(pt));
        saveVault(); renderVaultForm(); closeSecurityModal();
      } catch {}
    }

    // Boot PIN Gate if active
    (function init() {
      const savedPin = localStorage.getItem(PIN_KEY);
      if (savedPin) {
        document.getElementById('pinGate').classList.remove('hidden');
        const kp = document.getElementById('pinKeypad');
        ['1','2','3','4','5','6','7','8','9','','0','⌫'].forEach(k => {
          if (!k) { kp.innerHTML += '<div></div>'; return; }
          const b = document.createElement('button');
          b.type = 'button';
          b.textContent = k;
          b.className = 'min-h-[52px] rounded-2xl bg-slate-800 font-mono font-bold text-lg';
          b.onclick = async () => {
            if (k === '⌫') enteredPin = enteredPin.slice(0,-1);
            else if (enteredPin.length < 4) enteredPin += k;
            document.getElementById('pinDots').innerHTML = [0,1,2,3].map(i => '<span class="h-3 w-3 rounded-full '+(i<enteredPin.length?'bg-emerald-400':'bg-slate-700')+'"></span>').join('');
            if (enteredPin.length === 4) {
              if (await sha256(enteredPin) === savedPin) document.getElementById('pinGate').classList.add('hidden');
              else { document.getElementById('pinError').classList.remove('hidden'); enteredPin = ''; }
            }
          };
          kp.appendChild(b);
        });
        document.getElementById('pinDots').innerHTML = [0,1,2,3].map(() => '<span class="h-3 w-3 rounded-full bg-slate-700"></span>').join('');
      }
      renderVaultForm();
      selectPreset('neet');
      switchTab('vault');
    })();
  ${closeScript}
</body>
</html>`;
}
