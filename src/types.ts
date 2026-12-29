export type AppTab = 'tabellone' | 'cartelle' | 'stampa';
export type ThemeMode = 'natale' | 'classica';
export type BoardLayout = 'cartelloni' | 'grid';
export type VoicePack = 'isabella' | 'diego' | 'browser';

export interface GameSettings {
  theme: ThemeMode;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  voicePack: VoicePack;
  voiceReadSmorfia: boolean;
  voiceURI: string; // used only when voicePack === 'browser'
  voiceRate: number; // 0.8 – 1.2
  showSmorfia: boolean;
  kidsMode: boolean;
  boardLayout: BoardLayout;
  manualMarking: boolean; // Play & Learn Italia style: mark extracted numbers manually on board
}

export const DEFAULT_SETTINGS: GameSettings = {
  theme: 'classica',
  soundEnabled: true,
  voiceEnabled: true,
  voicePack: 'isabella',
  voiceReadSmorfia: false,
  voiceURI: '',
  voiceRate: 1.0,
  showSmorfia: true,
  kidsMode: true,
  boardLayout: 'cartelloni',
  manualMarking: false,
};
