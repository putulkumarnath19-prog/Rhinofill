import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  FolderLock,
  Home,
  Image as ImageIcon,
  LayoutDashboard,
  Lock,
  Puzzle,
  Shield,
} from 'lucide-react';
import { DashboardView } from './components/DashboardView';
import { ExamResizerTab } from './components/ExamResizerTab';
import { ExtensionHubTab } from './components/ExtensionHubTab';
import { HomeView } from './components/HomeView';
import { MasterVaultTab } from './components/MasterVaultTab';
import { PinLockScreen } from './components/PinLockScreen';
import { PortalSimulatorTab } from './components/PortalSimulatorTab';
import { RhinoMark } from './components/RhinoLogo';
import { SecurityModal } from './components/SecurityModal';
import type {
  ExamPresetKey,
  PinMeta,
  StoredDocument,
  VaultData,
  VaultDocuments,
  VaultProfile,
} from './types/vault';
import { createSampleVaultData, EMPTY_VAULT } from './utils/sampleData';
import { buildStandaloneHtml } from './utils/standaloneHtml';

const VAULT_STORAGE_KEY = 'formflow_local_vault_v1';
const PIN_STORAGE_KEY = 'formflow_local_pin_v1';

type ActiveTab = 'home' | 'dashboard' | 'vault' | 'resizer' | 'simulator' | 'extension';

function readStoredVault(): VaultData {
  try {
    const raw = localStorage.getItem(VAULT_STORAGE_KEY);
    if (!raw) return EMPTY_VAULT;
    const parsed = JSON.parse(raw) as Partial<VaultData>;
    return {
      profile: { ...EMPTY_VAULT.profile, ...(parsed.profile || {}) },
      documents: { ...EMPTY_VAULT.documents, ...(parsed.documents || {}) },
      updatedAt: parsed.updatedAt || null,
    };
  } catch {
    return EMPTY_VAULT;
  }
}

function readStoredPin(): PinMeta | null {
  try {
    const raw = localStorage.getItem(PIN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PinMeta;
    if (parsed && typeof parsed.hash === 'string' && typeof parsed.salt === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export default function App() {
  const [vault, setVault] = useState<VaultData>(() => readStoredVault());
  const [pinMeta, setPinMeta] = useState<PinMeta | null>(() => readStoredPin());
  const [isLocked, setIsLocked] = useState<boolean>(() => Boolean(readStoredPin()));
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [selectedPreset, setSelectedPreset] = useState<ExamPresetKey>('apsc');
  const [securityModalOpen, setSecurityModalOpen] = useState(false);
  const [bannerMessage, setBannerMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(vault));
    } catch {
      setBannerMessage('Browser storage quota reached. Try using smaller image uploads.');
    }
  }, [vault]);

  useEffect(() => {
    if (pinMeta) {
      localStorage.setItem(PIN_STORAGE_KEY, JSON.stringify(pinMeta));
    } else {
      localStorage.removeItem(PIN_STORAGE_KEY);
    }
  }, [pinMeta]);

  function showNotice(msg: string) {
    setBannerMessage(msg);
    setTimeout(() => {
      setBannerMessage((curr) => (curr === msg ? null : curr));
    }, 4500);
  }

  function navigateTo(tab: ActiveTab) {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openPresetInResizer(preset: ExamPresetKey) {
    setSelectedPreset(preset);
    navigateTo('resizer');
  }

  function handleProfileChange<K extends keyof VaultProfile>(key: K, value: VaultProfile[K]) {
    setVault((prev) => ({
      ...prev,
      profile: { ...prev.profile, [key]: value },
      updatedAt: new Date().toISOString(),
    }));
  }

  function handleDocumentChange<K extends keyof VaultDocuments>(
    key: K,
    doc: StoredDocument | null
  ) {
    setVault((prev) => ({
      ...prev,
      documents: { ...prev.documents, [key]: doc },
      updatedAt: new Date().toISOString(),
    }));
  }

  function handleLoadSampleData() {
    const sample = createSampleVaultData();
    setVault(sample);
    showNotice('Sample Assam student data & documents loaded locally into RHINO.');
  }

  function handleClearAllData() {
    localStorage.removeItem(VAULT_STORAGE_KEY);
    localStorage.removeItem(PIN_STORAGE_KEY);
    setVault(EMPTY_VAULT);
    setPinMeta(null);
    setIsLocked(false);
    showNotice('All local RHINO vault data and PIN settings have been erased.');
  }

  function handleDownloadStandalone() {
    const html = buildStandaloneHtml();
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rhino-assam-local.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showNotice('Downloaded standalone rhino-assam-local.html.');
  }

  if (isLocked && pinMeta) {
    return (
      <PinLockScreen
        pinMeta={pinMeta}
        onUnlock={() => setIsLocked(false)}
        onResetAllData={handleClearAllData}
      />
    );
  }

  const desktopNavItems: { key: ActiveTab; label: string }[] = [
    { key: 'home', label: 'Home' },
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'vault', label: 'Vault' },
    { key: 'resizer', label: 'Resizer' },
    { key: 'simulator', label: 'Simulator' },
    { key: 'extension', label: 'Extension' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F9F9] text-[#162B2A] pb-16 md:pb-0">
      {/* Top Navigation Bar — Matching the deep forest-teal reference screenshot */}
      <header className="sticky top-0 z-40 bg-[#214443] border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: RHINO Brand Symbol + Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="inline-flex items-center gap-2 text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RhinoMark className="h-7 w-7 text-[#F2AC29]" />
            <span className="font-display text-lg font-extrabold tracking-wide">RHINO</span>
          </button>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {desktopNavItems.map((item) => {
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => navigateTo(item.key)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-[#F2AC29] text-white font-semibold'
                      : 'border-transparent text-white/75 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Golden Amber Rounded CTA matching photo */}
          <div className="flex items-center gap-2 shrink-0">
            {pinMeta && (
              <button
                type="button"
                onClick={() => setIsLocked(true)}
                aria-label="Lock Vault"
                className="hidden sm:inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-white/20 text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Lock className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setSecurityModalOpen(true)}
              className="min-h-[40px] px-5 py-2 rounded-full bg-[#F2AC29] hover:bg-[#E0991B] text-[#162B2A] text-xs font-bold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Shield className="h-3.5 w-3.5" />
              <span>Security</span>
            </button>
          </div>
        </div>
      </header>

      {/* Transient Notification Banner */}
      {bannerMessage && (
        <div className="fixed top-20 right-4 left-4 sm:left-auto sm:max-w-md z-50">
          <div
            role="status"
            className="rounded-2xl border border-[#F2AC29]/60 bg-[#183231] text-white px-4 py-3 text-xs font-medium shadow-xl flex items-center gap-2.5"
          >
            <CheckCircle2 className="h-4 w-4 text-[#F2AC29] shrink-0" />
            <span>{bannerMessage}</span>
          </div>
        </div>
      )}

      {/* Main Viewport */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <HomeView
            vault={vault}
            onNavigate={navigateTo}
            onOpenPreset={openPresetInResizer}
            onLoadSample={handleLoadSampleData}
          />
        )}

        {activeTab === 'dashboard' && (
          <DashboardView
            vault={vault}
            hasPin={Boolean(pinMeta)}
            onNavigate={navigateTo}
            onOpenPreset={openPresetInResizer}
            onLoadSample={handleLoadSampleData}
            onOpenSecurity={() => setSecurityModalOpen(true)}
            onDownloadStandalone={handleDownloadStandalone}
          />
        )}

        {activeTab === 'vault' && (
          <MasterVaultTab
            vault={vault}
            onProfileChange={handleProfileChange}
            onDocumentChange={handleDocumentChange}
            onJumpToTab={(tab) => navigateTo(tab)}
          />
        )}

        {activeTab === 'resizer' && (
          <ExamResizerTab
            documents={vault.documents}
            initialPreset={selectedPreset}
            onGoToVault={() => navigateTo('vault')}
            onLoadSample={handleLoadSampleData}
          />
        )}

        {activeTab === 'simulator' && (
          <PortalSimulatorTab
            vault={vault}
            onLoadSample={handleLoadSampleData}
            onGoToVault={() => navigateTo('vault')}
          />
        )}

        {activeTab === 'extension' && (
          <ExtensionHubTab
            vault={vault}
            onLoadSample={handleLoadSampleData}
            onGoToVault={() => navigateTo('vault')}
          />
        )}
      </main>

      {/* Quiet Assam-Pride Footer */}
      <footer className="bg-[#183231] text-white/75 border-t border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <RhinoMark className="h-6 w-6 text-[#F2AC29]" />
            <div className="text-xs">
              <p className="font-display font-bold text-white tracking-wide">
                RHINO · Assam Exam Vault &amp; Autofill Extension
              </p>
              <p className="text-white/60 mt-0.5">
                Inspired by Kaziranga&apos;s One-Horned Rhino · 100% private, on-device storage.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <button
              type="button"
              onClick={() => navigateTo('dashboard')}
              className="hover:text-[#F2AC29] transition-colors cursor-pointer"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => navigateTo('extension')}
              className="hover:text-[#F2AC29] transition-colors cursor-pointer"
            >
              Extension
            </button>
            <button
              type="button"
              onClick={handleDownloadStandalone}
              className="hover:text-[#F2AC29] transition-colors cursor-pointer"
            >
              Offline HTML
            </button>
            <button
              type="button"
              onClick={() => setSecurityModalOpen(true)}
              className="hover:text-[#F2AC29] transition-colors cursor-pointer"
            >
              Backup &amp; PIN
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-[#DCE6E5] grid grid-cols-5 items-center"
      >
        {[
          { key: 'home' as const, label: 'Home', Icon: Home },
          { key: 'dashboard' as const, label: 'Board', Icon: LayoutDashboard },
          { key: 'vault' as const, label: 'Vault', Icon: FolderLock },
          { key: 'resizer' as const, label: 'Resize', Icon: ImageIcon },
          { key: 'extension' as const, label: 'Ext.', Icon: Puzzle },
        ].map(({ key, label, Icon }) => {
          const isActive = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => navigateTo(key)}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                isActive ? 'text-[#214443]' : 'text-slate-500'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] font-semibold whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Security & Backup Modal */}
      <SecurityModal
        open={securityModalOpen}
        onClose={() => setSecurityModalOpen(false)}
        vault={vault}
        pinMeta={pinMeta}
        onSetPin={(meta) => setPinMeta(meta)}
        onLockNow={() => setIsLocked(true)}
        onImportVault={(imported) => {
          setVault(imported);
          showNotice('Encrypted backup restored locally into RHINO.');
        }}
        onClearAllData={handleClearAllData}
      />
    </div>
  );
}
