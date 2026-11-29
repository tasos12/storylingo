import type { DayContent } from '../types.ts';

export const day008: DayContent = {
  'day': 8,
  'arc': 'The Lost Recipe',
  'chapterTitle': 'The Bakery',
  'recap': 'A new story begins today.',
  'theme': 'In the bakery',
  'vocab': [
    {
      'id': 'bakery',
      'en': 'bakery',
      'pos': 'noun',
      'es': {
        'word': 'panadería',
        'article': 'la',
        'gender': 'f',
      },
      'fr': {
        'word': 'boulangerie',
        'article': 'la',
        'gender': 'f',
      },
      'de': {
        'word': 'Bäckerei',
        'article': 'die',
        'gender': 'f',
      },
    },
    {
      'id': 'bread',
      'en': 'bread',
      'pos': 'noun',
      'es': {
        'word': 'pan',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'pain',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Brot',
        'article': 'das',
        'gender': 'n',
      },
    },
    {
      'id': 'recipe',
      'en': 'recipe',
      'pos': 'noun',
      'es': {
        'word': 'receta',
        'article': 'la',
        'gender': 'f',
      },
      'fr': {
        'word': 'recette',
        'article': 'la',
        'gender': 'f',
      },
      'de': {
        'word': 'Rezept',
        'article': 'das',
        'gender': 'n',
      },
    },
    {
      'id': 'grandmother',
      'en': 'grandmother',
      'pos': 'noun',
      'es': {
        'word': 'abuela',
        'article': 'la',
        'gender': 'f',
      },
      'fr': {
        'word': 'grand-mère',
        'article': 'la',
        'gender': 'f',
      },
      'de': {
        'word': 'Oma',
        'article': 'die',
        'gender': 'f',
      },
    },
    {
      'id': 'kitchen',
      'en': 'kitchen',
      'pos': 'noun',
      'es': {
        'word': 'cocina',
        'article': 'la',
        'gender': 'f',
      },
      'fr': {
        'word': 'cuisine',
        'article': 'la',
        'gender': 'f',
      },
      'de': {
        'word': 'Küche',
        'article': 'die',
        'gender': 'f',
      },
    },
  ],
  'chapter': {
    'en': [
      'Lena has a small bakery.',
      'She makes bread every day.',
      'The bread is very good.',
      "It is her grandmother's recipe.",
      'The recipe is in the kitchen.',
      'But the recipe is not there!',
    ],
    'es': [
      'Lena tiene una {{bakery}} pequeña.',
      'Hace {{bread}} cada día.',
      'El pan es muy bueno.',
      'Es la {{recipe}} de su {{grandmother}}.',
      'La receta está en la {{kitchen}}.',
      '¡Pero la receta no está!',
    ],
    'fr': [
      'Lena a une petite {{bakery}}.',
      'Elle fait du {{bread}} chaque jour.',
      'Le pain est très bon.',
      "C'est la {{recipe}} de sa {{grandmother}}.",
      'La recette est dans la {{kitchen}}.',
      "Mais la recette n'est pas là !",
    ],
    'de': [
      'Lena hat eine kleine {{bakery}}.',
      'Sie macht jeden Tag {{bread}}.',
      'Das Brot ist sehr gut.',
      'Es ist das {{recipe}} von ihrer {{grandmother}}.',
      'Das Rezept ist in der {{kitchen}}.',
      'Aber das Rezept ist nicht da!',
    ],
  },
  'decoys': {
    'es': ['hola'],
    'fr': ['salut'],
    'de': ['hallo'],
  },
  'teaser': 'Who took the recipe?',
  'sticker': 'bread',
  'scene': 'day-008.webp',
  'sceneAlt':
    'A small low-poly bakery with a striped awning and loaves of bread in the window.',
};
