import type { DayContent } from '../types.ts';

export const day021: DayContent = {
  'day': 21,
  'arc': 'The Storm',
  'chapterTitle': 'The Rainbow',
  'recap': 'At home, Bo had a bath and slept by the fire.',
  'theme': 'After the storm',
  'vocab': [
    {
      'id': 'sun',
      'en': 'sun',
      'pos': 'noun',
      'es': {
        'word': 'sol',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'soleil',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Sonne',
        'article': 'die',
        'gender': 'f',
      },
    },
    {
      'id': 'rainbow',
      'en': 'rainbow',
      'pos': 'noun',
      'es': {
        'word': 'arcoíris',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'arc-en-ciel',
        'article': "l'",
        'gender': 'm',
      },
      'de': {
        'word': 'Regenbogen',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'color',
      'en': 'color',
      'pos': 'noun',
      'es': {
        'word': 'color',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'couleur',
        'article': 'la',
        'gender': 'f',
      },
      'de': {
        'word': 'Farbe',
        'article': 'die',
        'gender': 'f',
      },
    },
    {
      'id': 'clean',
      'en': 'clean',
      'pos': 'adj',
      'es': {
        'word': 'limpio',
      },
      'fr': {
        'word': 'propre',
      },
      'de': {
        'word': 'sauber',
      },
    },
    {
      'id': 'smile',
      'en': 'to smile',
      'pos': 'verb',
      'es': {
        'word': 'sonreír',
      },
      'fr': {
        'word': 'sourire',
      },
      'de': {
        'word': 'lächeln',
      },
    },
  ],
  'chapter': {
    'en': [
      'The sun is here.',
      'In the sky there is a rainbow.',
      'It has many colors.',
      'Bo is clean now.',
      'Nora and Bo play in the garden.',
      'Nora smiles. She is very happy.',
      'The neighbor says: "Hello!"',
    ],
    'es': [
      'El {{sun}} está aquí.',
      'En el cielo hay un {{rainbow}}.',
      'Tiene muchos {{color|colores}}.',
      'Bo está {{clean}} ahora.',
      'Nora y Bo juegan en el jardín.',
      'Nora {{smile|sonríe}}. Está muy feliz.',
      'El vecino dice: «¡Hola!»',
    ],
    'fr': [
      'Le {{sun}} est là.',
      'Dans le ciel, il y a un {{rainbow}}.',
      'Il a beaucoup de {{color|couleurs}}.',
      'Bo est {{clean}} maintenant.',
      'Nora et Bo jouent dans le jardin.',
      'Nora {{smile|sourit}}. Elle est très heureuse.',
      'Le voisin dit : « Bonjour ! »',
    ],
    'de': [
      'Die {{sun}} ist da.',
      'Am Himmel ist ein {{rainbow}}.',
      'Er hat viele {{color|Farben}}.',
      'Bo ist jetzt {{clean}}.',
      'Nora und Bo spielen im Garten.',
      'Nora {{smile|lächelt}}. Sie ist sehr glücklich.',
      'Der Nachbar sagt: „Hallo!“',
    ],
  },
  'decoys': {
    'es': ['dos', 'gracias'],
    'fr': ['deux', 'merci'],
    'de': ['zwei', 'danke'],
  },
  'teaser': 'This story is over. Tomorrow, a new story begins!',
  'sticker': 'rainbow',
  'scene': 'day-021.webp',
  'sceneAlt':
    'A sunny garden after the rain with a bright rainbow, Nora and a clean, happy Bo.',
};
