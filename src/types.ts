export interface KeyBindings {
  left: string;
  right: string;
  jump: string;
  dash: string;
}

export type ViewType = 'LAUNCHER' | 'GAME' | 'OPTIONS' | 'LEGEND';

export interface GameSettings {
  keyBindings: KeyBindings;
  showOnScreenButtons: boolean;
  enableMusic: boolean;
  enableSFX: boolean;
  musicVolume: number;
  sfxVolume: number;
}

export interface GameStats {
  highScore: number;
  amuletsCollected: number;
  totalGames: number;
}
