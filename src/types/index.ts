export interface SpeedTestState {
  phase: 'idle' | 'latency' | 'download' | 'upload' | 'complete';
  downloadSpeed: number;
  uploadSpeed: number;
  latency: number;
  jitter: number;
  packetLoss: number;
  progress: number;
  currentBoatTier: number;
}

export type CharacterEmotion = 
  | 'idle'
  | 'happy'
  | 'surprised'
  | 'worried'
  | 'excited'
  | 'nervous'
  | 'sleepy'
  | 'confused'
  | 'proud'
  | 'sick'
  | 'determined';

export interface SpeechBubble {
  id: string;
  text: string;
  emotion: CharacterEmotion;
  x: number;
  y: number;
  createdAt: number;
  duration: number;
}

export interface WeatherState {
  type: 'calm' | 'breezy' | 'choppy' | 'stormy' | 'hurricane';
  intensity: number; // 0-1
  lightningActive: boolean;
  rainIntensity: number; // 0-1
}

export interface BoatTier {
  minSpeed: number;
  maxSpeed: number;
  name: string;
  description: string;
}

export const BOAT_TIERS: BoatTier[] = [
  { minSpeed: 0, maxSpeed: 5, name: 'rowboat', description: 'Rowing along...' },
  { minSpeed: 5, maxSpeed: 25, name: 'sailboat', description: 'Catching wind!' },
  { minSpeed: 25, maxSpeed: 100, name: 'yacht', description: 'Smooth sailing!' },
  { minSpeed: 100, maxSpeed: 500, name: 'catamaran', description: 'Flying!' },
  { minSpeed: 500, maxSpeed: 99999, name: 'submarine', description: 'Warp speed!' },
];

export function getBoatTier(speed: number): number {
  for (let i = 0; i < BOAT_TIERS.length; i++) {
    if (speed >= BOAT_TIERS[i].minSpeed && speed < BOAT_TIERS[i].maxSpeed) {
      return i;
    }
  }
  return BOAT_TIERS.length - 1;
}

export interface BottleMessage {
  id: string;
  message: string;
  downloadSpeed: number;
  uploadSpeed: number;
  latency: number;
  jitter: number;
  timestamp: number;
}
