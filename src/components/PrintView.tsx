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
  const totalPages = Math.ceil(sheetCartelle.length / perPage);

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
      : 'text-xs sm:text-sm print:text-[13px] print:leading-none';

  const cellBoxClass =
    printSize === 'giganti'
      ? 'aspect-[1/1.15] rounded-lg border-2'
      : printSize === 'grandi'
      ? 'aspect-[1/1.05] rounded-md border-[1.5px]'
      : 'aspect-square rounded border';

  const cardInnerPadding =
    printSize === 'giganti'
      ? 'p-3 sm:p-4 print:p-3.5'
      : printSize === 'grandi'
      ? 'p-2.5 sm:p-3.5 print:p-2.5'
      : 'p-2 print:p-1.5';

  const cutWrapPadding =
    printSize === 'giganti'
      ? 'p-3 sm:p-4 print:p-3'
      : printSize === 'grandi'
      ? 'p-2.5 sm:p-3 print:p-2.5'
      : 'p-2 print:p-1.5';

  return (
    <div className="space-y-4">
      {/* Guided Print Controls (hidden when printing) */}
      <div className="no-print t-surface rounded-3xl border p-4 shadow-lg shadow-slate-900/5 sm:p-5">
        <div className="space-y-4">
          {/* Header */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="t-primary-text font-display text-xl font-bold">
                Stampa guidata A4
              </h2>
              <p className="t-muted text-xs">
                Senza titolo sul foglio e con <strong>linee tratteggiate di taglio</strong> per ogni grandezza.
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

          {/* 3 Guided Steps */}
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[auto_1fr_auto] lg:items-stretch">
            {/* Step 1: What */}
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

            {/* Step 2: Size & count */}
            <div className="t-soft rounded-2xl border p-3">
              <div className="t-muted mb-2 text-[10px] font-extrabold uppercase tracking-wider">
                2 · Dimensione e quantità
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
                        <span className="text-xs font-extrabold">{sizeMeta[sz].label}</span>
                        <span
                          className={`ml-1.5 text-[10px] font-medium ${
                            printSize === sz ? 'opacity-85' : 't-muted'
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
                    className="t-border t-ink rounded-xl border bg-white px-3 py-1.5 text-xs font-bold"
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
                    className="t-primary-soft inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold hover:brightness-95"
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

            {/* Step 3: Print */}
            <div className="t-soft flex flex-col justify-between rounded-2xl border p-3 lg:min-w-[190px]">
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

          {/* Summary & Tip */}
          <div className="flex flex-col gap-1 text-xs sm:flex-row sm:items-center sm:justify-between">
            <div className="t-ink inline-flex items-center gap-1.5 font-semibold">
              <Scissors className="t-primary-text h-3.5 w-3.5" />
              {mode === 'cartelle' ? (
                <span>
                  Pronte <strong>{sheetCartelle.length} cartelle {sizeMeta[printSize].label.toLowerCase()}</strong> su{' '}
                  <strong>
                    {totalPages} {totalPages === 1 ? 'foglio A4' : 'fogli A4'}
                  </strong>{' '}
                  con bordo tratteggiato per il taglio.
                </span>
              ) : (
                <span>
                  Pronto il tabellone di verifica su{' '}
                  <strong>{largeBoard ? '2 fogli A4' : '1 foglio A4'}</strong>.
                </span>
              )}
            </div>
            <span className="t-muted text-[11px]">
              Suggerimento: disattiva &ldquo;Intestazioni e piè di pagina&rdquo; nel pannello di stampa.
            </span>
          </div>
        </div>
      </div>

      {/* Printable Preview Sheet (NO title printed!) */}
      <div className="rounded-3xl border border-slate-200 bg-white p-3 shadow-sm print:rounded-none print:border-0 print:p-0 print:shadow-none sm:p-5">
        {mode === 'tabellone' ? (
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
                className={`print-break-avoid relative rounded-xl border-2 border-dashed p-3 ${
                  largeBoard && bIdx === 2 ? 'print-page-break' : ''
                } ${bw ? 'border-slate-600' : 'border-slate-400'}`}
              >
                <Scissors
                  aria-hidden="true"
                  className="absolute -left-2 -top-2 h-3.5 w-3.5 bg-white text-slate-500"
                />
                <div
                  className={`rounded-xl border-2 p-2.5 ${
                    bw ? 'border-black' : 'border-[var(--primary)]/75'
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
                                ? 'border-black bg-black text-white'
                                : 't-primary border-[var(--primary-dark)]'
                              : bw
                              ? 'border-black text-black'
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
        ) : (
          <div
            className={`grid gap-3 ${
              printSize === 'standard'
                ? 'grid-cols-1 md:grid-cols-2 print:grid-cols-2 print:gap-3'
                : printSize === 'grandi'
                ? 'grid-cols-1 print:grid-cols-1 print:gap-4'
                : 'grid-cols-1 print:grid-cols-1 print:gap-6'
            }`}
          >
            {sheetCartelle.map((cartella, idx) => (
              /* Dashed Cut Line Wrapper for ALL sizes */
              <div
                key={cartella.id}
                className={`print-break-avoid relative rounded-xl border-2 border-dashed ${cutWrapPadding} ${
                  (idx + 1) % perPage === 0 && idx < sheetCartelle.length - 1
                    ? 'print-page-break'
                    : ''
                } ${bw ? 'border-slate-700' : 'border-slate-400'}`}
              >
                <Scissors
                  aria-hidden="true"
                  className="absolute -top-2 left-3 h-3.5 w-3.5 bg-white text-slate-500"
                />

                {/* Actual Cartella */}
                <div
                  className={`rounded-xl border-2 ${cardInnerPadding} ${
                    bw ? 'border-black bg-white' : 't-soft border-[var(--primary)]'
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-between">
                    <span
                      className={`font-black uppercase tracking-wider ${
                        printSize === 'giganti' ? 'text-sm' : 'text-[11px]'
                      } ${bw ? 'text-black' : 't-primary-text'}`}
                    >
                      {cartella.label}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-500">1–90</span>
                  </div>
                  <div
                    className={`grid grid-cols-9 ${
                      printSize === 'giganti'
                        ? 'gap-1.5'
                        : printSize === 'grandi'
                        ? 'gap-1'
                        : 'gap-0.5 sm:gap-1'
                    }`}
                  >
                    {cartella.grid.map((row, rIdx) =>
                      row.map((cell, cIdx) => (
                        <div
                          key={`${rIdx}-${cIdx}`}
                          className={`flex items-center justify-center font-black ${cellBoxClass} ${cellTextClass} ${
                            cell === null
                              ? bw
                                ? 'border-slate-300 bg-slate-100'
                                : 't-border bg-[var(--primary-soft)]/50'
                              : bw
                              ? 'border-black bg-white text-black'
                              : printSize === 'giganti'
                              ? 'border-[var(--primary)] bg-white text-black'
                              : 'border-[var(--border-strong)] bg-white text-slate-950'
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
        )}
      </div>
    </div>
  );
}
