import type { DayContent } from '../types.ts';

export const day014: DayContent = {
  'day': 14,
  'arc': 'The Lost Recipe',
  'chapterTitle': 'The Recipe',
  'recap': "The key was on the cat's collar, a gift from grandmother.",
  'theme': 'Baking together',
  'vocab': [
    {
      'id': 'together',
      'en': 'together',
      'pos': 'adv',
      'es': {
        'word': 'juntos',
      },
      'fr': {
        'word': 'ensemble',
      },
      'de': {
        'word': 'zusammen',
      },
    },
    {
      'id': 'oven',
      'en': 'oven',
      'pos': 'noun',
      'es': {
        'word': 'horno',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'four',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Ofen',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'smell',
      'en': 'smell',
      'pos': 'noun',
      'es': {
        'word': 'olor',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'odeur',
        'article': "l'",
        'gender': 'f',
      },
      'de': {
        'word': 'Geruch',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'warm',
      'en': 'warm',
      'pos': 'adj',
      'es': {
        'word': 'caliente',
      },
      'fr': {
        'word': 'chaud',
      },
      'de': {
        'word': 'warm',
      },
    },
    {
      'id': 'eat',
      'en': 'to eat',
      'pos': 'verb',
      'es': {
        'word': 'comer',
      },
      'fr': {
        'word': 'manger',
      },
      'de': {
        'word': 'essen',
      },
    },
  ],
  'chapter': {
    'en': [
      'In the box is the recipe.',
      'Tom goes to the bakery with the recipe.',
      'Lena is very happy.',
      'They make bread together.',
      'The bread is in the oven.',
      'The kitchen has a good smell.',
      'The bread is warm.',
      'Tom and the cat eat bread.',
    ],
    'es': [
      'En la caja está la receta.',
      'Tom va a la panadería con la receta.',
      'Lena está muy feliz.',
      'Hacen pan {{together}}.',
      'El pan está en el {{oven}}.',
      'La cocina tiene un buen {{smell}}.',
      'El pan está {{warm}}.',
      'Tom y el gato {{eat|comen}} pan.',
    ],
    'fr': [
      'Dans la boîte, il y a la recette.',
      'Tom va à la boulangerie avec la recette.',
      'Lena est très heureuse.',
      'Ils font du pain {{together}}.',
      'Le pain est dans le {{oven}}.',
      'La cuisine a une bonne {{smell}}.',
      'Le pain est {{warm}}.',
      'Tom et le chat {{eat|mangent}} du pain.',
    ],
    'de': [
      'In der Kiste liegt das Rezept.',
      'Tom geht mit dem Rezept in die Bäckerei.',
      'Lena ist sehr glücklich.',
      'Sie machen {{together}} Brot.',
      'Das Brot ist im {{oven}}.',
      'Die Küche hat einen guten {{smell}}.',
      'Das Brot ist {{warm}}.',
      'Tom und die Katze {{eat}} Brot.',
    ],
  },
  'decoys': {
    'es': ['hola', 'ocho'],
    'fr': ['salut', 'huit'],
    'de': ['hallo', 'acht'],
  },
  'teaser': 'This story is over. Tomorrow, a new story begins!',
  'sticker': 'mug',
  'scene': 'day-014.webp',
  'sceneAlt':
    'A warm bakery kitchen: a glowing oven, fresh bread on the counter, Lena, Tom and the white cat.',
};
