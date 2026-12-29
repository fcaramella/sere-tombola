export type AppTab = 'tabellone' | 'cartelle' | 'stampa';
export type ThemeMode = 'natale' | 'classica';
export type BoardLayout = 'cartelloni' | 'grid';

export interface GameSettings {
  theme: ThemeMode;
  soundEnabled: boolean;
  voiceEnabled: boolean;
  voiceReadSmorfia: boolean;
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
  showSmorfia: true,
  kidsMode: true,
  boardLayout: 'cartelloni',
  manualMarking: false,
};
