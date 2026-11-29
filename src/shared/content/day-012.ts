import type { DayContent } from '../types.ts';

export const day012: DayContent = {
  'day': 12,
  'arc': 'The Lost Recipe',
  'chapterTitle': 'The Blue Room',
  'recap': "Grandmother's note: the secret recipe is in a box under her bed.",
  'theme': 'Inside the house',
  'vocab': [
    {
      'id': 'dark',
      'en': 'dark',
      'pos': 'adj',
      'es': {
        'word': 'oscuro',
      },
      'fr': {
        'word': 'sombre',
      },
      'de': {
        'word': 'dunkel',
      },
    },
    {
      'id': 'lamp',
      'en': 'lamp',
      'pos': 'noun',
      'es': {
        'word': 'lámpara',
        'article': 'la',
        'gender': 'f',
      },
      'fr': {
        'word': 'lampe',
        'article': 'la',
        'gender': 'f',
      },
      'de': {
        'word': 'Lampe',
        'article': 'die',
        'gender': 'f',
      },
    },
    {
      'id': 'pull',
      'en': 'to pull out',
      'pos': 'verb',
      'es': {
        'word': 'sacar',
      },
      'fr': {
        'word': 'tirer',
      },
      'de': {
        'word': 'ziehen',
      },
    },
    {
      'id': 'heavy',
      'en': 'heavy',
      'pos': 'adj',
      'es': {
        'word': 'pesado',
      },
      'fr': {
        'word': 'lourd',
      },
      'de': {
        'word': 'schwer',
      },
    },
    {
      'id': 'closed',
      'en': 'closed',
      'pos': 'adj',
      'es': {
        'word': 'cerrado',
      },
      'fr': {
        'word': 'fermé',
      },
      'de': {
        'word': 'geschlossen',
      },
    },
  ],
  'chapter': {
    'en': [
      'The blue room is very dark.',
      'Tom has a lamp.',
      'Under the bed there is a box.',
      'Tom pulls out the box.',
      'The box is very heavy.',
      'And it is closed!',
      'Where is the key?',
    ],
    'es': [
      'La habitación azul es muy {{dark|oscura}}.',
      'Tom tiene una {{lamp}}.',
      'Debajo de la cama hay una caja.',
      'Tom {{pull|saca}} la caja.',
      'La caja es muy {{heavy|pesada}}.',
      '¡Y está {{closed|cerrada}}!',
      '¿Dónde está la llave?',
    ],
    'fr': [
      'La chambre bleue est très {{dark}}.',
      'Tom a une {{lamp}}.',
      'Sous le lit, il y a une boîte.',
      'Tom {{pull|tire}} la boîte.',
      'La boîte est très {{heavy|lourde}}.',
      'Et elle est {{closed|fermée}} !',
      'Où est la clé ?',
    ],
    'de': [
      'Das blaue Zimmer ist sehr {{dark}}.',
      'Tom hat eine {{lamp}}.',
      'Unter dem Bett ist eine Kiste.',
      'Tom {{pull|zieht}} die Kiste.',
      'Die Kiste ist sehr {{heavy}}.',
      'Und sie ist {{closed}}!',
      'Wo ist der Schlüssel?',
    ],
  },
  'decoys': {
    'es': ['hola', 'cinco'],
    'fr': ['salut', 'cinq'],
    'de': ['hallo', 'fünf'],
  },
  'teaser': 'Who has the key?',
  'sticker': 'lamp',
  'scene': 'day-012.webp',
  'sceneAlt':
    'A dark blue bedroom lit by a small lamp, with a heavy wooden box under the bed.',
};
