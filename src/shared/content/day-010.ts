import type { DayContent } from '../types.ts';

export const day010: DayContent = {
  'day': 10,
  'arc': 'The Lost Recipe',
  'chapterTitle': 'The Garden',
  'recap': 'Tom found flour on the floor, and a small white cat.',
  'theme': 'In the garden',
  'vocab': [
    {
      'id': 'run',
      'en': 'to run',
      'pos': 'verb',
      'es': {
        'word': 'correr',
      },
      'fr': {
        'word': 'courir',
      },
      'de': {
        'word': 'rennen',
      },
    },
    {
      'id': 'garden',
      'en': 'garden',
      'pos': 'noun',
      'es': {
        'word': 'jardín',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'jardin',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Garten',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'tree',
      'en': 'tree',
      'pos': 'noun',
      'es': {
        'word': 'árbol',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'arbre',
        'article': "l'",
        'gender': 'm',
      },
      'de': {
        'word': 'Baum',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'jump',
      'en': 'to jump',
      'pos': 'verb',
      'es': {
        'word': 'saltar',
      },
      'fr': {
        'word': 'sauter',
      },
      'de': {
        'word': 'springen',
      },
    },
    {
      'id': 'paper',
      'en': 'paper',
      'pos': 'noun',
      'es': {
        'word': 'papel',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'papier',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Papier',
        'article': 'das',
        'gender': 'n',
      },
    },
  ],
  'chapter': {
    'en': [
      'The cat runs to the garden.',
      'Tom goes to the garden too.',
      'In the garden there is a big tree.',
      'The cat jumps into the tree.',
      'The cat has a paper.',
      'Is it the recipe?',
    ],
    'es': [
      'El gato {{run|corre}} al {{garden}}.',
      'Tom también va al jardín.',
      'En el jardín hay un {{tree}} grande.',
      'El gato {{jump|salta}} al árbol.',
      'El gato tiene un {{paper}}.',
      '¿Es la receta?',
    ],
    'fr': [
      'Le chat {{run|court}} au {{garden}}.',
      'Tom va aussi au jardin.',
      'Dans le jardin, il y a un grand {{tree}}.',
      "Le chat {{jump|saute}} dans l'arbre.",
      'Le chat a un {{paper}}.',
      "C'est la recette ?",
    ],
    'de': [
      'Die Katze {{run|rennt}} in den {{garden}}.',
      'Tom geht auch in den Garten.',
      'Im Garten steht ein großer {{tree}}.',
      'Die Katze {{jump|springt}} auf den Baum.',
      'Die Katze hat ein {{paper}}.',
      'Ist das das Rezept?',
    ],
  },
  'decoys': {
    'es': ['hola', 'tres'],
    'fr': ['salut', 'trois'],
    'de': ['hallo', 'drei'],
  },
  'teaser': 'What is on the paper?',
  'sticker': 'leaf',
  'scene': 'day-010.webp',
  'sceneAlt':
    'A garden with a big low-poly tree; a white cat sits on a branch holding a piece of paper.',
};
