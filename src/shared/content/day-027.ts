import type { DayContent } from '../types.ts';

export const day027: DayContent = {
  'day': 27,
  'arc': 'The Birthday Cake',
  'chapterTitle': 'The Party',
  'recap': 'The kind bus driver gave Sara her wallet back.',
  'theme': 'A birthday party',
  'vocab': [
    {
      'id': 'party',
      'en': 'party',
      'pos': 'noun',
      'es': {
        'word': 'fiesta',
        'article': 'la',
        'gender': 'f',
      },
      'fr': {
        'word': 'fête',
        'article': 'la',
        'gender': 'f',
      },
      'de': {
        'word': 'Party',
        'article': 'die',
        'gender': 'f',
      },
    },
    {
      'id': 'balloon',
      'en': 'balloon',
      'pos': 'noun',
      'es': {
        'word': 'globo',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'ballon',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Ballon',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'candle',
      'en': 'candle',
      'pos': 'noun',
      'es': {
        'word': 'vela',
        'article': 'la',
        'gender': 'f',
      },
      'fr': {
        'word': 'bougie',
        'article': 'la',
        'gender': 'f',
      },
      'de': {
        'word': 'Kerze',
        'article': 'die',
        'gender': 'f',
      },
    },
    {
      'id': 'sing',
      'en': 'to sing',
      'pos': 'verb',
      'es': {
        'word': 'cantar',
      },
      'fr': {
        'word': 'chanter',
      },
      'de': {
        'word': 'singen',
      },
    },
    {
      'id': 'song',
      'en': 'song',
      'pos': 'noun',
      'es': {
        'word': 'canción',
        'article': 'la',
        'gender': 'f',
      },
      'fr': {
        'word': 'chanson',
        'article': 'la',
        'gender': 'f',
      },
      'de': {
        'word': 'Lied',
        'article': 'das',
        'gender': 'n',
      },
    },
  ],
  'chapter': {
    'en': [
      'Now Sara can pay.',
      "Then she goes to Eva's party.",
      'In the house there are many balloons.',
      'Sara puts a candle on the cake.',
      'Everyone sings a song.',
      'Eva is very happy.',
    ],
    'es': [
      'Ahora Sara puede pagar.',
      'Luego va a la {{party}} de Eva.',
      'En la casa hay muchos {{balloon|globos}}.',
      'Sara pone una {{candle}} en el pastel.',
      'Todos {{sing|cantan}} una {{song}}.',
      'Eva está muy feliz.',
    ],
    'fr': [
      'Maintenant, Sara peut payer.',
      "Puis elle va à la {{party}} d'Eva.",
      'Dans la maison, il y a beaucoup de {{balloon|ballons}}.',
      'Sara met une {{candle}} sur le gâteau.',
      'Tout le monde {{sing|chante}} une {{song}}.',
      'Eva est très heureuse.',
    ],
    'de': [
      'Jetzt kann Sara zahlen.',
      'Dann geht sie zur {{party}} von Eva.',
      'Im Haus sind viele {{balloon|Ballons}}.',
      'Sara stellt eine {{candle}} auf den Kuchen.',
      'Alle {{sing}} ein {{song}}.',
      'Eva ist sehr glücklich.',
    ],
  },
  'decoys': {
    'es': ['adiós', 'cuatro'],
    'fr': ['bonjour', 'quatre'],
    'de': ['tschüss', 'vier'],
  },
  'teaser': 'How will the party end?',
  'sticker': 'balloon',
  'scene': 'day-027.webp',
  'sceneAlt':
    'A birthday party: colourful balloons and a chocolate cake with one lit candle.',
};
