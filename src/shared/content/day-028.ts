import type { DayContent } from '../types.ts';

export const day028: DayContent = {
  'day': 28,
  'arc': 'The Birthday Cake',
  'chapterTitle': 'The Best Day',
  'recap': "At Eva's party there were balloons, a candle and a song.",
  'theme': 'A happy evening',
  'vocab': [
    {
      'id': 'piece',
      'en': 'piece',
      'pos': 'noun',
      'es': {
        'word': 'trozo',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'morceau',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Stück',
        'article': 'das',
        'gender': 'n',
      },
    },
    {
      'id': 'dance',
      'en': 'to dance',
      'pos': 'verb',
      'es': {
        'word': 'bailar',
      },
      'fr': {
        'word': 'danser',
      },
      'de': {
        'word': 'tanzen',
      },
    },
    {
      'id': 'moon',
      'en': 'moon',
      'pos': 'noun',
      'es': {
        'word': 'luna',
        'article': 'la',
        'gender': 'f',
      },
      'fr': {
        'word': 'lune',
        'article': 'la',
        'gender': 'f',
      },
      'de': {
        'word': 'Mond',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'star',
      'en': 'star',
      'pos': 'noun',
      'es': {
        'word': 'estrella',
        'article': 'la',
        'gender': 'f',
      },
      'fr': {
        'word': 'étoile',
        'article': "l'",
        'gender': 'f',
      },
      'de': {
        'word': 'Stern',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'best',
      'en': 'best',
      'pos': 'adj',
      'es': {
        'word': 'mejor',
      },
      'fr': {
        'word': 'meilleur',
      },
      'de': {
        'word': 'beste',
      },
    },
  ],
  'chapter': {
    'en': [
      'Everyone eats a piece of cake.',
      'Then they dance.',
      'It is late. Sara goes home.',
      'In the sky there is a big moon.',
      'And many stars.',
      'Sara smiles: "The best day!"',
    ],
    'es': [
      'Todos comen un {{piece}} de pastel.',
      'Luego {{dance|bailan}}.',
      'Es tarde. Sara va a casa.',
      'En el cielo hay una {{moon}} grande.',
      'Y muchas {{star|estrellas}}.',
      'Sara sonríe: «¡El {{best}} día!»',
    ],
    'fr': [
      'Ils mangent un {{piece}} de gâteau.',
      'Puis ils {{dance|dansent}}.',
      'Il est tard. Sara va à la maison.',
      'Dans le ciel, il y a une grande {{moon}}.',
      "Et beaucoup d'{{star|étoiles}}.",
      'Sara sourit : « Le {{best}} jour ! »',
    ],
    'de': [
      'Alle essen ein {{piece}} Kuchen.',
      'Dann {{dance}} sie.',
      'Es ist spät. Sara geht nach Hause.',
      'Am Himmel ist ein großer {{moon}}.',
      'Und viele {{star|Sterne}}.',
      'Sara lächelt: „Der {{best}} Tag!“',
    ],
  },
  'decoys': {
    'es': ['hola', 'dos'],
    'fr': ['salut', 'deux'],
    'de': ['hallo', 'zwei'],
  },
  'teaser': 'This story is over. Tomorrow, a new story begins!',
  'sticker': 'star',
  'scene': 'day-028.webp',
  'sceneAlt':
    'A quiet street at night under a big moon and many stars, with a happy Sara walking home.',
};
