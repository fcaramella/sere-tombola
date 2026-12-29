import { useMemo, useState } from 'react';
import { Printer, RefreshCw, FileText, LayoutGrid } from 'lucide-react';
import {
  generateCartelleSet,
  getTabelloneBlocks,
  type Cartella,
} from '../utils/cartella';

interface PrintViewProps {
  drawn: number[];
}

export function PrintView({ drawn }: PrintViewProps) {
  const [mode, setMode] = useState<'cartelle' | 'tabellone'>('cartelle');
  const [printCount, setPrintCount] = useState<number>(6);
  const [bw, setBw] = useState(false);
  const [includeDrawn, setIncludeDrawn] = useState(true);
  const [sheetCartelle, setSheetCartelle] = useState<Cartella[]>(() =>
    generateCartelleSet(6, 1)
  );

  const drawnSet = useMemo(() => new Set(drawn), [drawn]);
  const blocks = useMemo(() => getTabelloneBlocks(), []);

  const handleCountChange = (count: number) => {
    setPrintCount(count);
    setSheetCartelle(generateCartelleSet(count, 1));
  };

  const handleRegenerate = () => {
    setSheetCartelle(generateCartelleSet(printCount, 1));
  };

  return (
    <div className="space-y-4">
      {/* Controls (hidden when printing) */}
      <div className="no-print rounded-3xl border border-amber-200/90 bg-white/90 p-4 shadow-lg shadow-stone-900/5 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-crimson-900">
              Stampa A4 — Cartelle e Tabellone
            </h2>
            <p className="text-xs text-stone-500">
              Pronto da stampare per la scuola o la cena di Natale, sia a colori che in bianco e nero.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-stone-200 bg-stone-50 p-1">
              <button
                type="button"
                onClick={() => setMode('cartelle')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                  mode === 'cartelle'
                    ? 'bg-crimson-800 text-white shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                Cartelle
              </button>
              <button
                type="button"
                onClick={() => setMode('tabellone')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                  mode === 'tabellone'
                    ? 'bg-crimson-800 text-white shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Tabellone verifica
              </button>
            </div>

            {mode === 'cartelle' && (
              <>
                <select
                  value={printCount}
                  onChange={(e) => handleCountChange(Number(e.target.value))}
                  className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-extrabold text-stone-700"
                >
                  <option value={3}>3 cartelle</option>
                  <option value={6}>6 cartelle (1 foglio)</option>
                  <option value={12}>12 cartelle (2 fogli)</option>
                  <option value={18}>18 cartelle (3 fogli)</option>
                  <option value={24}>24 cartelle (4 fogli)</option>
                </select>
                <button
                  type="button"
                  onClick={handleRegenerate}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-extrabold text-crimson-900 hover:bg-amber-100"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Rigenera
                </button>
              </>
            )}

            {mode === 'tabellone' && (
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-bold text-stone-700">
                <input
                  type="checkbox"
                  checked={includeDrawn}
                  onChange={(e) => setIncludeDrawn(e.target.checked)}
                  className="rounded border-stone-300 text-crimson-800 focus:ring-crimson-700"
                />
                Segna estratti ({drawn.length})
              </label>
            )}

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-bold text-stone-700">
              <input
                type="checkbox"
                checked={bw}
                onChange={(e) => setBw(e.target.checked)}
                className="rounded border-stone-300 text-crimson-800 focus:ring-crimson-700"
              />
              Bianco e nero
            </label>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-crimson-800 px-4 py-2 text-xs font-black text-amber-50 shadow-md transition hover:bg-crimson-900"
            >
              <Printer className="h-4 w-4" />
              Stampa / Salva PDF
            </button>
          </div>
        </div>
      </div>

      {/* Printable Preview Sheet */}
      <div className="rounded-3xl border border-stone-200 bg-white p-4 shadow-sm print:rounded-none print:border-0 print:p-0 print:shadow-none sm:p-6">
        {mode === 'tabellone' ? (
          <div>
            <div className="mb-4 text-center">
              <h1 className="font-display text-2xl font-extrabold text-stone-900">
                La Tombola di Serena — Tabellone di verifica
              </h1>
              <p className="text-xs text-stone-500">
                {includeDrawn && drawn.length > 0
                  ? `${drawn.length} numeri estratti evidenziati`
                  : 'Versione vuota da spuntare con la penna'}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {blocks.map((block, bIdx) => (
                <div
                  key={bIdx}
                  className={`rounded-xl border-2 p-2.5 ${
                    bw ? 'border-black' : 'border-crimson-800/70'
                  }`}
                >
                  <div className="grid grid-cols-5 gap-1.5">
                    {block.flat().map((n) => {
                      const marked = includeDrawn && drawnSet.has(n);
                      return (
                        <div
                          key={n}
                          className={`flex aspect-square items-center justify-center rounded-full border text-base font-black ${
                            marked
                              ? bw
                                ? 'border-black bg-black text-white'
                                : 'border-crimson-900 bg-crimson-800 text-white'
                              : bw
                              ? 'border-stone-500 text-black'
                              : 'border-amber-300 bg-cream text-stone-900'
                          }`}
                        >
                          {n}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="mb-2 text-center print:mb-3">
              <h1
                className={`font-display text-xl font-extrabold ${
                  bw ? 'text-black' : 'text-crimson-900'
                }`}
              >
                La Tombola di Serena — Cartelle
              </h1>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 print:grid-cols-1 print:gap-3">
              {sheetCartelle.map((cartella, idx) => (
                <div
                  key={cartella.id}
                  className={`print-break-avoid rounded-xl border-2 p-2.5 ${
                    (idx + 1) % 6 === 0 && idx < sheetCartelle.length - 1 ? 'print-page-break' : ''
                  } ${
                    bw ? 'border-black bg-white' : 'border-crimson-800 bg-cream/60'
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-between">
                    <span
                      className={`text-xs font-black uppercase tracking-wider ${
                        bw ? 'text-black' : 'text-crimson-900'
                      }`}
                    >
                      {cartella.label}
                    </span>
                    <span className="text-[10px] font-semibold text-stone-500">
                      Tombola 1–90
                    </span>
                  </div>
                  <div className="grid grid-cols-9 gap-0.5 sm:gap-1">
                    {cartella.grid.map((row, rIdx) =>
                      row.map((cell, cIdx) => (
                        <div
                          key={`${rIdx}-${cIdx}`}
                          className={`flex aspect-square items-center justify-center rounded border text-xs font-black sm:text-sm md:text-base ${
                            cell === null
                              ? bw
                                ? 'border-stone-300 bg-stone-100'
                                : 'border-amber-200/70 bg-amber-50/70'
                              : bw
                              ? 'border-black bg-white text-black'
                              : 'border-crimson-800/40 bg-white text-stone-900'
                          }`}
                        >
                          {cell ?? ''}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
