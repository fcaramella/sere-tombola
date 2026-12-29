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

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="t-surface flex flex-col gap-3 rounded-3xl border p-4 shadow-lg shadow-slate-900/5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="t-primary-text font-display text-xl font-bold">Le tue Cartelle</h2>
          <p className="t-muted text-xs">
            Tocca un numero per mettere o togliere il segnaposto. Da 1 a 6 cartelle salvate automaticamente.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Count stepper */}
          <div className="t-soft inline-flex items-center rounded-xl border p-1">
            <button
              type="button"
              onClick={() => onSetCount(Math.max(1, cartelle.length - 1))}
              disabled={cartelle.length <= 1}
              className="t-ink rounded-lg p-1.5 hover:bg-white disabled:opacity-35"
              aria-label="Rimuovi cartella"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="t-ink min-w-[4.5rem] text-center text-xs font-extrabold">
              {cartelle.length} {cartelle.length === 1 ? 'cartella' : 'cartelle'}
            </span>
            <button
              type="button"
              onClick={() => onSetCount(Math.min(6, cartelle.length + 1))}
              disabled={cartelle.length >= 6}
              className="t-ink rounded-lg p-1.5 hover:bg-white disabled:opacity-35"
              aria-label="Aggiungi cartella"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={onAutoMarkFromDrawn}
            disabled={drawn.length === 0}
            className="t-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold shadow-sm transition disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            Segna estratti
          </button>

          <button
            type="button"
            onClick={() => setHighlightMissing((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold transition ${
              highlightMissing
                ? 't-accent-soft'
                : 't-soft t-ink hover:brightness-95'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Verifica
          </button>

          <button
            type="button"
            onClick={onClearMarks}
            className="t-soft t-ink inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold transition hover:brightness-95"
          >
            <Eraser className="h-3.5 w-3.5" />
            Pulisci
          </button>

          <button
            type="button"
            onClick={onRegenerate}
            className="t-primary-soft inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold transition hover:brightness-95"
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
              className={`t-surface rounded-3xl border-2 p-3 shadow-lg shadow-slate-900/5 sm:p-4 ${
                prize === 'tombola' ? 'ring-2 ring-[var(--accent)]' : ''
              }`}
            >
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="t-primary rounded-full px-3 py-0.5 text-xs font-black uppercase tracking-wider">
                    {cartella.label}
                  </span>
                  <span className="t-muted text-xs font-bold">
                    {markedSet.size}/15 segnati
                  </span>
                </div>

                {prize && (
                  <button
                    type="button"
                    onClick={() => onCelebratePrize(prize, cartella.label)}
                    className="t-accent-soft inline-flex animate-pop-in items-center gap-1 rounded-full border px-3 py-1 text-xs font-black shadow-sm transition hover:brightness-95"
                  >
                    <Trophy className="h-3.5 w-3.5" />
                    {PRIZE_LABELS[prize]}!
                  </button>
                )}
              </div>

              <div className="w-full">
                <div className="t-soft grid w-full grid-cols-9 gap-0.5 rounded-2xl border p-1 sm:gap-1.5 sm:p-2">
                  {cartella.grid.map((row, rIdx) =>
                    row.map((cell, cIdx) => {
                      if (cell === null) {
                        return (
                          <div
                            key={`${rIdx}-${cIdx}`}
                            className="t-border aspect-square rounded-md border border-dashed opacity-70 sm:rounded-lg"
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
                              ? 't-border bg-white shadow-inner'
                              : isExtractedUnmarked
                              ? 'animate-pulse border-2 border-[var(--secondary)] bg-emerald-100 text-emerald-950'
                              : 't-border t-ink bg-white hover:bg-[var(--primary-soft)]'
                          }`}
                        >
                          {isMarked ? (
                            <span className="tombola-chip flex h-[86%] w-[86%] animate-pop-in items-center justify-center rounded-full text-[11px] font-black text-white sm:text-sm md:text-base">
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
