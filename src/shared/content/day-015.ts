import type { DayContent } from '../types.ts';

export const day015: DayContent = {
  'day': 15,
  'arc': 'The Storm',
  'chapterTitle': 'The Dog',
  'recap': 'A new story begins today.',
  'theme': 'A grey day',
  'vocab': [
    {
      'id': 'dog',
      'en': 'dog',
      'pos': 'noun',
      'es': {
        'word': 'perro',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'chien',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Hund',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'play',
      'en': 'to play',
      'pos': 'verb',
      'es': {
        'word': 'jugar',
      },
      'fr': {
        'word': 'jouer',
      },
      'de': {
        'word': 'spielen',
      },
    },
    {
      'id': 'sky',
      'en': 'sky',
      'pos': 'noun',
      'es': {
        'word': 'cielo',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'ciel',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Himmel',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'grey',
      'en': 'grey',
      'pos': 'adj',
      'es': {
        'word': 'gris',
      },
      'fr': {
        'word': 'gris',
      },
      'de': {
        'word': 'grau',
      },
    },
    {
      'id': 'rain',
      'en': 'rain',
      'pos': 'noun',
      'es': {
        'word': 'lluvia',
        'article': 'la',
        'gender': 'f',
      },
      'fr': {
        'word': 'pluie',
        'article': 'la',
        'gender': 'f',
      },
      'de': {
        'word': 'Regen',
        'article': 'der',
        'gender': 'm',
      },
    },
  ],
  'chapter': {
    'en': [
      'Nora has a small dog.',
      'His name is Bo.',
      'They play in the garden.',
      'The sky is grey.',
      'Then the rain comes.',
      'Bo is afraid.',
    ],
    'es': [
      'Nora tiene un {{dog}} pequeño.',
      'Su nombre es Bo.',
      '{{play|Juegan}} en el jardín.',
      'El {{sky}} está {{grey}}.',
      'Luego viene la {{rain}}.',
      'Bo tiene miedo.',
    ],
    'fr': [
      'Nora a un petit {{dog}}.',
      'Son nom est Bo.',
      'Ils {{play|jouent}} dans le jardin.',
      'Le {{sky}} est {{grey}}.',
      'Puis la {{rain}} arrive.',
      'Bo a peur.',
    ],
    'de': [
      'Nora hat einen kleinen {{dog}}.',
      'Sein Name ist Bo.',
      'Sie {{play}} im Garten.',
      'Der {{sky}} ist {{grey}}.',
      'Dann kommt der {{rain}}.',
      'Bo hat Angst.',
    ],
  },
  'decoys': {
    'es': ['adiós'],
    'fr': ['bonjour'],
    'de': ['tschüss'],
  },
  'teaser': 'Where will Bo go in the storm?',
  'sticker': 'bone',
  'scene': 'day-015.webp',
  'sceneAlt':
    'A garden under grey clouds, with a small brown dog next to its doghouse and the first drops of rain.',
};
