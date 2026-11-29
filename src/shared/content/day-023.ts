import type { DayContent } from '../types.ts';

export const day023: DayContent = {
  'day': 23,
  'arc': 'The Birthday Cake',
  'chapterTitle': 'The City',
  'recap':
    "Sara wants a cake for Eva's birthday. She takes the bus to the city.",
  'theme': 'In the city',
  'vocab': [
    {
      'id': 'noise',
      'en': 'noise',
      'pos': 'noun',
      'es': {
        'word': 'ruido',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'bruit',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Lärm',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'square',
      'en': 'square',
      'pos': 'noun',
      'es': {
        'word': 'plaza',
        'article': 'la',
        'gender': 'f',
      },
      'fr': {
        'word': 'place',
        'article': 'la',
        'gender': 'f',
      },
      'de': {
        'word': 'Platz',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'way',
      'en': 'way',
      'pos': 'noun',
      'es': {
        'word': 'camino',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'chemin',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Weg',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'clock',
      'en': 'clock',
      'pos': 'noun',
      'es': {
        'word': 'reloj',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'horloge',
        'article': "l'",
        'gender': 'f',
      },
      'de': {
        'word': 'Uhr',
        'article': 'die',
        'gender': 'f',
      },
    },
    {
      'id': 'hour',
      'en': 'hour',
      'pos': 'noun',
      'es': {
        'word': 'hora',
        'article': 'la',
        'gender': 'f',
      },
      'fr': {
        'word': 'heure',
        'article': "l'",
        'gender': 'f',
      },
      'de': {
        'word': 'Stunde',
        'article': 'die',
        'gender': 'f',
      },
    },
  ],
  'chapter': {
    'en': [
      'The city is very big.',
      'There is a lot of noise.',
      'Sara is in a big square.',
      'She looks for the way.',
      'The square has a big clock.',
      'The bus comes in one hour.',
    ],
    'es': [
      'La ciudad es muy grande.',
      'Hay mucho {{noise}}.',
      'Sara está en una {{square}} grande.',
      'Busca el {{way}}.',
      'En la plaza hay un {{clock}}.',
      'El autobús viene en una {{hour}}.',
    ],
    'fr': [
      'La ville est très grande.',
      'Il y a beaucoup de {{noise}}.',
      'Sara est sur une grande {{square}}.',
      'Elle cherche le {{way}}.',
      'La place a une grande {{clock}}.',
      'Le bus vient dans une {{hour}}.',
    ],
    'de': [
      'Die Stadt ist sehr groß.',
      'Es gibt viel {{noise}}.',
      'Sara ist auf einem großen {{square}}.',
      'Sie sucht den {{way}}.',
      'Auf dem Platz ist eine {{clock}}.',
      'Der Bus kommt in einer {{hour}}.',
    ],
  },
  'decoys': {
    'es': ['gracias'],
    'fr': ['merci'],
    'de': ['danke'],
  },
  'teaser': 'Can Sara find the shop?',
  'sticker': 'clock',
  'scene': 'day-023.webp',
  'sceneAlt':
    'A busy city square with a tall clock tower and colourful buildings.',
};
