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
            ? `tombola-chip scale-[1.03] text-white ${
                isCurrent ? 'ring-[3px] ring-[var(--accent)] ring-offset-2 ring-offset-white' : ''
              }`
            : waitingManual
            ? 't-accent-soft animate-pulse border-2 hover:scale-105'
            : 't-border t-ink border bg-white hover:bg-[var(--primary-soft)]'
        } ${settings.manualMarking ? 'cursor-pointer active:scale-95' : ''}`}
      >
        <span className={isCurrent && marked ? 'animate-pop-in' : ''}>{n}</span>
      </button>
    );
  };

  return (
    <div
      className={`grid gap-4 lg:gap-5 ${
        isFullscreen ? 'lg:grid-cols-[360px_1fr]' : 'lg:grid-cols-[340px_1fr] xl:grid-cols-[370px_1fr]'
      }`}
    >
      {/* LEFT / TOP: Extraction wheel & controls */}
      <aside className="flex flex-col gap-3.5">
        <div className="t-surface relative overflow-hidden rounded-3xl border p-4 shadow-xl shadow-slate-900/5 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="t-primary-soft inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold">
              <Sparkles className="h-3.5 w-3.5" />
              {drawn.length} / 90 estratti
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onToggleFullscreen}
                className="t-muted rounded-xl p-2 transition hover:bg-black/5 hover:text-[var(--ink)]"
                title={isFullscreen ? 'Esci da schermo intero' : 'Schermo intero LIM / TV'}
                aria-label={isFullscreen ? 'Esci da schermo intero' : 'Schermo intero'}
              >
                {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={onUndo}
                disabled={drawn.length === 0 || isSpinning}
                className="t-muted rounded-xl p-2 transition hover:bg-black/5 hover:text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-35"
                title="Annulla ultima estrazione"
                aria-label="Annulla ultima estrazione"
              >
                <Undo2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                disabled={drawn.length === 0 && manualMarked.length === 0}
                className="t-muted rounded-xl p-2 transition hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-35"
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
              <div
                className={`h-36 w-36 rounded-full border-[5px] border-dashed border-[var(--accent)]/60 sm:h-40 sm:w-40 ${
                  isSpinning ? 'animate-wheel-spin' : ''
                }`}
              />
              <div
                className={`tombola-ball absolute flex h-28 w-28 items-center justify-center rounded-full border-4 border-[var(--accent)]/80 sm:h-32 sm:w-32 ${
                  !isSpinning && lastDrawn ? 'animate-pop-in' : ''
                }`}
              >
                <span className="t-primary-text font-display text-5xl font-extrabold tracking-tight sm:text-6xl">
                  {shownNum ?? '–'}
                </span>
              </div>
            </div>

            {/* Smorfia Napoletana */}
            <div className="mt-4 min-h-[3.2rem]">
              {shownNum && settings.showSmorfia && !isSpinning ? (
                <div className="animate-pop-in">
                  <div className="t-ink font-display text-lg font-bold sm:text-xl">
                    {getSmorfiaLabel(shownNum, settings.kidsMode)}
                  </div>
                  {getSmorfiaNap(shownNum, settings.kidsMode) &&
                    getSmorfiaNap(shownNum, settings.kidsMode) !==
                      getSmorfiaLabel(shownNum, settings.kidsMode) && (
                      <div className="t-muted text-xs italic">
                        {getSmorfiaNap(shownNum, settings.kidsMode)}
                      </div>
                    )}
                </div>
              ) : !shownNum ? (
                <div className="t-muted text-sm font-semibold">
                  Premi il pulsante per estrarre il primo numero!
                </div>
              ) : (
                <div className="t-primary-text text-sm font-bold">Estrazione in corso...</div>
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
                className="t-soft t-muted mb-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition hover:brightness-95"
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
              className="t-primary mt-1 flex w-full items-center justify-center gap-2.5 rounded-2xl border-2 border-[var(--accent)]/60 px-6 py-4 text-lg font-black tracking-wide shadow-lg transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Dices className={`h-6 w-6 ${isSpinning ? 'animate-spin' : ''}`} />
              {remaining === 0 ? 'Tutti estratti!' : isSpinning ? 'Estraggo...' : 'Estrai numero'}
            </button>

            <div className="t-muted mt-2.5 hidden text-[11px] font-semibold lg:block">
              Suggerimento: premi{' '}
              <kbd className="t-soft t-ink rounded border px-1.5 py-0.5 text-[10px] font-bold">
                Spazio
              </kbd>{' '}
              per estrarre
            </div>
            <div className="t-muted mt-1.5 text-xs font-semibold">
              {remaining > 0 ? `Rimangono ${remaining} numeri nel panariello` : 'Partita completata 🎉'}
            </div>
          </div>

          {/* Manual mode helper */}
          {settings.manualMarking && (
            <div className="t-accent-soft mt-3 rounded-2xl border p-3 text-center">
              <div className="text-xs font-bold">
                Modalità pallini manuali attiva
                {unmarkedDrawnCount > 0 ? ` · ${unmarkedDrawnCount} da segnare` : ''}
              </div>
              {unmarkedDrawnCount > 0 && (
                <button
                  type="button"
                  onClick={onSyncManualMarks}
                  className="t-primary mt-2 inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold shadow-sm transition"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Segna tutti gli estratti
                </button>
              )}
            </div>
          )}
        </div>

        {/* Last drawn strip */}
        <div className="t-surface rounded-3xl border p-3.5 shadow-sm">
          <div className="mb-2 flex items-center justify-between">
            <span className="t-muted text-xs font-extrabold uppercase tracking-wider">
              Ultimi estratti
            </span>
            {drawn.length > 0 && (
              <span className="t-muted text-[11px] font-bold opacity-75">dal più recente</span>
            )}
          </div>
          {recentHistory.length === 0 ? (
            <p className="t-muted text-xs opacity-75">
              {lastDrawn ? 'Solo 1 numero estratto finora.' : 'Nessun numero ancora estratto.'}
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {recentHistory.map((n) => (
                <span
                  key={n}
                  className="t-primary-soft flex h-9 w-9 items-center justify-center rounded-full border text-sm font-extrabold shadow-sm"
                >
                  {n}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Prizes tracker */}
        <div className="t-surface rounded-3xl border p-3.5 shadow-sm">
          <div className="t-muted mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider">
            <Trophy className="h-3.5 w-3.5 text-[var(--accent)]" />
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
                      ? 't-secondary border-transparent shadow-sm'
                      : 't-soft t-ink hover:brightness-95'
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
      <section className="t-surface rounded-3xl border p-3 shadow-xl shadow-slate-900/5 sm:p-4 md:p-5">
        <div className="mb-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="t-primary-text font-display text-lg font-bold sm:text-xl">
              Tabellone 1 – 90
            </h2>
            <span className="t-muted inline-flex items-center gap-1 text-[11px] font-semibold">
              <span className="tombola-chip inline-block h-3 w-3 rounded-full" />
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
              className="t-soft t-ink inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-extrabold transition hover:brightness-95"
              title="Cambia vista tabellone"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              {settings.boardLayout === 'cartelloni' ? '6 Cartelloni' : 'Griglia 9×10'}
            </button>

            <button
              type="button"
              onClick={() => onUpdateSettings({ manualMarking: !settings.manualMarking })}
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-extrabold transition ${
                settings.manualMarking ? 't-accent-soft' : 't-soft t-muted hover:brightness-95'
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
                settings.showSmorfia ? 't-primary-soft' : 't-soft t-muted hover:brightness-95'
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
                  ? 't-secondary border-transparent'
                  : 't-soft t-muted hover:brightness-95'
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
                className="t-soft rounded-2xl border p-1.5 sm:p-2.5"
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
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => setConfirmReset(false)}
        >
          <div
            className="t-soft w-full max-w-sm rounded-3xl border p-5 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="t-primary-soft mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full">
              <RotateCcw className="h-6 w-6" />
            </div>
            <h3 className="t-ink font-display text-xl font-bold">Iniziare una nuova partita?</h3>
            <p className="t-muted mt-1.5 text-sm">
              Tutti i {drawn.length} numeri estratti e i premi segnati sul tabellone verranno azzerati.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="t-surface t-ink rounded-xl border px-4 py-2.5 text-sm font-bold hover:brightness-95"
              >
                Annulla
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onReset();
                }}
                className="t-primary rounded-xl px-4 py-2.5 text-sm font-bold shadow"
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
