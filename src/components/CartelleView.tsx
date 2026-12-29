import { useMemo, useState } from 'react';
import { RefreshCw, Eraser, CheckCheck, Sparkles, Trophy, Plus, Minus } from 'lucide-react';
import {
  evaluateCartellaPrize,
  PRIZE_LABELS,
  type Cartella,
  type PrizeType,
} from '../utils/cartella';
import { playChipTap } from '../utils/audio';
import type { GameSettings } from '../types';

interface CartelleViewProps {
  cartelle: Cartella[];
  cartellaMarks: Record<string, number[]>;
  drawn: number[];
  onToggleCell: (cartellaId: string, num: number) => void;
  onSetCount: (count: number) => void;
  onRegenerate: () => void;
  onClearMarks: () => void;
  onAutoMarkFromDrawn: () => void;
  settings: GameSettings;
  onCelebratePrize: (prize: PrizeType, label: string) => void;
}

export function CartelleView({
  cartelle,
  cartellaMarks,
  drawn,
  onToggleCell,
  onSetCount,
  onRegenerate,
  onClearMarks,
  onAutoMarkFromDrawn,
  settings,
  onCelebratePrize,
}: CartelleViewProps) {
  const [highlightMissing, setHighlightMissing] = useState(false);
  const drawnSet = useMemo(() => new Set(drawn), [drawn]);
  const isNatale = settings.theme === 'natale';
  const chipClass = isNatale ? 'tombola-chip' : 'tombola-chip-classic';

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-3xl border border-amber-200/90 bg-white/90 p-4 shadow-lg shadow-stone-900/5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-crimson-900">Le tue Cartelle</h2>
          <p className="text-xs text-stone-500">
            Tocca un numero per mettere o togliere il segnaposto. Da 1 a 6 cartelle salvate automaticamente.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Count stepper */}
          <div className="inline-flex items-center rounded-xl border border-stone-200 bg-stone-50 p-1">
            <button
              type="button"
              onClick={() => onSetCount(Math.max(1, cartelle.length - 1))}
              disabled={cartelle.length <= 1}
              className="rounded-lg p-1.5 text-stone-700 hover:bg-white disabled:opacity-35"
              aria-label="Rimuovi cartella"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="min-w-[4.5rem] text-center text-xs font-extrabold text-stone-800">
              {cartelle.length} {cartelle.length === 1 ? 'cartella' : 'cartelle'}
            </span>
            <button
              type="button"
              onClick={() => onSetCount(Math.min(6, cartelle.length + 1))}
              disabled={cartelle.length >= 6}
              className="rounded-lg p-1.5 text-stone-700 hover:bg-white disabled:opacity-35"
              aria-label="Aggiungi cartella"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onAutoMarkFromDrawn}
            disabled={drawn.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-pine-600/30 bg-pine-700 px-3 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-pine-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Segna estratti
          </button>

          <button
            type="button"
            onClick={() => setHighlightMissing((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
              highlightMissing
                ? 'border-amber-400 bg-amber-100 text-amber-950'
                : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Verifica
          </button>

          <button
            type="button"
            onClick={onClearMarks}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-extrabold text-stone-700 transition hover:bg-stone-50"
          >
            <Eraser className="h-3.5 w-3.5" />
            Pulisci
          </button>

          <button
            type="button"
            onClick={onRegenerate}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-extrabold text-crimson-900 transition hover:bg-amber-100"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Nuove cartelle
          </button>
        </div>
      </div>

      {/* Cartelle Grid */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {cartelle.map((cartella) => {
          const markedSet = new Set(cartellaMarks[cartella.id] ?? []);
          const prize = evaluateCartellaPrize(cartella, markedSet);

          return (
            <div
              key={cartella.id}
              className={`rounded-3xl border-2 bg-white/95 p-3 shadow-lg shadow-stone-900/5 sm:p-4 ${
                prize === 'tombola'
                  ? 'border-amber-400 ring-2 ring-amber-300/60'
                  : isNatale
                  ? 'border-crimson-800/25'
                  : 'border-blue-800/25'
              }`}
            >
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-0.5 text-xs font-black uppercase tracking-wider text-amber-50 ${
                      isNatale ? 'bg-crimson-800' : 'bg-blue-800'
                    }`}
                  >
                    {cartella.label}
                  </span>
                  <span className="text-xs font-bold text-stone-400">
                    {markedSet.size}/15 segnati
                  </span>
                </div>

                {prize && (
                  <button
                    type="button"
                    onClick={() => onCelebratePrize(prize, cartella.label)}
                    className="inline-flex animate-pop-in items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-xs font-black text-crimson-950 shadow-sm transition hover:bg-amber-300"
                  >
                    <Trophy className="h-3.5 w-3.5" />
                    {PRIZE_LABELS[prize]}!
                  </button>
                )}
              </div>

              <div className="w-full">
                <div className="grid w-full grid-cols-9 gap-0.5 rounded-2xl border border-amber-200 bg-cream p-1 sm:gap-1.5 sm:p-2">
                  {cartella.grid.map((row, rIdx) =>
                    row.map((cell, cIdx) => {
                      if (cell === null) {
                        return (
                          <div
                            key={`${rIdx}-${cIdx}`}
                            className={`aspect-square rounded-md border border-dashed sm:rounded-lg ${
                              isNatale
                                ? 'border-amber-200/70 bg-amber-50/40'
                                : 'border-slate-200 bg-slate-100/50'
                            }`}
                          />
                        );
                      }

                      const isMarked = markedSet.has(cell);
                      const isExtractedUnmarked =
                        highlightMissing && drawnSet.has(cell) && !isMarked;

                      return (
                        <button
                          key={`${rIdx}-${cIdx}`}
                          type="button"
                          onClick={() => {
                            if (settings.soundEnabled) playChipTap();
                            onToggleCell(cartella.id, cell);
                          }}
                          className={`relative flex aspect-square min-w-0 items-center justify-center rounded-md border text-xs font-black transition active:scale-90 sm:rounded-xl sm:text-base md:text-lg ${
                            isMarked
                              ? 'border-amber-400 bg-white text-amber-50 shadow-inner'
                              : isExtractedUnmarked
                              ? 'animate-pulse border-2 border-pine-600 bg-emerald-100 text-pine-900'
                              : 'border-stone-200 bg-white text-stone-800 hover:border-amber-300 hover:bg-amber-50'
                          }`}
                        >
                          {isMarked ? (
                            <span
                              className={`flex h-[86%] w-[86%] items-center justify-center rounded-full ${chipClass} animate-pop-in text-[11px] font-black text-amber-50 sm:text-sm md:text-base`}
                            >
                              {cell}
                            </span>
                          ) : (
                            cell
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
