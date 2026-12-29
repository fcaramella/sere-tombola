import { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  LayoutGrid,
  Ticket,
  Printer,
  Settings,
  Download,
  Trophy,
  X,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { TabelloneView } from './components/TabelloneView';
import { CartelleView } from './components/CartelleView';
import { PrintView } from './components/PrintView';
import { SettingsModal } from './components/SettingsModal';
import { InstallModal } from './components/InstallModal';
import { getSmorfiaLabel } from './data/smorfia';
import {
  generateCartelleSet,
  PRIZE_LABELS,
  type Cartella,
  type PrizeType,
} from './utils/cartella';
import {
  playDrawChime,
  playNumberAudio,
  playPrizeAudio,
  playTick,
  playWinFanfare,
} from './utils/audio';
import { DEFAULT_SETTINGS, type AppTab, type GameSettings } from './types';

const STORAGE_KEY = 'sere-tombola-state-v1';

interface PersistedState {
  drawn: number[];
  manualMarked: number[];
  claimedPrizes: PrizeType[];
  cartelle: Cartella[];
  cartellaMarks: Record<string, number[]>;
  settings: GameSettings;
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        drawn: Array.isArray(parsed.drawn) ? parsed.drawn : [],
        manualMarked: Array.isArray(parsed.manualMarked) ? parsed.manualMarked : [],
        claimedPrizes: Array.isArray(parsed.claimedPrizes) ? parsed.claimedPrizes : [],
        cartelle:
          Array.isArray(parsed.cartelle) && parsed.cartelle.length > 0
            ? parsed.cartelle
            : generateCartelleSet(2, 1),
        cartellaMarks: parsed.cartellaMarks && typeof parsed.cartellaMarks === 'object' ? parsed.cartellaMarks : {},
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      };
    }
  } catch {
    // Fallback to clean initial state
  }
  return {
    drawn: [],
    manualMarked: [],
    claimedPrizes: [],
    cartelle: generateCartelleSet(2, 1),
    cartellaMarks: {},
    settings: DEFAULT_SETTINGS,
  };
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function App() {
  const initial = useRef<PersistedState | null>(null);
  if (initial.current === null) {
    initial.current = loadState();
  }

  const [tab, setTab] = useState<AppTab>('tabellone');
  const [drawn, setDrawn] = useState<number[]>(initial.current.drawn);
  const [manualMarked, setManualMarked] = useState<number[]>(initial.current.manualMarked);
  const [claimedPrizes, setClaimedPrizes] = useState<PrizeType[]>(initial.current.claimedPrizes);
  const [cartelle, setCartelle] = useState<Cartella[]>(initial.current.cartelle);
  const [cartellaMarks, setCartellaMarks] = useState<Record<string, number[]>>(
    initial.current.cartellaMarks
  );
  const [settings, setSettings] = useState<GameSettings>(initial.current.settings);

  const [isSpinning, setIsSpinning] = useState(false);
  const [displayNum, setDisplayNum] = useState<number | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [celebration, setCelebration] = useState<{ prize: PrizeType; source?: string } | null>(null);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const spinTimerRef = useRef<number | null>(null);

  // Persist everything to localStorage automatically
  useEffect(() => {
    try {
      const payload: PersistedState = {
        drawn,
        manualMarked,
        claimedPrizes,
        cartelle,
        cartellaMarks,
        settings,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [drawn, manualMarked, claimedPrizes, cartelle, cartellaMarks, settings]);

  // Detect standalone PWA mode & listen for install prompt
  useEffect(() => {
    const checkStandalone = () => {
      const standalone =
        window.matchMedia?.('(display-mode: standalone)').matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone === true;
      setIsStandalone(Boolean(standalone));
    };
    checkStandalone();

    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', () => {
      setIsStandalone(true);
      setInstallPrompt(null);
    });
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Track fullscreen changes
  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (spinTimerRef.current) window.clearTimeout(spinTimerRef.current);
    };
  }, []);

  const fireConfetti = useCallback((big = false) => {
    const colors =
      settings.theme === 'natale'
        ? ['#b91c1c', '#fbbf24', '#166534', '#fef3c7']
        : ['#1d4ed8', '#fbbf24', '#dc2626', '#ffffff'];
    confetti({
      particleCount: big ? 140 : 80,
      spread: big ? 100 : 75,
      origin: { y: 0.55 },
      colors,
    });
    if (big) {
      window.setTimeout(() => {
        confetti({
          particleCount: 90,
          angle: 60,
          spread: 65,
          origin: { x: 0, y: 0.65 },
          colors,
        });
        confetti({
          particleCount: 90,
          angle: 120,
          spread: 65,
          origin: { x: 1, y: 0.65 },
          colors,
        });
      }, 260);
    }
  }, [settings.theme]);

  const handleDraw = useCallback(() => {
    if (isSpinning) return;
    const drawnSet = new Set(drawn);
    const pool = Array.from({ length: 90 }, (_, i) => i + 1).filter((n) => !drawnSet.has(n));
    if (pool.length === 0) return;

    const finalNum = pool[Math.floor(Math.random() * pool.length)];
    setIsSpinning(true);

    let step = 0;
    const totalSteps = 10;
    const tick = () => {
      step++;
      if (step < totalSteps) {
        const preview = pool[Math.floor(Math.random() * pool.length)];
        setDisplayNum(preview);
        if (settings.soundEnabled) playTick();
        spinTimerRef.current = window.setTimeout(tick, 45 + step * 8);
      } else {
        setIsSpinning(false);
        setDisplayNum(finalNum);
        setDrawn((prev) => [...prev, finalNum]);
        if (settings.soundEnabled) playDrawChime();
        if (settings.voiceEnabled) {
          const label = getSmorfiaLabel(finalNum, settings.kidsMode);
          playNumberAudio(finalNum, {
            voicePack: settings.voicePack,
            voiceURI: settings.voiceURI,
            rate: settings.voiceRate,
            smorfiaLabel: settings.voiceReadSmorfia && label ? label : undefined,
          });
        }
      }
    };
    tick();
  }, [drawn, isSpinning, settings]);

  // Spacebar shortcut on Tabellone tab for easy LIM / desktop extraction
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (tab !== 'tabellone' || settingsOpen || celebration) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'BUTTON' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        handleDraw();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tab, settingsOpen, celebration, handleDraw]);

  const handleUndo = useCallback(() => {
    setDrawn((prev) => {
      if (prev.length === 0) return prev;
      const removed = prev[prev.length - 1];
      setManualMarked((m) => m.filter((n) => n !== removed));
      return prev.slice(0, -1);
    });
  }, []);

  const handleReset = useCallback(() => {
    setDrawn([]);
    setManualMarked([]);
    setClaimedPrizes([]);
    setDisplayNum(null);
    setCelebration(null);
  }, []);

  const handleToggleManualMark = useCallback((num: number) => {
    setManualMarked((prev) =>
      prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num]
    );
  }, []);

  const handleSyncManualMarks = useCallback(() => {
    setManualMarked([...drawn]);
  }, [drawn]);

  const triggerCelebration = useCallback(
    (prize: PrizeType, source?: string) => {
      setClaimedPrizes((prev) => (prev.includes(prize) ? prev : [...prev, prize]));
      setCelebration({ prize, source });
      if (settings.soundEnabled) playWinFanfare();
      if (settings.voiceEnabled) {
        playPrizeAudio(prize, {
          voicePack: settings.voicePack,
          voiceURI: settings.voiceURI,
          rate: settings.voiceRate,
        });
      }
      fireConfetti(prize === 'tombola' || prize === 'cinquina');
    },
    [
      fireConfetti,
      settings.soundEnabled,
      settings.voiceEnabled,
      settings.voicePack,
      settings.voiceURI,
      settings.voiceRate,
    ]
  );

  const handleClaimPrize = useCallback(
    (prize: PrizeType) => {
      if (claimedPrizes.includes(prize)) {
        setClaimedPrizes((prev) => prev.filter((p) => p !== prize));
      } else {
        triggerCelebration(prize);
      }
    },
    [claimedPrizes, triggerCelebration]
  );

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  // Cartelle handlers
  const handleSetCartelleCount = useCallback((count: number) => {
    setCartelle((prev) => {
      if (count === prev.length) return prev;
      if (count < prev.length) return prev.slice(0, count);
      const extra = generateCartelleSet(count - prev.length, prev.length + 1);
      return [...prev, ...extra];
    });
  }, []);

  const handleRegenerateCartelle = useCallback(() => {
    setCartelle((prev) => generateCartelleSet(prev.length, 1));
    setCartellaMarks({});
  }, []);

  const handleToggleCartellaCell = useCallback((cartellaId: string, num: number) => {
    setCartellaMarks((prev) => {
      const current = prev[cartellaId] ?? [];
      const next = current.includes(num)
        ? current.filter((n) => n !== num)
        : [...current, num];
      return { ...prev, [cartellaId]: next };
    });
  }, []);

  const handleClearCartelleMarks = useCallback(() => {
    setCartellaMarks({});
  }, []);

  const handleAutoMarkFromDrawn = useCallback(() => {
    const drawnSet = new Set(drawn);
    const next: Record<string, number[]> = {};
    for (const c of cartelle) {
      const hits: number[] = [];
      for (const row of c.grid) {
        for (const cell of row) {
          if (cell !== null && drawnSet.has(cell)) hits.push(cell);
        }
      }
      next[c.id] = hits;
    }
    setCartellaMarks(next);
  }, [cartelle, drawn]);

  const handleInstall = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      const res = await installPrompt.userChoice;
      if (res.outcome === 'accepted') {
        setInstallPrompt(null);
        setIsStandalone(true);
      }
      return;
    }
    setInstallModalOpen(true);
  };

  const updateSettings = (patch: Partial<GameSettings>) =>
    setSettings((prev) => ({ ...prev, ...patch }));

  const isNatale = settings.theme === 'natale';

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${
        isNatale ? 'festive-bg' : 'classic-bg'
      }`}
    >
      {/* Top Navigation Bar */}
      <header
        className={`no-print sticky top-0 z-30 border-b backdrop-blur-md ${
          isNatale
            ? 'border-amber-200/70 bg-surface/90 text-ink'
            : 'border-slate-200 bg-white/90 text-slate-900'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
          {/* Brand */}
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-2.5 md:flex-none">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-gold-300 font-display text-sm font-extrabold text-amber-50 shadow-sm sm:h-10 sm:w-10 sm:text-base ${
                isNatale ? 'tombola-chip' : 'tombola-chip-classic'
              }`}
            >
              90
            </div>
            <div className="min-w-0">
              <h1
                className={`truncate font-display text-sm font-extrabold leading-tight tracking-tight sm:text-xl ${
                  isNatale ? 'text-crimson-900' : 'text-blue-950'
                }`}
              >
                La Tombola di Serena
              </h1>
              <p className="hidden text-[11px] font-medium text-ink-muted sm:block">
                {isNatale ? 'Amarena & Oro · Tabellone, cartelle e stampa' : 'Blu Majolica · Tabellone, cartelle e stampa'}
              </p>
            </div>
          </div>

          {/* Primary Tabs (desktop) */}
          <nav
            className={`hidden items-center gap-1 rounded-2xl border p-1 md:flex ${
              isNatale ? 'border-amber-200/70 bg-cream' : 'border-slate-200 bg-slate-100'
            }`}
          >
            {[
              { id: 'tabellone' as AppTab, label: 'Tabellone', icon: LayoutGrid },
              { id: 'cartelle' as AppTab, label: 'Cartelle', icon: Ticket },
              { id: 'stampa' as AppTab, label: 'Stampa A4', icon: Printer },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-sm font-bold transition ${
                  tab === id
                    ? isNatale
                      ? 'bg-crimson-800 text-amber-50 shadow-sm'
                      : 'bg-blue-900 text-white shadow-sm'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </nav>

          {/* Right Quick Actions */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            {!isStandalone && (
              <button
                type="button"
                onClick={handleInstall}
                className="inline-flex h-9 items-center gap-1 rounded-xl bg-crimson-800 px-2.5 text-xs font-bold text-amber-50 shadow-sm transition hover:bg-crimson-900 sm:gap-1.5 sm:px-3"
                aria-label="Installa app"
                title="Installa sul dispositivo"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Installa</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
              className="flex h-9 w-9 items-center justify-center rounded-xl text-ink-muted transition hover:bg-stone-200/60 hover:text-ink"
              title={settings.soundEnabled ? 'Disattiva audio' : 'Attiva audio'}
              aria-label={settings.soundEnabled ? 'Disattiva audio' : 'Attiva audio'}
            >
              {settings.soundEnabled ? (
                <Volume2 className="h-5 w-5" />
              ) : (
                <VolumeX className="h-5 w-5 opacity-55" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-cream px-2.5 text-xs font-bold text-ink transition hover:border-amber-300 hover:bg-amber-50 sm:px-3"
              aria-label="Apri impostazioni"
            >
              <Settings className="h-4 w-4 text-crimson-800" />
              <span className="hidden sm:inline">Opzioni</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-3 pb-24 pt-4 sm:px-5 md:pb-8">
        {tab === 'tabellone' && (
          <TabelloneView
            drawn={drawn}
            manualMarked={manualMarked}
            onToggleManualMark={handleToggleManualMark}
            onSyncManualMarks={handleSyncManualMarks}
            isSpinning={isSpinning}
            displayNum={displayNum}
            onDraw={handleDraw}
            onUndo={handleUndo}
            onReset={handleReset}
            settings={settings}
            onUpdateSettings={updateSettings}
            claimedPrizes={claimedPrizes}
            onClaimPrize={handleClaimPrize}
            isFullscreen={isFullscreen}
            onToggleFullscreen={handleToggleFullscreen}
          />
        )}

        {tab === 'cartelle' && (
          <CartelleView
            cartelle={cartelle}
            cartellaMarks={cartellaMarks}
            drawn={drawn}
            onToggleCell={handleToggleCartellaCell}
            onSetCount={handleSetCartelleCount}
            onRegenerate={handleRegenerateCartelle}
            onClearMarks={handleClearCartelleMarks}
            onAutoMarkFromDrawn={handleAutoMarkFromDrawn}
            settings={settings}
            onCelebratePrize={triggerCelebration}
          />
        )}

        {tab === 'stampa' && <PrintView drawn={drawn} />}
      </main>

      {/* Bottom Mobile Navigation */}
      <nav className="no-print fixed bottom-0 left-0 right-0 z-30 border-t border-amber-200/80 bg-white/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-2xl backdrop-blur-md md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-3 gap-1">
          {[
            { id: 'tabellone' as AppTab, label: 'Tabellone', icon: LayoutGrid },
            { id: 'cartelle' as AppTab, label: 'Cartelle', icon: Ticket },
            { id: 'stampa' as AppTab, label: 'Stampa', icon: Printer },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[11px] font-extrabold transition ${
                tab === id
                  ? isNatale
                    ? 'bg-crimson-800 text-amber-100 shadow-sm'
                    : 'bg-blue-800 text-white shadow-sm'
                  : 'text-stone-500 hover:bg-stone-100'
              }`}
            >
              <Icon className="h-5 w-5" />
              {label}
            </button>
          ))}
        </div>
      </nav>

      {/* Settings Modal */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onChange={updateSettings}
      />

      {/* Install Guide Modal (iOS / Android / Desktop fallback) */}
      <InstallModal open={installModalOpen} onClose={() => setInstallModalOpen(false)} />

      {/* Celebration Modal */}
      {celebration && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 p-4 backdrop-blur-sm"
          onClick={() => setCelebration(null)}
        >
          <div
            className="relative w-full max-w-sm animate-pop-in rounded-3xl border-4 border-amber-400 bg-gradient-to-b from-cream to-amber-50 p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setCelebration(null)}
              className="absolute right-3 top-3 rounded-full p-1.5 text-stone-400 hover:bg-stone-200/70 hover:text-stone-700"
              aria-label="Chiudi"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-amber-400 text-crimson-900 shadow-lg">
              <Trophy className="h-9 w-9" />
            </div>
            <div className="text-xs font-extrabold uppercase tracking-widest text-pine-700">
              Complimenti!
            </div>
            <h2 className="font-display mt-1 text-4xl font-extrabold text-crimson-900">
              {PRIZE_LABELS[celebration.prize]}
            </h2>
            {celebration.source && (
              <p className="mt-1 text-sm font-bold text-stone-600">{celebration.source}</p>
            )}
            <button
              type="button"
              onClick={() => setCelebration(null)}
              className="mt-5 w-full rounded-2xl bg-crimson-800 py-3 text-sm font-black text-amber-50 shadow-md transition hover:bg-crimson-900"
            >
              Continua a giocare 🎉
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
