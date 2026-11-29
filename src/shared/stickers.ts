/** Every collectible sticker. Each chapter awards exactly one. */
export const STICKERS = {
  ticket: 'Train Ticket',
  key: 'Old Key',
  letter: 'Sealed Letter',
  anchor: 'Anchor',
  lighthouse: 'Lighthouse',
  shell: 'Sea Shell',
  compass: 'Compass',
  radio: 'Old Radio',
  bread: 'Fresh Bread',
  paw: 'Paw Print',
  leaf: 'Garden Leaf',
  scroll: "Grandma's Note",
  lamp: 'Bedside Lamp',
  bell: 'Collar Bell',
  mug: 'Warm Mug',
  bone: 'Dog Bone',
  cloud: 'Storm Cloud',
  umbrella: 'Umbrella',
  boot: 'Rain Boot',
  car: 'Little Car',
  soup: 'Hot Soup',
  rainbow: 'Rainbow',
  cake: 'Birthday Cake',
  clock: 'Town Clock',
  strawberry: 'Strawberry',
  wallet: 'Wallet',
  bus: 'City Bus',
  balloon: 'Balloon',
  star: 'Shooting Star',
} as const;

export type StickerId = keyof typeof STICKERS;

export const isStickerId = (value: unknown): value is StickerId =>
  typeof value === 'string' && Object.hasOwn(STICKERS, value);
