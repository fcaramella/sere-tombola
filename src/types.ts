export type AppTab = 'tabellone' | 'cartelle' | 'stampa';
export type ThemeMode = 'natale' | 'classica';
export type BoardLayout = 'cartelloni' | 'grid';

export interface GameSettings {
  theme: ThemeMode;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  voiceReadSmorfia: boolean;
  voiceURI: string; // '' = auto-select best Italian voice
  voiceRate: number; // 0.75 – 1.2
  showSmorfia: boolean;
  kidsMode: boolean;
  boardLayout: BoardLayout;
  manualMarking: boolean; // Play & Learn Italia style: mark extracted numbers manually on board
}

export const DEFAULT_SETTINGS: GameSettings = {
  theme: 'natale',
  soundEnabled: true,
  voiceEnabled: false,
  voiceReadSmorfia: false,
  voiceURI: '',
  voiceRate: 0.96,
  showSmorfia: true,
  kidsMode: true,
  boardLayout: 'cartelloni',
  manualMarking: false,
};
