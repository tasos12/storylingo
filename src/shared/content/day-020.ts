import type { DayContent } from '../types.ts';

export const day020: DayContent = {
  'day': 20,
  'arc': 'The Storm',
  'chapterTitle': 'Home',
  'recap': 'The kind neighbor brought Nora and Bo home in his car.',
  'theme': 'Safe at home',
  'vocab': [
    {
      'id': 'father',
      'en': 'father',
      'pos': 'noun',
      'es': {
        'word': 'padre',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'père',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Vater',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'bath',
      'en': 'bath',
      'pos': 'noun',
      'es': {
        'word': 'baño',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'bain',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Bad',
        'article': 'das',
        'gender': 'n',
      },
    },
    {
      'id': 'soup',
      'en': 'soup',
      'pos': 'noun',
      'es': {
        'word': 'sopa',
        'article': 'la',
        'gender': 'f',
      },
      'fr': {
        'word': 'soupe',
        'article': 'la',
        'gender': 'f',
      },
      'de': {
        'word': 'Suppe',
        'article': 'die',
        'gender': 'f',
      },
    },
    {
      'id': 'fire',
      'en': 'fire',
      'pos': 'noun',
      'es': {
        'word': 'fuego',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'feu',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Feuer',
        'article': 'das',
        'gender': 'n',
      },
    },
    {
      'id': 'sleep',
      'en': 'to sleep',
      'pos': 'verb',
      'es': {
        'word': 'dormir',
      },
      'fr': {
        'word': 'dormir',
      },
      'de': {
        'word': 'schlafen',
      },
    },
  ],
  'chapter': {
    'en': [
      "At home is Nora's father.",
      'Bo has a bath. It is warm.',
      'The father makes soup.',
      'The soup is very good.',
      'Bo is next to the fire.',
      'Bo sleeps.',
      'Outside, the rain stops.',
    ],
    'es': [
      'En casa está el {{father}} de Nora.',
      'Bo tiene un {{bath}} caliente.',
      'El padre hace {{soup}}.',
      'La sopa está muy buena.',
      'Bo está junto al {{fire}}.',
      'Bo {{sleep|duerme}}.',
      'Afuera, la lluvia para.',
    ],
    'fr': [
      'À la maison, il y a le {{father}} de Nora.',
      'Bo a un {{bath}} chaud.',
      'Le père fait de la {{soup}}.',
      'La soupe est très bonne.',
      'Bo est devant le {{fire}}.',
      'Bo {{sleep|dort}}.',
      "Dehors, la pluie s'arrête.",
    ],
    'de': [
      'Zu Hause ist der {{father}} von Nora.',
      'Bo hat ein {{bath}}. Es ist warm.',
      'Der Vater macht {{soup}}.',
      'Die Suppe ist sehr gut.',
      'Bo liegt am {{fire}}.',
      'Bo {{sleep|schläft}}.',
      'Draußen ist kein Regen mehr.',
    ],
  },
  'decoys': {
    'es': ['adiós', 'cuatro'],
    'fr': ['bonjour', 'quatre'],
    'de': ['tschüss', 'vier'],
  },
  'teaser': 'What will tomorrow bring?',
  'sticker': 'soup',
  'scene': 'day-020.webp',
  'sceneAlt':
    'A cosy living room: a glowing fireplace, a pot of soup and Bo asleep on a rug.',
};
