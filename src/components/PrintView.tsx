import { useMemo, useState } from 'react';
import { Printer, RefreshCw, FileText, LayoutGrid, Scissors } from 'lucide-react';
import {
  generateCartelleSet,
  getTabelloneBlocks,
  type Cartella,
} from '../utils/cartella';

type PrintSize = 'standard' | 'grandi' | 'giganti';

interface PrintViewProps {
  drawn: number[];
}

function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(items.slice(i, i + size));
  }
  return out;
}

export function PrintView({ drawn }: PrintViewProps) {
  const [mode, setMode] = useState<'cartelle' | 'tabellone'>('cartelle');
  const [printCount, setPrintCount] = useState<number>(6);
  const [printSize, setPrintSize] = useState<PrintSize>('standard');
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
  const isLandscape =
    mode === 'cartelle' ? printSize === 'standard' || printSize === 'giganti' : false;
  const pages = useMemo(() => chunk(sheetCartelle, perPage), [sheetCartelle, perPage]);
  const totalPages = mode === 'cartelle' ? pages.length : largeBoard ? 2 : 1;

  const sizeMeta: Record<PrintSize, { label: string; sub: string; orient: string }> = {
    standard: { label: 'Standard', sub: '6 per foglio (2×3)', orient: 'A4 Orizzontale' },
    grandi: { label: 'Grandi', sub: '3 per foglio (1×3)', orient: 'A4 Verticale' },
    giganti: { label: 'Giganti', sub: '2 per foglio (1×2)', orient: 'A4 Orizzontale' },
  };

  // Dynamic @page rule so browser print dialog automatically picks the right A4 orientation
  const pageStyleCss = isLandscape
    ? `@page { size: A4 landscape; margin: 8mm; }`
    : `@page { size: A4 portrait; margin: 8mm; }`;

  return (
    <div className="space-y-4">
      <style>{pageStyleCss}</style>

      {/* Guided Print Controls (hidden when printing) */}
      <div className="no-print t-surface rounded-3xl border p-4 shadow-lg shadow-slate-900/5 sm:p-5">
        <div className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="t-primary-text font-display text-xl font-bold">
                Stampa guidata A4
              </h2>
              <p className="t-muted text-xs">
                Impaginazione reale su foglio A4, senza titolo stampato e con <strong>linee tratteggiate di taglio</strong>.
              </p>
            </div>
            <label className="t-soft t-ink inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-bold">
              <input
                type="checkbox"
                checked={bw}
                onChange={(e) => setBw(e.target.checked)}
                className="rounded border-slate-300"
              />
              Bianco e nero
            </label>
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[auto_1fr_auto] lg:items-stretch">
            {/* Step 1 */}
            <div className="t-soft rounded-2xl border p-3">
              <div className="t-muted mb-2 text-[10px] font-extrabold uppercase tracking-wider">
                1 · Cosa stampare
              </div>
              <div className="inline-flex w-full rounded-xl border border-black/5 bg-white p-1 lg:w-auto">
                <button
                  type="button"
                  onClick={() => setMode('cartelle')}
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
                    mode === 'cartelle' ? 't-primary shadow-sm' : 't-muted hover:text-[var(--ink)]'
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  Cartelle
                </button>
                <button
                  type="button"
                  onClick={() => setMode('tabellone')}
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
                    mode === 'tabellone' ? 't-primary shadow-sm' : 't-muted hover:text-[var(--ink)]'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  Tabellone
                </button>
              </div>
            </div>

            {/* Step 2 */}
            <div className="t-soft rounded-2xl border p-3">
              <div className="t-muted mb-2 text-[10px] font-extrabold uppercase tracking-wider">
                2 · Formato e quantità
              </div>

              {mode === 'cartelle' ? (
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex flex-wrap gap-1.5">
                    {(['standard', 'grandi', 'giganti'] as PrintSize[]).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setPrintSize(sz)}
                        className={`rounded-xl border px-3 py-1.5 text-left transition ${
                          printSize === sz
                            ? 't-primary border-transparent shadow-sm'
                            : 't-border t-ink bg-white hover:brightness-95'
                        }`}
                      >
                        <div className="text-xs font-extrabold leading-tight">
                          {sizeMeta[sz].label}
                        </div>
                        <div
                          className={`text-[10px] font-medium ${
                            printSize === sz ? 'opacity-85' : 't-muted'
                          }`}
                        >
                          {sizeMeta[sz].sub} · {sizeMeta[sz].orient}
                        </div>
                      </button>
                    ))}
                  </div>

                  <select
                    value={printCount}
                    onChange={(e) => handleCountChange(Number(e.target.value))}
                    className="t-border t-ink rounded-xl border bg-white px-3 py-2 text-xs font-bold"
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
                    className="t-primary-soft inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold hover:brightness-95"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Rigenera
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setLargeBoard(false)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                      !largeBoard
                        ? 't-primary border-transparent shadow-sm'
                        : 't-border t-ink bg-white hover:brightness-95'
                    }`}
                  >
                    Normale (1 foglio)
                  </button>
                  <button
                    type="button"
                    onClick={() => setLargeBoard(true)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                      largeBoard
                        ? 't-primary border-transparent shadow-sm'
                        : 't-border t-ink bg-white hover:brightness-95'
                    }`}
                  >
                    Grande (2 fogli)
                  </button>
                  <label className="t-border t-ink inline-flex cursor-pointer items-center gap-2 rounded-xl border bg-white px-3 py-1.5 text-xs font-bold">
                    <input
                      type="checkbox"
                      checked={includeDrawn}
                      onChange={(e) => setIncludeDrawn(e.target.checked)}
                      className="rounded border-slate-300"
                    />
                    Segna estratti ({drawn.length})
                  </label>
                </div>
              )}
            </div>

            {/* Step 3 */}
            <div className="t-soft flex flex-col justify-between rounded-2xl border p-3 lg:min-w-[180px]">
              <div className="t-muted mb-2 text-[10px] font-extrabold uppercase tracking-wider">
                3 · Stampa
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="t-primary inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-extrabold shadow-md transition"
              >
                <Printer className="h-4 w-4" />
                Stampa / PDF
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1 text-xs sm:flex-row sm:items-center sm:justify-between">
            <div className="t-ink inline-flex items-center gap-1.5 font-semibold">
              <Scissors className="t-primary-text h-3.5 w-3.5" />
              {mode === 'cartelle' ? (
                <span>
                  Anteprima reale: <strong>{sheetCartelle.length} cartelle {sizeMeta[printSize].label.toLowerCase()}</strong> su{' '}
                  <strong>
                    {totalPages} {totalPages === 1 ? 'foglio' : 'fogli'} {sizeMeta[printSize].orient}
                  </strong>
                  .
                </span>
              ) : (
                <span>
                  Pronto il tabellone di verifica su{' '}
                  <strong>{largeBoard ? '2 fogli A4' : '1 foglio A4'}</strong>.
                </span>
              )}
            </div>
            <span className="t-muted text-[11px]">
              Nel pannello di stampa verifica <strong>{isLandscape ? 'Orizzontale' : 'Verticale'}</strong>, scala <strong>100%</strong> e disattiva intestazioni/piè di pagina.
            </span>
          </div>
        </div>
      </div>

      {/* Printable Preview & Actual Print Pages */}
      <div className="space-y-6 print:space-y-0">
        {mode === 'tabellone' ? (
          (largeBoard ? [blocks.slice(0, 3), blocks.slice(3, 6)] : [blocks]).map(
            (pageBlocks, pIdx, allPages) => (
              <div
                key={pIdx}
                className={`print-sheet mx-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-md sm:p-6 ${
                  pIdx < allPages.length - 1 ? 'print-page-break' : ''
                }`}
              >
                <div className="no-print t-muted mb-3 text-center text-[11px] font-bold uppercase tracking-wider">
                  Foglio {pIdx + 1} di {allPages.length} · A4 Verticale
                </div>
                <div
                  className={
                    largeBoard
                      ? 'grid grid-cols-1 gap-5'
                      : 'grid grid-cols-1 gap-4 sm:grid-cols-2 print:grid-cols-2'
                  }
                >
                  {pageBlocks.map((block, bIdx) => (
                    <div
                      key={bIdx}
                      className={`print-break-avoid relative rounded-xl border-2 border-dashed p-3 ${
                        bw ? 'border-slate-700' : 'border-slate-400'
                      }`}
                    >
                      <Scissors
                        aria-hidden="true"
                        className="absolute -top-2 left-3 h-3.5 w-3.5 bg-white text-slate-500"
                      />
                      <div
                        className={`rounded-xl border-2 p-2.5 ${
                          bw ? 'border-black' : 'border-[var(--primary)]/80'
                        }`}
                      >
                        <div className={`grid grid-cols-5 ${largeBoard ? 'gap-2.5' : 'gap-1.5'}`}>
                          {block.flat().map((n) => {
                            const marked = includeDrawn && drawnSet.has(n);
                            return (
                              <div
                                key={n}
                                className={`flex aspect-square items-center justify-center rounded-full border-2 font-black ${
                                  largeBoard
                                    ? 'text-2xl sm:text-4xl print:text-4xl'
                                    : 'text-base sm:text-lg'
                                } ${
                                  marked
                                    ? bw
                                      ? 'border-[3px] border-black bg-white text-black ring-2 ring-inset ring-black'
                                      : 't-primary border-[var(--primary-dark)]'
                                    : bw
                                    ? 'border border-slate-400 bg-white text-black'
                                    : 't-soft t-ink t-border'
                                }`}
                              >
                                {n}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          )
        ) : (
          pages.map((pageCards, pIdx) => (
            <div
              key={pIdx}
              className={`print-sheet mx-auto rounded-2xl border border-slate-200 bg-white p-3 shadow-md sm:p-5 ${
                pIdx < pages.length - 1 ? 'print-page-break' : ''
              } ${
                isLandscape
                  ? 'max-w-[1050px] print:h-[192mm] print:w-full'
                  : 'max-w-[780px] print:h-[279mm] print:w-full'
              }`}
            >
              <div className="no-print t-muted mb-3 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider">
                <span>
                  Foglio {pIdx + 1} di {pages.length}
                </span>
                <span>
                  {sizeMeta[printSize].orient} · {sizeMeta[printSize].sub}
                </span>
              </div>

              {/* Exact real-world grid layout */}
              <div
                className={
                  printSize === 'standard'
                    ? 'grid grid-cols-1 gap-3 sm:grid-cols-2 print:h-full print:grid-cols-2 print:grid-rows-3 print:gap-[4mm]'
                    : printSize === 'grandi'
                    ? 'grid grid-cols-1 gap-4 print:h-full print:grid-cols-1 print:grid-rows-3 print:gap-[5mm]'
                    : 'grid grid-cols-1 gap-5 print:h-full print:grid-cols-1 print:grid-rows-2 print:gap-[6mm]'
                }
              >
                {pageCards.map((cartella) => (
                  <div
                    key={cartella.id}
                    className={`print-break-avoid relative flex flex-col rounded-xl border-2 border-dashed ${
                      printSize === 'standard'
                        ? 'p-2.5 print:p-[2.5mm]'
                        : printSize === 'grandi'
                        ? 'p-3 print:p-[3.5mm]'
                        : 'p-3.5 print:p-[4.5mm]'
                    } ${bw ? 'border-slate-700' : 'border-slate-400'}`}
                  >
                    <Scissors
                      aria-hidden="true"
                      className="absolute -top-2 left-3 h-3.5 w-3.5 bg-white text-slate-500"
                    />

                    <div
                      className={`flex h-full flex-col justify-between rounded-xl border-2 ${
                        printSize === 'standard'
                          ? 'p-2 print:p-[2.5mm]'
                          : printSize === 'grandi'
                          ? 'p-3 print:p-[3.5mm]'
                          : 'p-4 print:p-[4.5mm]'
                      } ${bw ? 'border-black bg-white' : 't-soft border-[var(--primary)]'}`}
                    >
                      <div className="mb-1.5 flex items-center justify-between">
                        <span
                          className={`font-black uppercase tracking-wider ${
                            printSize === 'giganti'
                              ? 'text-sm print:text-[13pt]'
                              : printSize === 'grandi'
                              ? 'text-xs print:text-[11pt]'
                              : 'text-[10px] print:text-[9pt]'
                          } ${bw ? 'text-black' : 't-primary-text'}`}
                        >
                          {cartella.label}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-500">1–90</span>
                      </div>

                      <div
                        className={`grid flex-1 grid-cols-9 ${
                          printSize === 'standard'
                            ? 'gap-1 print:gap-[1.2mm]'
                            : printSize === 'grandi'
                            ? 'gap-1.5 print:gap-[1.8mm]'
                            : 'gap-2 print:gap-[2.5mm]'
                        }`}
                      >
                        {cartella.grid.map((row, rIdx) =>
                          row.map((cell, cIdx) => (
                            <div
                              key={`${rIdx}-${cIdx}`}
                              className={`flex items-center justify-center font-black leading-none ${
                                printSize === 'giganti'
                                  ? 'min-h-[44px] rounded-lg border-2 text-2xl sm:text-4xl print:min-h-0 print:text-[30pt]'
                                  : printSize === 'grandi'
                                  ? 'min-h-[36px] rounded-lg border-2 text-xl sm:text-3xl print:min-h-0 print:text-[23pt]'
                                  : 'min-h-[30px] rounded border text-sm sm:text-lg print:min-h-0 print:text-[15pt]'
                              } ${
                                cell === null
                                  ? bw
                                    ? 'border-slate-300 bg-white'
                                    : 't-border bg-[var(--primary-soft)]/55'
                                  : bw
                                  ? 'border-black bg-white text-black'
                                  : 'border-[var(--primary)]/70 bg-white text-slate-950'
                              }`}
                            >
                              {cell ?? ''}
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
