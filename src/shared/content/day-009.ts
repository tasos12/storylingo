import type { DayContent } from '../types.ts';

export const day009: DayContent = {
  'day': 9,
  'arc': 'The Lost Recipe',
  'chapterTitle': 'The White Cat',
  'recap': "Grandmother's bread recipe is gone from Lena's kitchen.",
  'theme': 'A small mystery',
  'vocab': [
    {
      'id': 'son',
      'en': 'son',
      'pos': 'noun',
      'es': {
        'word': 'hijo',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'fils',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Sohn',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'find',
      'en': 'to find',
      'pos': 'verb',
      'es': {
        'word': 'encontrar',
      },
      'fr': {
        'word': 'trouver',
      },
      'de': {
        'word': 'finden',
      },
    },
    {
      'id': 'flour',
      'en': 'flour',
      'pos': 'noun',
      'es': {
        'word': 'harina',
        'article': 'la',
        'gender': 'f',
      },
      'fr': {
        'word': 'farine',
        'article': 'la',
        'gender': 'f',
      },
      'de': {
        'word': 'Mehl',
        'article': 'das',
        'gender': 'n',
      },
    },
    {
      'id': 'floor',
      'en': 'floor',
      'pos': 'noun',
      'es': {
        'word': 'suelo',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'sol',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Boden',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'cat',
      'en': 'cat',
      'pos': 'noun',
      'es': {
        'word': 'gato',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'chat',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Katze',
        'article': 'die',
        'gender': 'f',
      },
    },
  ],
  'chapter': {
    'en': [
      "Tom is Lena's son.",
      'He wants to find the recipe.',
      'Tom sees flour.',
      'The flour is on the floor.',
      'A cat is in the flour!',
      'The cat is white now.',
      'Does the cat have the recipe?',
    ],
    'es': [
      'Tom es el {{son}} de Lena.',
      'Quiere {{find}} la receta.',
      'Tom ve {{flour}}.',
      'La harina está en el {{floor}}.',
      '¡Un {{cat}} está en la harina!',
      'El gato está blanco ahora.',
      '¿Tiene el gato la receta?',
    ],
    'fr': [
      'Tom est le {{son}} de Lena.',
      'Il veut {{find}} la recette.',
      'Tom voit de la {{flour}}.',
      'La farine est sur le {{floor}}.',
      'Un {{cat}} est dans la farine !',
      'Le chat est blanc maintenant.',
      'Le chat a la recette ?',
    ],
    'de': [
      'Tom ist der {{son}} von Lena.',
      'Er will das Rezept {{find}}.',
      'Tom sieht {{flour}}.',
      'Das Mehl ist auf dem {{floor}}.',
      'Eine {{cat}} ist im Mehl!',
      'Die Katze ist jetzt weiß.',
      'Hat die Katze das Rezept?',
    ],
  },
  'decoys': {
    'es': ['gracias'],
    'fr': ['merci'],
    'de': ['danke'],
  },
  'teaser': 'Where did the cat go?',
  'sticker': 'paw',
  'scene': 'day-009.webp',
  'sceneAlt':
    'A kitchen floor with a pile of spilled flour and a small white cat sitting in it.',
};
