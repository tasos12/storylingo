import type { DayContent } from '../types.ts';

export const day018: DayContent = {
  'day': 18,
  'arc': 'The Storm',
  'chapterTitle': 'The River',
  'recap': 'A neighbor saw a dog near the water.',
  'theme': 'By the river',
  'vocab': [
    {
      'id': 'river',
      'en': 'river',
      'pos': 'noun',
      'es': {
        'word': 'río',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'rivière',
        'article': 'la',
        'gender': 'f',
      },
      'de': {
        'word': 'Fluss',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'fast',
      'en': 'fast',
      'pos': 'adj',
      'es': {
        'word': 'rápido',
      },
      'fr': {
        'word': 'rapide',
      },
      'de': {
        'word': 'schnell',
      },
    },
    {
      'id': 'bridge',
      'en': 'bridge',
      'pos': 'noun',
      'es': {
        'word': 'puente',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'pont',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Brücke',
        'article': 'die',
        'gender': 'f',
      },
    },
    {
      'id': 'dirty',
      'en': 'dirty',
      'pos': 'adj',
      'es': {
        'word': 'sucio',
      },
      'fr': {
        'word': 'sale',
      },
      'de': {
        'word': 'schmutzig',
      },
    },
    {
      'id': 'swim',
      'en': 'to swim',
      'pos': 'verb',
      'es': {
        'word': 'nadar',
      },
      'fr': {
        'word': 'nager',
      },
      'de': {
        'word': 'schwimmen',
      },
    },
  ],
  'chapter': {
    'en': [
      'Nora runs to the river.',
      'The water is very fast.',
      'Under the bridge there is a small dog.',
      'It is Bo! He is very dirty.',
      'Bo cannot swim.',
      'Nora goes under the bridge.',
    ],
    'es': [
      'Nora corre al {{river}}.',
      'El agua es muy {{fast|rápida}}.',
      'Debajo del {{bridge}} hay un perro pequeño.',
      '¡Es Bo! Está muy {{dirty}}.',
      'Bo no puede {{swim}}.',
      'Nora va debajo del puente.',
    ],
    'fr': [
      'Nora court à la {{river}}.',
      "L'eau est très {{fast}}.",
      'Sous le {{bridge}}, il y a un petit chien.',
      "C'est Bo ! Il est très {{dirty}}.",
      'Bo ne peut pas {{swim}}.',
      'Nora va sous le pont.',
    ],
    'de': [
      'Nora rennt zum {{river}}.',
      'Das Wasser ist sehr {{fast}}.',
      'Unter der {{bridge}} ist ein kleiner Hund.',
      'Es ist Bo! Er ist sehr {{dirty}}.',
      'Bo kann nicht {{swim}}.',
      'Nora geht unter die Brücke.',
    ],
  },
  'decoys': {
    'es': ['adiós', 'nueve'],
    'fr': ['bonjour', 'neuf'],
    'de': ['tschüss', 'neun'],
  },
  'teaser': 'How can Nora help Bo?',
  'sticker': 'boot',
  'scene': 'day-018.webp',
  'sceneAlt':
    'A stone bridge over a fast river, with a small muddy dog sheltering underneath.',
};
