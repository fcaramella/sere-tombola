import { useMemo, useState } from 'react';
import { Printer, RefreshCw, FileText, LayoutGrid, Eye } from 'lucide-react';
import {
  generateCartelleSet,
  getTabelloneBlocks,
  type Cartella,
} from '../utils/cartella';

type PrintSize = 'standard' | 'grandi' | 'giganti';

interface PrintViewProps {
  drawn: number[];
}

export function PrintView({ drawn }: PrintViewProps) {
  const [mode, setMode] = useState<'cartelle' | 'tabellone'>('cartelle');
  const [printCount, setPrintCount] = useState<number>(6);
  const [printSize, setPrintSize] = useState<PrintSize>('grandi');
  const [bw, setBw] = useState(false);
  const [includeDrawn, setIncludeDrawn] = useState(true);
  const [largeBoard, setLargeBoard] = useState(false);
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

  const perPage = printSize === 'giganti' ? 2 : printSize === 'grandi' ? 3 : 6;

  const sizeMeta: Record<PrintSize, { label: string; sub: string }> = {
    standard: { label: 'Standard', sub: '6 per foglio' },
    grandi: { label: 'Grandi', sub: '3 per foglio' },
    giganti: { label: 'Giganti', sub: '2 per foglio' },
  };

  const cellTextClass =
    printSize === 'giganti'
      ? 'text-xl sm:text-3xl md:text-4xl print:text-[32px] print:leading-none'
      : printSize === 'grandi'
      ? 'text-base sm:text-2xl print:text-[24px] print:leading-none'
      : 'text-xs sm:text-sm md:text-base print:text-[15px]';

  const cellBoxClass =
    printSize === 'giganti'
      ? 'aspect-[1/1.1] rounded-lg border-2'
      : printSize === 'grandi'
      ? 'aspect-[1/1.05] rounded-md border-[1.5px]'
      : 'aspect-square rounded border';

  const cardPaddingClass =
    printSize === 'giganti'
      ? 'p-3.5 sm:p-5 print:p-4'
      : printSize === 'grandi'
      ? 'p-3 sm:p-4 print:p-3'
      : 'p-2.5 print:p-2';

  return (
    <div className="space-y-4">
      {/* Controls (hidden when printing) */}
      <div className="no-print rounded-3xl border border-amber-200/80 bg-surface p-4 shadow-lg shadow-stone-900/5 sm:p-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-display text-xl font-bold text-crimson-900">
                Stampa A4 — Cartelle e Tabellone
              </h2>
              <p className="text-xs text-ink-muted">
                Scegli <strong>Grandi</strong> o <strong>Giganti</strong> per numeri grandi ad alto contrasto, facili da leggere anche per i nonni.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl border border-stone-200 bg-cream p-1">
                <button
                  type="button"
                  onClick={() => setMode('cartelle')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    mode === 'cartelle'
                      ? 'bg-crimson-800 text-amber-50 shadow-sm'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  Cartelle
                </button>
                <button
                  type="button"
                  onClick={() => setMode('tabellone')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    mode === 'tabellone'
                      ? 'bg-crimson-800 text-amber-50 shadow-sm'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  Tabellone
                </button>
              </div>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-crimson-800 px-4 py-2 text-xs font-extrabold text-amber-50 shadow-md transition hover:bg-crimson-900"
              >
                <Printer className="h-4 w-4" />
                Stampa / PDF
              </button>
            </div>
          </div>

          {/* Second row: Size & options */}
          <div className="flex flex-wrap items-center gap-2.5 border-t border-stone-200/70 pt-3">
            {mode === 'cartelle' ? (
              <>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-ink-muted">
                  <Eye className="h-3.5 w-3.5 text-crimson-800" />
                  Grandezza numeri:
                </div>
                <div className="inline-flex flex-wrap gap-1.5">
                  {(['standard', 'grandi', 'giganti'] as PrintSize[]).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setPrintSize(sz)}
                      className={`rounded-xl border px-3 py-1.5 text-left transition ${
                        printSize === sz
                          ? 'border-crimson-800 bg-crimson-800 text-amber-50 shadow-sm'
                          : 'border-stone-200 bg-cream text-ink hover:border-amber-300'
                      }`}
                    >
                      <span className="text-xs font-extrabold">{sizeMeta[sz].label}</span>
                      <span
                        className={`ml-1.5 text-[10px] font-medium ${
                          printSize === sz ? 'text-amber-100' : 'text-ink-muted'
                        }`}
                      >
                        {sizeMeta[sz].sub}
                      </span>
                    </button>
                  ))}
                </div>

                <select
                  value={printCount}
                  onChange={(e) => handleCountChange(Number(e.target.value))}
                  className="rounded-xl border border-stone-200 bg-cream px-3 py-1.5 text-xs font-bold text-ink"
                >
                  <option value={2}>2 cartelle</option>
                  <option value={3}>3 cartelle</option>
                  <option value={6}>6 cartelle</option>
                  <option value={12}>12 cartelle</option>
                  <option value={18}>18 cartelle</option>
                  <option value={24}>24 cartelle</option>
                </select>

                <button
                  type="button"
                  onClick={handleRegenerate}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-crimson-900 hover:bg-amber-100"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Rigenera
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setLargeBoard((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    largeBoard
                      ? 'border-crimson-800 bg-crimson-800 text-amber-50'
                      : 'border-stone-200 bg-cream text-ink hover:border-amber-300'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  {largeBoard ? 'Formato Grande (2 fogli A4)' : 'Formato Normale (1 foglio A4)'}
                </button>

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-stone-200 bg-cream px-3 py-1.5 text-xs font-bold text-ink">
                  <input
                    type="checkbox"
                    checked={includeDrawn}
                    onChange={(e) => setIncludeDrawn(e.target.checked)}
                    className="rounded border-stone-300 text-crimson-800 focus:ring-crimson-700"
                  />
                  Segna estratti ({drawn.length})
                </label>
              </>
            )}

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-stone-200 bg-cream px-3 py-1.5 text-xs font-bold text-ink">
              <input
                type="checkbox"
                checked={bw}
                onChange={(e) => setBw(e.target.checked)}
                className="rounded border-stone-300 text-crimson-800 focus:ring-crimson-700"
              />
              Bianco e nero
            </label>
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
                {largeBoard
                  ? 'Edizione numeri grandi (2 fogli A4 da affiancare)'
                  : includeDrawn && drawn.length > 0
                  ? `${drawn.length} numeri estratti evidenziati`
                  : 'Versione vuota da spuntare con la penna'}
              </p>
            </div>
            <div
              className={
                largeBoard
                  ? 'grid grid-cols-1 gap-5'
                  : 'grid grid-cols-1 gap-4 sm:grid-cols-2 print:grid-cols-2'
              }
            >
              {blocks.map((block, bIdx) => (
                <div
                  key={bIdx}
                  className={`print-break-avoid rounded-2xl border-2 p-3 ${
                    largeBoard && bIdx === 2 ? 'print-page-break' : ''
                  } ${bw ? 'border-black' : 'border-crimson-800/75'}`}
                >
                  <div className={`grid grid-cols-5 ${largeBoard ? 'gap-2.5' : 'gap-1.5'}`}>
                    {block.flat().map((n) => {
                      const marked = includeDrawn && drawnSet.has(n);
                      return (
                        <div
                          key={n}
                          className={`flex aspect-square items-center justify-center rounded-full border-2 font-black ${
                            largeBoard ? 'text-2xl sm:text-4xl print:text-4xl' : 'text-base sm:text-lg'
                          } ${
                            marked
                              ? bw
                                ? 'border-black bg-black text-white'
                                : 'border-crimson-900 bg-crimson-800 text-white'
                              : bw
                              ? 'border-black text-black'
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
            <div className="mb-2 text-center print:mb-2">
              <h1
                className={`font-display text-xl font-extrabold ${
                  bw ? 'text-black' : 'text-crimson-900'
                }`}
              >
                La Tombola di Serena — Cartelle ({sizeMeta[printSize].label})
              </h1>
            </div>
            <div
              className={`grid grid-cols-1 gap-4 print:grid-cols-1 ${
                printSize === 'standard'
                  ? 'md:grid-cols-2 print:gap-3'
                  : printSize === 'grandi'
                  ? 'print:gap-5'
                  : 'print:gap-8'
              }`}
            >
              {sheetCartelle.map((cartella, idx) => (
                <div
                  key={cartella.id}
                  className={`print-break-avoid rounded-2xl border-2 ${cardPaddingClass} ${
                    (idx + 1) % perPage === 0 && idx < sheetCartelle.length - 1
                      ? 'print-page-break'
                      : ''
                  } ${
                    bw ? 'border-black bg-white' : 'border-crimson-800 bg-cream/60'
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span
                      className={`font-black uppercase tracking-wider ${
                        printSize === 'giganti' ? 'text-base' : 'text-xs'
                      } ${bw ? 'text-black' : 'text-crimson-900'}`}
                    >
                      {cartella.label}
                    </span>
                    <span
                      className={`font-semibold ${
                        printSize === 'giganti' ? 'text-xs text-stone-700' : 'text-[10px] text-stone-500'
                      }`}
                    >
                      Tombola 1–90
                    </span>
                  </div>
                  <div
                    className={`grid grid-cols-9 ${
                      printSize === 'giganti' ? 'gap-1.5' : printSize === 'grandi' ? 'gap-1' : 'gap-0.5 sm:gap-1'
                    }`}
                  >
                    {cartella.grid.map((row, rIdx) =>
                      row.map((cell, cIdx) => (
                        <div
                          key={`${rIdx}-${cIdx}`}
                          className={`flex items-center justify-center font-black ${cellBoxClass} ${cellTextClass} ${
                            cell === null
                              ? bw
                                ? 'border-stone-300 bg-stone-100'
                                : 'border-amber-200/70 bg-amber-50/70'
                              : bw
                              ? 'border-black bg-white text-black'
                              : printSize === 'giganti'
                              ? 'border-crimson-900 bg-white text-black'
                              : 'border-crimson-800/50 bg-white text-stone-950'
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
