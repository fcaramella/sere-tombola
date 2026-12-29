import { X, Share, PlusSquare, MoreVertical, Download, Smartphone } from 'lucide-react';

interface InstallModalProps {
  open: boolean;
  onClose: () => void;
}

export function InstallModal({ open, onClose }: InstallModalProps) {
  if (!open) return null;

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent.toLowerCase() : '';
  const isIOS = /iphone|ipad|ipod/.test(ua);
  const isAndroid = /android/.test(ua);

  return (
    <div
      className="fixed inset-0 z-[110] flex items-end justify-center bg-slate-950/50 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Installa l'app"
    >
      <div
        className="t-soft w-full max-w-sm rounded-t-3xl border-t px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 shadow-2xl sm:rounded-3xl sm:border sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300 sm:hidden" />

        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src="/pwa-192x192.png"
              alt="Icona La Tombola di Serena"
              className="h-10 w-10 rounded-xl shadow-sm"
            />
            <div>
              <h2 className="t-primary-text font-display text-lg font-bold leading-tight">
                Installa l&apos;app
              </h2>
              <p className="t-muted text-xs">Funziona anche offline a tutto schermo</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="t-muted rounded-full p-2 transition hover:bg-black/5"
            aria-label="Chiudi"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isIOS ? (
          <div className="t-surface t-ink space-y-3 rounded-2xl border p-4 text-sm">
            <p className="t-primary-text text-xs font-bold uppercase tracking-wider">
              Su iPhone e iPad (Safari)
            </p>
            <div className="flex items-center gap-3">
              <div className="t-primary-soft flex h-8 w-8 shrink-0 items-center justify-center rounded-xl">
                <Share className="h-4 w-4" />
              </div>
              <p className="text-xs leading-snug">
                1. Tocca il pulsante <strong>Condividi</strong> nella barra del browser.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="t-primary-soft flex h-8 w-8 shrink-0 items-center justify-center rounded-xl">
                <PlusSquare className="h-4 w-4" />
              </div>
              <p className="text-xs leading-snug">
                2. Scorri e scegli <strong>Aggiungi alla schermata Home</strong>.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="t-primary-soft flex h-8 w-8 shrink-0 items-center justify-center rounded-xl">
                <Smartphone className="h-4 w-4" />
              </div>
              <p className="text-xs leading-snug">
                3. Tocca <strong>Aggiungi</strong> in alto a destra: troverai l&apos;icona tra le tue app!
              </p>
            </div>
          </div>
        ) : isAndroid ? (
          <div className="t-surface t-ink space-y-3 rounded-2xl border p-4 text-sm">
            <p className="t-primary-text text-xs font-bold uppercase tracking-wider">
              Su Android (Chrome)
            </p>
            <div className="flex items-center gap-3">
              <div className="t-primary-soft flex h-8 w-8 shrink-0 items-center justify-center rounded-xl">
                <MoreVertical className="h-4 w-4" />
              </div>
              <p className="text-xs leading-snug">
                1. Tocca i <strong>tre puntini ⋮</strong> in alto a destra in Chrome.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="t-primary-soft flex h-8 w-8 shrink-0 items-center justify-center rounded-xl">
                <Download className="h-4 w-4" />
              </div>
              <p className="text-xs leading-snug">
                2. Scegli <strong>Installa app</strong> oppure <strong>Aggiungi a schermata Home</strong>.
              </p>
            </div>
            <p className="t-muted pt-1 text-[11px]">
              Nota: se hai aperto il link da WhatsApp o Instagram, aprilo prima in <strong>Chrome</strong>.
            </p>
          </div>
        ) : (
          <div className="t-surface t-ink space-y-2.5 rounded-2xl border p-4 text-xs leading-relaxed">
            <p className="t-primary-text font-bold uppercase tracking-wider">
              Su Computer (Chrome / Edge)
            </p>
            <p>
              Clicca l&apos;icona di <strong>installazione</strong> nella barra degli indirizzi in alto a destra, oppure apri il menu del browser e scegli <strong>Installa La Tombola di Serena</strong>.
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="t-primary mt-4 w-full rounded-2xl py-3 text-sm font-bold shadow-sm transition"
        >
          Ho capito
        </button>
      </div>
    </div>
  );
}
