import { BottleMessage } from '../types';

const STORAGE_KEY = 'packet-schooner-bottles';
const MAX_BOTTLES = 50;

export const PIRATE_PHRASES = [
  "Arrr, that be a fine speed!",
  "Shiver me timbers!",
  "Ye ho ho and a bottle of bandwidth!",
  "Dead men tell no tales, but my router does!",
  "Sailing the digital seas!",
  "X marks the spot at 50ms latency!",
  "Blimey! This be faster than a kraken!",
  "A pirate's life for me and me fiber optic!",
  "Yo ho, yo ho, a packet's life for me!",
  "Me parrot says the speed be good!",
  "Full sails ahead, captain!",
  "That bandwidth be treasure!",
  "Smooth sailin' on these waves!",
  "I've got 99 problems but ping ain't one!",
  "Sendin' this from the high seas of the internet!",
];

export function getBottles(): BottleMessage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addBottle(bottle: Omit<BottleMessage, 'id' | 'timestamp'>): BottleMessage {
  const bottles = getBottles();
  const newBottle: BottleMessage = {
    ...bottle,
    id: Math.random().toString(36).substr(2, 9),
    timestamp: Date.now(),
  };
  bottles.unshift(newBottle);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bottles.slice(0, MAX_BOTTLES)));
  return newBottle;
}

export function clearBottles() {
  localStorage.removeItem(STORAGE_KEY);
}

export function randomPhrase(): string {
  return PIRATE_PHRASES[Math.floor(Math.random() * PIRATE_PHRASES.length)];
}
