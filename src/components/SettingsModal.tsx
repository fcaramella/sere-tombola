import { useEffect, useState } from 'react';
import { X, Volume2, Mic, Sparkles, LayoutGrid, Hand, Palette, Baby, Play } from 'lucide-react';
import { getItalianVoices, playVoicePreview, type VoiceOption } from '../utils/audio';
import type { GameSettings, VoicePack } from '../types';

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
      className="flex w-full items-center justify-between gap-4 rounded-2xl border border-stone-200/80 bg-surface p-3.5 text-left transition hover:border-amber-300"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 rounded-xl bg-cream p-2 text-crimson-800">{icon}</div>
        <div>
          <div className="text-sm font-bold text-ink">{title}</div>
          <div className="text-xs text-ink-muted">{description}</div>
        </div>
      </div>
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
          checked ? 'bg-crimson-800' : 'bg-stone-300'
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
  const [voices, setVoices] = useState<VoiceOption[]>([]);

  useEffect(() => {
    if (!open || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const load = () => setVoices(getItalianVoices());
    load();
    window.speechSynthesis.addEventListener('voiceschanged', load);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', load);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  if (!open) return null;

  const handleTestVoice = () => {
    playVoicePreview({
      voicePack: settings.voicePack,
      voiceURI: settings.voiceURI,
      rate: settings.voiceRate,
    });
  };

  const voicePacks: { id: VoicePack; label: string; sub: string }[] = [
    { id: 'isabella', label: 'Isabella', sub: 'Naturale ♀' },
    { id: 'diego', label: 'Diego', sub: 'Naturale ♂' },
    { id: 'browser', label: 'Browser', sub: 'Sistema' },
  ];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-stone-950/50 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Impostazioni"
    >
      <div
        className="max-h-[88dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-3xl border-t border-amber-200/80 bg-cream px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 shadow-2xl sm:max-h-[90dvh] sm:rounded-3xl sm:border sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile drag handle */}
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-stone-300/80 sm:hidden" />

        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-crimson-900">Impostazioni</h2>
            <p className="text-xs text-ink-muted">Personalizza voce, aspetto e regole</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-ink-muted transition hover:bg-stone-200/70 hover:text-ink"
            aria-label="Chiudi impostazioni"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-2.5">
          {/* Voice section */}
          <div className="space-y-3 rounded-2xl border border-amber-200/80 bg-surface p-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold text-ink">
                <Mic className="h-4 w-4 text-crimson-800" />
                Voce italiana HD
              </div>
              <button
                type="button"
                onClick={handleTestVoice}
                className="inline-flex items-center gap-1 rounded-full bg-cream px-2.5 py-1 text-xs font-bold text-crimson-800 transition hover:bg-amber-100"
              >
                <Play className="h-3 w-3 fill-current" />
                Ascolta
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-ink-muted">Annuncia numeri estratti</span>
              <button
                type="button"
                onClick={() => onChange({ voiceEnabled: !settings.voiceEnabled })}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
                  settings.voiceEnabled ? 'bg-pine-700' : 'bg-stone-300'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                    settings.voiceEnabled ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            <div>
              <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                Scegli voce
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {voicePacks.map((vp) => (
                  <button
                    key={vp.id}
                    type="button"
                    onClick={() => {
                      onChange({ voicePack: vp.id });
                      playVoicePreview({
                        voicePack: vp.id,
                        voiceURI: settings.voiceURI,
                        rate: settings.voiceRate,
                      });
                    }}
                    className={`rounded-xl border px-2 py-2 text-center transition ${
                      settings.voicePack === vp.id
                        ? 'border-crimson-800 bg-crimson-800 text-amber-50 shadow-sm'
                        : 'border-stone-200 bg-cream text-ink hover:border-amber-300'
                    }`}
                  >
                    <div className="text-xs font-extrabold">{vp.label}</div>
                    <div
                      className={`text-[10px] font-medium ${
                        settings.voicePack === vp.id ? 'text-amber-100' : 'text-ink-muted'
                      }`}
                    >
                      {vp.sub}
                    </div>
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-[11px] leading-snug text-ink-muted">
                <strong>Isabella</strong> e <strong>Diego</strong> sono voci neurali reali pre-registrate
                in alta qualità: suonano uguali e naturali su iPhone, iPad, PC, Mac e LIM.
              </p>
            </div>

            {settings.voicePack === 'browser' && (
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  Voce di sistema
                </label>
                <select
                  value={settings.voiceURI}
                  onChange={(e) => onChange({ voiceURI: e.target.value })}
                  className="w-full rounded-xl border border-stone-200 bg-cream px-3 py-2 text-xs font-semibold text-ink focus:border-crimson-700 focus:outline-none"
                >
                  <option value="">✨ Automatica</option>
                  {voices.map((v) => (
                    <option key={v.uri} value={v.uri}>
                      {v.name} ({v.quality})
                    </option>
                  ))}
                </select>
                {settings.showSmorfia && (
                  <label className="mt-2 flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink">
                    <input
                      type="checkbox"
                      checked={settings.voiceReadSmorfia}
                      onChange={() => onChange({ voiceReadSmorfia: !settings.voiceReadSmorfia })}
                      className="rounded border-stone-300 text-crimson-800 focus:ring-crimson-700"
                    />
                    Leggi anche la Smorfia
                  </label>
                )}
              </div>
            )}

            <div>
              <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-ink-muted">
                <span>Velocità lettura</span>
                <span>{settings.voiceRate.toFixed(2)}×</span>
              </div>
              <input
                type="range"
                min={0.8}
                max={1.2}
                step={0.05}
                value={settings.voiceRate}
                onChange={(e) => onChange({ voiceRate: Number(e.target.value) })}
                className="w-full accent-crimson-800"
              />
            </div>
          </div>

          {/* Theme selector */}
          <div className="rounded-2xl border border-stone-200/80 bg-surface p-3.5">
            <div className="mb-2 flex items-center gap-2 text-sm font-bold text-ink">
              <Palette className="h-4 w-4 text-crimson-800" />
              Tema grafico
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChange({ theme: 'natale' })}
                className={`rounded-xl border px-3 py-2 text-sm font-bold transition ${
                  settings.theme === 'natale'
                    ? 'border-crimson-800 bg-crimson-800 text-amber-50'
                    : 'border-stone-200 bg-cream text-ink hover:bg-amber-50'
                }`}
              >
                Amarena &amp; Oro
              </button>
              <button
                type="button"
                onClick={() => onChange({ theme: 'classica' })}
                className={`rounded-xl border px-3 py-2 text-sm font-bold transition ${
                  settings.theme === 'classica'
                    ? 'border-blue-900 bg-blue-900 text-white'
                    : 'border-stone-200 bg-cream text-ink hover:bg-slate-100'
                }`}
              >
                Blu Majolica
              </button>
            </div>
          </div>

          {/* Board layout selector */}
          <div className="rounded-2xl border border-stone-200/80 bg-surface p-3.5">
            <div className="mb-2 flex items-center gap-2 text-sm font-bold text-ink">
              <LayoutGrid className="h-4 w-4 text-crimson-800" />
              Disposizione tabellone
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChange({ boardLayout: 'cartelloni' })}
                className={`rounded-xl border px-3 py-2 text-sm font-bold transition ${
                  settings.boardLayout === 'cartelloni'
                    ? 'border-amber-400 bg-amber-100 text-crimson-900'
                    : 'border-stone-200 bg-cream text-ink hover:bg-amber-50'
                }`}
              >
                6 Cartelloni
              </button>
              <button
                type="button"
                onClick={() => onChange({ boardLayout: 'grid' })}
                className={`rounded-xl border px-3 py-2 text-sm font-bold transition ${
                  settings.boardLayout === 'grid'
                    ? 'border-amber-400 bg-amber-100 text-crimson-900'
                    : 'border-stone-200 bg-cream text-ink hover:bg-amber-50'
                }`}
              >
                Griglia 9×10
              </button>
            </div>
          </div>

          <ToggleRow
            icon={<Hand className="h-4 w-4" />}
            title="Segna i pallini a mano"
            description="Clicca il numero estratto sul tabellone per mettere la pedina"
            checked={settings.manualMarking}
            onToggle={() => onChange({ manualMarking: !settings.manualMarking })}
          />

          <ToggleRow
            icon={<Sparkles className="h-4 w-4" />}
            title="Mostra Smorfia Napoletana"
            description="Visualizza il significato sotto al numero estratto"
            checked={settings.showSmorfia}
            onToggle={() => onChange({ showSmorfia: !settings.showSmorfia })}
          />

          {settings.showSmorfia && (
            <ToggleRow
              icon={<Baby className="h-4 w-4" />}
              title="Smorfia modalità scuola"
              description="Versione adatta a bambini e classi"
              checked={settings.kidsMode}
              onToggle={() => onChange({ kidsMode: !settings.kidsMode })}
            />
          )}

          <ToggleRow
            icon={<Volume2 className="h-4 w-4" />}
            title="Effetti sonori"
            description="Campanello di estrazione e fanfara vincite"
            checked={settings.soundEnabled}
            onToggle={() => onChange({ soundEnabled: !settings.soundEnabled })}
          />
        </div>
      </div>
    </div>
  );
}
