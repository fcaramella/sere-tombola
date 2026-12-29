import { useMemo, useState } from 'react';
import {
  Dices,
  RotateCcw,
  Undo2,
  Maximize2,
  Minimize2,
  Trophy,
  Volume2,
  CheckCheck,
  Sparkles,
  Hand,
  LayoutGrid,
  Mic,
} from 'lucide-react';
import { getSmorfiaLabel, getSmorfiaNap } from '../data/smorfia';
import { getTabelloneBlocks, PRIZE_LABELS, type PrizeType } from '../utils/cartella';
import { playChipTap, playNumberAudio } from '../utils/audio';
import type { GameSettings } from '../types';

interface TabelloneViewProps {
  drawn: number[];
  manualMarked: number[];
  onToggleManualMark: (num: number) => void;
  onSyncManualMarks: () => void;
  isSpinning: boolean;
  displayNum: number | null;
  onDraw: () => void;
  onUndo: () => void;
  onReset: () => void;
  settings: GameSettings;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  claimedPrizes: PrizeType[];
  onClaimPrize: (prize: PrizeType) => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

const PRIZE_ORDER: PrizeType[] = ['ambo', 'terno', 'quaterna', 'cinquina', 'tombola'];

export function TabelloneView({
  drawn,
  manualMarked,
  onToggleManualMark,
  onSyncManualMarks,
  isSpinning,
  displayNum,
  onDraw,
  onUndo,
  onReset,
  settings,
  onUpdateSettings,
  claimedPrizes,
  onClaimPrize,
  isFullscreen,
  onToggleFullscreen,
}: TabelloneViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const drawnSet = useMemo(() => new Set(drawn), [drawn]);
  const manualSet = useMemo(() => new Set(manualMarked), [manualMarked]);
  const blocks = useMemo(() => getTabelloneBlocks(), []);
  const lastDrawn = drawn.length > 0 ? drawn[drawn.length - 1] : null;
  const shownNum = isSpinning ? displayNum : lastDrawn;
  const remaining = 90 - drawn.length;
  const recentHistory = useMemo(() => drawn.slice(-8, -1).reverse(), [drawn]);

  const isMarked = (n: number) => (settings.manualMarking ? manualSet.has(n) : drawnSet.has(n));
  const unmarkedDrawnCount = settings.manualMarking
    ? drawn.filter((n) => !manualSet.has(n)).length
    : 0;

  const isNatale = settings.theme === 'natale';
  const chipClass = isNatale ? 'tombola-chip' : 'tombola-chip-classic';
  const accentBtn = isNatale
    ? 'from-crimson-700 via-crimson-800 to-crimson-900 hover:from-red-600 hover:to-crimson-800 shadow-crimson-900/30 border-amber-300/60'
    : 'from-blue-700 via-blue-800 to-blue-900 hover:from-blue-600 hover:to-blue-800 shadow-blue-900/30 border-amber-300/60';

  const handleCellClick = (n: number) => {
    if (settings.manualMarking) {
      if (settings.soundEnabled) playChipTap();
      onToggleManualMark(n);
    } else if (drawnSet.has(n) && settings.voiceEnabled) {
      const label = getSmorfiaLabel(n, settings.kidsMode);
      playNumberAudio(n, {
        voicePack: settings.voicePack,
        voiceURI: settings.voiceURI,
        rate: settings.voiceRate,
        smorfiaLabel: settings.voiceReadSmorfia && label ? label : undefined,
      });
    }
  };

  const renderCell = (n: number, compact = false) => {
    const isDrawn = drawnSet.has(n);
    const marked = isMarked(n);
    const isCurrent = n === lastDrawn && !isSpinning;
    const waitingManual = settings.manualMarking && isDrawn && !marked;

    return (
      <button
        key={n}
        type="button"
        onClick={() => handleCellClick(n)}
        title={
          settings.showSmorfia
            ? `${n} — ${getSmorfiaLabel(n, settings.kidsMode)}`
            : `Numero ${n}`
        }
        className={`relative flex aspect-square min-w-0 select-none items-center justify-center rounded-full font-extrabold transition-all duration-200 ${
          compact
            ? 'text-[11px] sm:text-sm md:text-base lg:text-lg'
            : 'text-sm sm:text-base lg:text-lg xl:text-xl'
        } ${
          marked
            ? `${chipClass} scale-[1.03] text-amber-50 ${
                isCurrent ? 'ring-[3px] ring-amber-400 ring-offset-2 ring-offset-white' : ''
              }`
            : waitingManual
            ? 'animate-pulse border-2 border-amber-400 bg-amber-100 text-crimson-900 hover:scale-105'
            : 'border border-stone-200/80 bg-white/90 text-stone-700 hover:border-amber-300 hover:bg-amber-50'
        } ${settings.manualMarking ? 'cursor-pointer active:scale-95' : ''}`}
      >
        <span className={isCurrent && marked ? 'animate-pop-in' : ''}>{n}</span>
      </button>
    );
  };

  return (
    <div className={`grid gap-4 lg:gap-5 ${isFullscreen ? 'lg:grid-cols-[360px_1fr]' : 'lg:grid-cols-[340px_1fr] xl:grid-cols-[370px_1fr]'}`}>
      {/* LEFT / TOP: Extraction wheel & controls */}
      <aside className="flex flex-col gap-3.5">
        <div className="relative overflow-hidden rounded-3xl border border-amber-200/90 bg-white/90 p-4 shadow-xl shadow-stone-900/5 backdrop-blur sm:p-5">
          {/* Decorative corner ribbon */}
          <div className="mb-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-900">
              <Sparkles className="h-3.5 w-3.5" />
              {drawn.length} / 90 estratti
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onToggleFullscreen}
                className="rounded-xl p-2 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
                title={isFullscreen ? 'Esci da schermo intero' : 'Schermo intero LIM / TV'}
                aria-label={isFullscreen ? 'Esci da schermo intero' : 'Schermo intero'}
              >
                {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={onUndo}
                disabled={drawn.length === 0 || isSpinning}
                className="rounded-xl p-2 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-35"
                title="Annulla ultima estrazione"
                aria-label="Annulla ultima estrazione"
              >
                <Undo2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                disabled={drawn.length === 0 && manualMarked.length === 0}
                className="rounded-xl p-2 text-stone-500 transition hover:bg-red-50 hover:text-crimson-800 disabled:cursor-not-allowed disabled:opacity-35"
                title="Nuova partita"
                aria-label="Nuova partita"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Current drawn number display */}
          <div className="flex flex-col items-center py-2 text-center">
            <div className="relative flex items-center justify-center">
              {/* Outer decorative ring spins during extraction */}
              <div
                className={`absolute h-36 w-36 rounded-full border-[5px] border-dashed sm:h-40 sm:w-40 ${
                  isNatale ? 'border-amber-400/70' : 'border-blue-300'
                } ${isSpinning ? 'animate-wheel-spin' : ''}`}
              />
              <div
                className={`tombola-ball relative flex h-28 w-28 items-center justify-center rounded-full border-4 border-amber-300 sm:h-32 sm:w-32 ${
                  !isSpinning && lastDrawn ? 'animate-pop-in' : ''
                }`}
              >
                <span
                  className={`font-display text-5xl font-extrabold tracking-tight sm:text-6xl ${
                    isNatale ? 'text-crimson-900' : 'text-blue-900'
                  }`}
                >
                  {shownNum ?? '–'}
                </span>
              </div>
            </div>

            {/* Smorfia Napoletana */}
            <div className="mt-4 min-h-[3.2rem]">
              {shownNum && settings.showSmorfia && !isSpinning ? (
                <div className="animate-pop-in">
                  <div className="font-display text-lg font-bold text-stone-900 sm:text-xl">
                    {getSmorfiaLabel(shownNum, settings.kidsMode)}
                  </div>
                  {getSmorfiaNap(shownNum, settings.kidsMode) &&
                    getSmorfiaNap(shownNum, settings.kidsMode) !==
                      getSmorfiaLabel(shownNum, settings.kidsMode) && (
                      <div className="text-xs italic text-stone-500">
                        {getSmorfiaNap(shownNum, settings.kidsMode)}
                      </div>
                    )}
                </div>
              ) : !shownNum ? (
                <div className="text-sm font-semibold text-stone-500">
                  Premi il pulsante per estrarre il primo numero!
                </div>
              ) : (
                <div className="text-sm font-bold text-amber-700">Estrazione in corso...</div>
              )}
            </div>

            {/* Repeat voice button */}
            {lastDrawn && !isSpinning && (
              <button
                type="button"
                onClick={() => {
                  const label = getSmorfiaLabel(lastDrawn, settings.kidsMode);
                  playNumberAudio(lastDrawn, {
                    voicePack: settings.voicePack,
                    voiceURI: settings.voiceURI,
                    rate: settings.voiceRate,
                    smorfiaLabel: settings.showSmorfia && label ? label : undefined,
                  });
                }}
                className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-bold text-stone-600 transition hover:border-amber-300 hover:bg-amber-50 hover:text-crimson-900"
              >
                <Volume2 className="h-3.5 w-3.5" />
                Ripeti ad alta voce
              </button>
            )}

            {/* Main Draw Button */}
            <button
              type="button"
              onClick={onDraw}
              disabled={remaining === 0 || isSpinning}
              className={`mt-1 flex w-full items-center justify-center gap-2.5 rounded-2xl border-2 bg-gradient-to-b px-6 py-4 text-lg font-black tracking-wide text-amber-50 shadow-lg transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${accentBtn}`}
            >
              <Dices className={`h-6 w-6 ${isSpinning ? 'animate-spin' : ''}`} />
              {remaining === 0 ? 'Tutti estratti!' : isSpinning ? 'Estraggo...' : 'Estrai numero'}
            </button>

            <div className="mt-2.5 hidden text-[11px] font-semibold text-stone-400 lg:block">
              Suggerimento: premi <kbd className="rounded border border-stone-300 bg-stone-100 px-1.5 py-0.5 text-[10px] font-bold text-stone-600">Spazio</kbd> per estrarre
            </div>
            <div className="mt-1.5 text-xs font-semibold text-stone-500">
              {remaining > 0 ? `Rimangono ${remaining} numeri nel panariello` : 'Partita completata 🎉'}
            </div>
          </div>

          {/* Manual mode helper */}
          {settings.manualMarking && (
            <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-3 text-center">
              <div className="text-xs font-bold text-amber-900">
                Modalità pallini manuali attiva
                {unmarkedDrawnCount > 0 ? ` · ${unmarkedDrawnCount} da segnare` : ''}
              </div>
              {unmarkedDrawnCount > 0 && (
                <button
                  type="button"
                  onClick={onSyncManualMarks}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-amber-600"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Segna tutti gli estratti
                </button>
              )}
            </div>
          )}
        </div>

        {/* Last drawn strip */}
        <div className="rounded-3xl border border-amber-200/80 bg-white/85 p-3.5 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-stone-500">
              Ultimi estratti
            </span>
            {drawn.length > 0 && (
              <span className="text-[11px] font-bold text-stone-400">dal più recente</span>
            )}
          </div>
          {recentHistory.length === 0 ? (
            <p className="text-xs text-stone-400">
              {lastDrawn ? 'Solo 1 numero estratto finora.' : 'Nessun numero ancora estratto.'}
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {recentHistory.map((n) => (
                <span
                  key={n}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-amber-300 bg-amber-50 text-sm font-extrabold text-crimson-900 shadow-sm"
                >
                  {n}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Prizes tracker */}
        <div className="rounded-3xl border border-amber-200/80 bg-white/85 p-3.5 shadow-sm">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-stone-500">
            <Trophy className="h-3.5 w-3.5 text-amber-600" />
            Premi e festeggiamenti
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRIZE_ORDER.map((prize) => {
              const claimed = claimedPrizes.includes(prize);
              return (
                <button
                  key={prize}
                  type="button"
                  onClick={() => onClaimPrize(prize)}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-extrabold transition active:scale-95 ${
                    claimed
                      ? 'border-pine-600 bg-pine-700 text-amber-50 shadow-sm'
                      : 'border-amber-200 bg-amber-50/70 text-stone-700 hover:border-amber-400 hover:bg-amber-100'
                  }`}
                >
                  {claimed ? '✓ ' : ''}
                  {PRIZE_LABELS[prize]}
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* RIGHT / MAIN: Full 1–90 Tabellone */}
      <section className="rounded-3xl border border-amber-200/90 bg-white/90 p-3 shadow-xl shadow-stone-900/5 backdrop-blur sm:p-4 md:p-5">
        <div className="mb-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-lg font-bold text-crimson-900 sm:text-xl">
              Tabellone 1 – 90
            </h2>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-stone-500">
              <span className={`inline-block h-3 w-3 rounded-full ${chipClass}`} />
              Estratto
            </span>
          </div>

          {/* 1-tap quick controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  boardLayout: settings.boardLayout === 'cartelloni' ? 'grid' : 'cartelloni',
                })
              }
              className="inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-[11px] font-extrabold text-stone-700 transition hover:border-amber-300 hover:bg-amber-50"
              title="Cambia vista tabellone"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              {settings.boardLayout === 'cartelloni' ? '6 Cartelloni' : 'Griglia 9×10'}
            </button>

            <button
              type="button"
              onClick={() => onUpdateSettings({ manualMarking: !settings.manualMarking })}
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-extrabold transition ${
                settings.manualMarking
                  ? 'border-amber-400 bg-amber-100 text-amber-950'
                  : 'border-stone-200 bg-stone-50 text-stone-600 hover:bg-amber-50'
              }`}
              title="Segna i pallini manualmente"
            >
              <Hand className="h-3.5 w-3.5" />
              Pallini
            </button>

            <button
              type="button"
              onClick={() => onUpdateSettings({ showSmorfia: !settings.showSmorfia })}
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-extrabold transition ${
                settings.showSmorfia
                  ? 'border-amber-400 bg-amber-100 text-amber-950'
                  : 'border-stone-200 bg-stone-50 text-stone-600 hover:bg-amber-50'
              }`}
              title="Mostra o nascondi Smorfia"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Smorfia
            </button>

            <button
              type="button"
              onClick={() => onUpdateSettings({ voiceEnabled: !settings.voiceEnabled })}
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-extrabold transition ${
                settings.voiceEnabled
                  ? 'border-pine-600 bg-pine-700 text-white'
                  : 'border-stone-200 bg-stone-50 text-stone-600 hover:bg-amber-50'
              }`}
              title="Attiva o disattiva voce italiana"
            >
              <Mic className="h-3.5 w-3.5" />
              Voce
            </button>
          </div>
        </div>

        {settings.boardLayout === 'cartelloni' ? (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3.5">
            {blocks.map((block, bIdx) => (
              <div
                key={bIdx}
                className={`rounded-2xl border p-1.5 sm:p-2.5 ${
                  isNatale
                    ? 'border-amber-200/90 bg-gradient-to-br from-cream to-amber-50/40'
                    : 'border-slate-200 bg-slate-50/60'
                }`}
              >
                <div className="grid grid-cols-5 gap-1 sm:gap-2">
                  {block.flat().map((n) => renderCell(n))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-10 gap-0.5 sm:gap-1.5 md:gap-2">
            {Array.from({ length: 90 }, (_, i) => renderCell(i + 1, true))}
          </div>
        )}
      </section>

      {/* Reset confirmation modal */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-sm"
          onClick={() => setConfirmReset(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border border-amber-200 bg-cream p-5 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-crimson-800">
              <RotateCcw className="h-6 w-6" />
            </div>
            <h3 className="font-display text-xl font-bold text-stone-900">Iniziare una nuova partita?</h3>
            <p className="mt-1.5 text-sm text-stone-600">
              Tutti i {drawn.length} numeri estratti e i premi segnati sul tabellone verranno azzerati.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-bold text-stone-700 hover:bg-stone-50"
              >
                Annulla
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onReset();
                }}
                className="rounded-xl bg-crimson-800 px-4 py-2.5 text-sm font-bold text-white shadow hover:bg-crimson-900"
              >
                Azzera e riparti
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
