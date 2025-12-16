export interface Vector2D {
  x: number;
  y: number;
}

export const PlatformType = {
  NORMAL: 'normal',
  MOVING: 'moving',
  BREAKABLE: 'breakable',
  MAGNETIC_ATTRACT: 'magnetic_attract',
  MAGNETIC_REPEL: 'magnetic_repel',
  PORTAL: 'portal',
  BOUNCY: 'bouncy'
} as const;

export type PlatformType = typeof PlatformType[keyof typeof PlatformType];

export const PowerUpType = {
  JETPACK: 'jetpack',
  SHIELD: 'shield',
  SLOW_TIME: 'slow_time',
  SPRING: 'spring',
  MAGNET_COINS: 'magnet_coins'
} as const;

export type PowerUpType = typeof PowerUpType[keyof typeof PowerUpType];

export const GravityZone = {
  NORMAL: 'normal',      // 0-2000
  LOW: 'low',           // 2000-4000
  MICRO: 'micro',       // 4000-6000
  REVERSE: 'reverse'    // 6000+
} as const;

export type GravityZone = typeof GravityZone[keyof typeof GravityZone];

export interface Platform {
  x: number;
  y: number;
  width: number;
  height: number;
  type: PlatformType;
  broken?: boolean;
  moveSpeed?: number;
  moveDirection?: number;
  color: string;
  portalTarget?: number;
  active?: boolean;
}

export interface PowerUp {
  x: number;
  y: number;
  width: number;
  height: number;
  type: PowerUpType;
  active: boolean;
  duration?: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface GameState {
  score: number;
  highScore: number;
  combo: number;
  comboMultiplier: number;
  isPaused: boolean;
  isGameOver: boolean;
  isStarted: boolean;
}
