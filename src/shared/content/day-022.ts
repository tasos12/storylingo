import type { DayContent } from '../types.ts';

export const day022: DayContent = {
  'day': 22,
  'arc': 'The Birthday Cake',
  'chapterTitle': 'The Birthday',
  'recap': 'A new story begins today.',
  'theme': 'A plan',
  'vocab': [
    {
      'id': 'birthday',
      'en': 'birthday',
      'pos': 'noun',
      'es': {
        'word': 'cumpleaños',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'anniversaire',
        'article': "l'",
        'gender': 'm',
      },
      'de': {
        'word': 'Geburtstag',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'cake',
      'en': 'cake',
      'pos': 'noun',
      'es': {
        'word': 'pastel',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'gâteau',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Kuchen',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'money',
      'en': 'money',
      'pos': 'noun',
      'es': {
        'word': 'dinero',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'argent',
        'article': "l'",
        'gender': 'm',
      },
      'de': {
        'word': 'Geld',
        'article': 'das',
        'gender': 'n',
      },
    },
    {
      'id': 'shop',
      'en': 'shop',
      'pos': 'noun',
      'es': {
        'word': 'tienda',
        'article': 'la',
        'gender': 'f',
      },
      'fr': {
        'word': 'magasin',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Geschäft',
        'article': 'das',
        'gender': 'n',
      },
    },
    {
      'id': 'bus',
      'en': 'bus',
      'pos': 'noun',
      'es': {
        'word': 'autobús',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'bus',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Bus',
        'article': 'der',
        'gender': 'm',
      },
    },
  ],
  'chapter': {
    'en': [
      "Tomorrow is Eva's birthday.",
      'Sara wants a cake for her.',
      'She has a little money.',
      'The shop is in the city.',
      'Sara takes the bus.',
    ],
    'es': [
      'Mañana es el {{birthday}} de Eva.',
      'Sara quiere un {{cake}} para ella.',
      'Tiene un poco de {{money}}.',
      'La {{shop}} está en la ciudad.',
      'Sara toma el {{bus}}.',
    ],
    'fr': [
      "Demain, c'est l'{{birthday}} d'Eva.",
      'Sara veut un {{cake}} pour elle.',
      "Elle a un peu d'{{money}}.",
      'Le {{shop}} est en ville.',
      'Sara prend le {{bus}}.',
    ],
    'de': [
      'Morgen hat Eva {{birthday}}.',
      'Sara will einen {{cake}} für sie.',
      'Sie hat ein bisschen {{money}}.',
      'Das {{shop}} ist in der Stadt.',
      'Sara nimmt den {{bus}}.',
    ],
  },
  'decoys': {
    'es': ['adiós'],
    'fr': ['bonjour'],
    'de': ['tschüss'],
  },
  'teaser': 'What will Sara find in the city?',
  'sticker': 'cake',
  'scene': 'day-022.webp',
  'sceneAlt': 'A bus stop on a sunny street, with a red city bus arriving.',
};
