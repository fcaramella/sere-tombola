import { X, Volume2, Mic, Sparkles, LayoutGrid, Hand, Palette, Baby } from 'lucide-react';
import type { GameSettings } from '../types';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: GameSettings;
  onChange: (patch: Partial<GameSettings>) => void;
}

function ToggleRow({
  icon,
  title,
  description,
  checked,
  onToggle,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex w-full items-center justify-between gap-4 rounded-2xl border border-stone-200/80 bg-white/80 p-3.5 text-left transition hover:border-amber-300 hover:bg-amber-50/40"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 rounded-xl bg-stone-100 p-2 text-crimson-800">{icon}</div>
        <div>
          <div className="font-bold text-stone-900">{title}</div>
          <div className="text-xs text-stone-500">{description}</div>
        </div>
      </div>
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
          checked ? 'bg-crimson-700' : 'bg-stone-300'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
            checked ? 'translate-x-5' : 'translate-x-0.5'
          }`}
        />
      </span>
    </button>
  );
}

export function SettingsModal({ open, onClose, settings, onChange }: SettingsModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-amber-200 bg-cream p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-crimson-900">Impostazioni</h2>
            <p className="text-xs text-stone-500">Personalizza la partita per casa o la classe</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-stone-500 transition hover:bg-stone-200/70 hover:text-stone-900"
            aria-label="Chiudi impostazioni"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3">
          {/* Theme selector */}
          <div className="rounded-2xl border border-stone-200/80 bg-white/80 p-3.5">
            <div className="mb-2.5 flex items-center gap-2 font-bold text-stone-900">
              <Palette className="h-4 w-4 text-crimson-800" />
              Tema grafico
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChange({ theme: 'natale' })}
                className={`rounded-xl border px-3 py-2 text-sm font-bold transition ${
                  settings.theme === 'natale'
                    ? 'border-crimson-700 bg-crimson-800 text-amber-100 shadow-sm'
                    : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                }`}
              >
                🎄 Natale
              </button>
              <button
                type="button"
                onClick={() => onChange({ theme: 'classica' })}
                className={`rounded-xl border px-3 py-2 text-sm font-bold transition ${
                  settings.theme === 'classica'
                    ? 'border-blue-700 bg-blue-800 text-white shadow-sm'
                    : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                }`}
              >
                🎲 Classica
              </button>
            </div>
          </div>

          {/* Board layout selector */}
          <div className="rounded-2xl border border-stone-200/80 bg-white/80 p-3.5">
            <div className="mb-2.5 flex items-center gap-2 font-bold text-stone-900">
              <LayoutGrid className="h-4 w-4 text-crimson-800" />
              Disposizione tabellone
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChange({ boardLayout: 'cartelloni' })}
                className={`rounded-xl border px-3 py-2 text-sm font-bold transition ${
                  settings.boardLayout === 'cartelloni'
                    ? 'border-amber-500 bg-amber-100 text-crimson-900'
                    : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                }`}
              >
                6 Cartelloni
              </button>
              <button
                type="button"
                onClick={() => onChange({ boardLayout: 'grid' })}
                className={`rounded-xl border px-3 py-2 text-sm font-bold transition ${
                  settings.boardLayout === 'grid'
                    ? 'border-amber-500 bg-amber-100 text-crimson-900'
                    : 'border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100'
                }`}
              >
                Griglia 9×10
              </button>
            </div>
          </div>

          <ToggleRow
            icon={<Hand className="h-4 w-4" />}
            title="Segna i pallini a mano"
            description="Come su Play & Learn: clicca il numero estratto sul tabellone per mettere la pedina"
            checked={settings.manualMarking}
            onToggle={() => onChange({ manualMarking: !settings.manualMarking })}
          />

          <ToggleRow
            icon={<Sparkles className="h-4 w-4" />}
            title="Mostra Smorfia Napoletana"
            description="Visualizza il significato tradizionale sotto al numero estratto"
            checked={settings.showSmorfia}
            onToggle={() => onChange({ showSmorfia: !settings.showSmorfia })}
          />

          {settings.showSmorfia && (
            <ToggleRow
              icon={<Baby className="h-4 w-4" />}
              title="Smorfia modalità scuola"
              description="Adatta i significati più maliziosi per bambini e classi"
              checked={settings.kidsMode}
              onToggle={() => onChange({ kidsMode: !settings.kidsMode })}
            />
          )}

          <ToggleRow
            icon={<Volume2 className="h-4 w-4" />}
            title="Effetti sonori"
            description="Suono ruota, campanello di estrazione e fanfara vincite"
            checked={settings.soundEnabled}
            onToggle={() => onChange({ soundEnabled: !settings.soundEnabled })}
          />

          <ToggleRow
            icon={<Mic className="h-4 w-4" />}
            title="Lettura vocale in italiano"
            description="Pronuncia automaticamente il numero estratto ad alta voce"
            checked={settings.voiceEnabled}
            onToggle={() => onChange({ voiceEnabled: !settings.voiceEnabled })}
          />

          {settings.voiceEnabled && settings.showSmorfia && (
            <ToggleRow
              icon={<Mic className="h-4 w-4" />}
              title="Leggi anche la Smorfia"
              description="La voce annuncia sia il numero sia la frase della Smorfia"
              checked={settings.voiceReadSmorfia}
              onToggle={() => onChange({ voiceReadSmorfia: !settings.voiceReadSmorfia })}
            />
          )}
        </div>
      </div>
    </div>
  );
}
