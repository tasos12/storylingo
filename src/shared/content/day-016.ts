import type { DayContent } from '../types.ts';

export const day016: DayContent = {
  'day': 16,
  'arc': 'The Storm',
  'chapterTitle': 'The Wind',
  'recap': 'Nora and her dog Bo played in the garden. Then the rain came.',
  'theme': 'A storm',
  'vocab': [
    {
      'id': 'wind',
      'en': 'wind',
      'pos': 'noun',
      'es': {
        'word': 'viento',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'vent',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Wind',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'strong',
      'en': 'strong',
      'pos': 'adj',
      'es': {
        'word': 'fuerte',
      },
      'fr': {
        'word': 'fort',
      },
      'de': {
        'word': 'stark',
      },
    },
    {
      'id': 'thunder',
      'en': 'thunder',
      'pos': 'noun',
      'es': {
        'word': 'trueno',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'tonnerre',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Donner',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'outside',
      'en': 'outside',
      'pos': 'adv',
      'es': {
        'word': 'afuera',
      },
      'fr': {
        'word': 'dehors',
      },
      'de': {
        'word': 'draußen',
      },
    },
    {
      'id': 'call',
      'en': 'to call',
      'pos': 'verb',
      'es': {
        'word': 'llamar',
      },
      'fr': {
        'word': 'appeler',
      },
      'de': {
        'word': 'rufen',
      },
    },
  ],
  'chapter': {
    'en': [
      'The wind is very strong.',
      'Bo hears the thunder.',
      'The door opens.',
      'Bo runs outside.',
      'Nora calls: "Bo! Bo!"',
      'But the dog is not there.',
    ],
    'es': [
      'El {{wind}} es muy {{strong}}.',
      'Bo oye el {{thunder}}.',
      'La puerta se abre.',
      'Bo corre {{outside}}.',
      'Nora {{call|llama}}: «¡Bo! ¡Bo!»',
      'Pero el perro no está.',
    ],
    'fr': [
      'Le {{wind}} est très {{strong}}.',
      'Bo entend le {{thunder}}.',
      "La porte s'ouvre.",
      'Bo court {{outside}}.',
      'Nora {{call|appelle}} : « Bo ! Bo ! »',
      "Mais le chien n'est pas là.",
    ],
    'de': [
      'Der {{wind}} ist sehr {{strong}}.',
      'Bo hört den {{thunder}}.',
      'Die Tür geht auf.',
      'Bo rennt {{outside|nach draußen}}.',
      'Nora {{call|ruft}}: „Bo! Bo!“',
      'Aber der Hund ist nicht da.',
    ],
  },
  'decoys': {
    'es': ['gracias'],
    'fr': ['merci'],
    'de': ['danke'],
  },
  'teaser': 'Where is Bo?',
  'sticker': 'cloud',
  'scene': 'day-016.webp',
  'sceneAlt':
    'A house in a storm: the door blown open, a tree bending in the wind, and a flash of lightning.',
};
