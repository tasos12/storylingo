import type { DayContent } from '../types.ts';

export const day024: DayContent = {
  'day': 24,
  'arc': 'The Birthday Cake',
  'chapterTitle': 'The Cake Shop',
  'recap': 'The city is big and loud. Sara has one hour before the bus.',
  'theme': 'Choosing a cake',
  'vocab': [
    {
      'id': 'chocolate',
      'en': 'chocolate',
      'pos': 'noun',
      'es': {
        'word': 'chocolate',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'chocolat',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Schokolade',
        'article': 'die',
        'gender': 'f',
      },
    },
    {
      'id': 'strawberry',
      'en': 'strawberry',
      'pos': 'noun',
      'es': {
        'word': 'fresa',
        'article': 'la',
        'gender': 'f',
      },
      'fr': {
        'word': 'fraise',
        'article': 'la',
        'gender': 'f',
      },
      'de': {
        'word': 'Erdbeere',
        'article': 'die',
        'gender': 'f',
      },
    },
    {
      'id': 'sweet',
      'en': 'sweet',
      'pos': 'adj',
      'es': {
        'word': 'dulce',
      },
      'fr': {
        'word': 'sucré',
      },
      'de': {
        'word': 'süß',
      },
    },
    {
      'id': 'expensive',
      'en': 'expensive',
      'pos': 'adj',
      'es': {
        'word': 'caro',
      },
      'fr': {
        'word': 'cher',
      },
      'de': {
        'word': 'teuer',
      },
    },
    {
      'id': 'buy',
      'en': 'to buy',
      'pos': 'verb',
      'es': {
        'word': 'comprar',
      },
      'fr': {
        'word': 'acheter',
      },
      'de': {
        'word': 'kaufen',
      },
    },
  ],
  'chapter': {
    'en': [
      'Sara is at the shop.',
      'There is a chocolate cake.',
      'And a cake with strawberries.',
      'The strawberry cake is very sweet.',
      'But it is expensive.',
      'Sara buys the chocolate cake.',
    ],
    'es': [
      'Sara está en la tienda.',
      'Hay un pastel de {{chocolate}}.',
      'Y un pastel de {{strawberry|fresas}}.',
      'El pastel de fresas es muy {{sweet}}.',
      'Pero es {{expensive}}.',
      'Sara {{buy|compra}} el pastel de chocolate.',
    ],
    'fr': [
      'Sara est au magasin.',
      'Il y a un gâteau au {{chocolate}}.',
      'Et un gâteau aux {{strawberry|fraises}}.',
      'Le gâteau aux fraises est très {{sweet}}.',
      'Mais il est {{expensive}}.',
      'Sara {{buy|achète}} le gâteau au chocolat.',
    ],
    'de': [
      'Sara ist im Geschäft.',
      'Es gibt einen Kuchen mit {{chocolate}}.',
      'Und einen Kuchen mit {{strawberry|Erdbeeren}}.',
      'Der Kuchen mit Erdbeeren ist sehr {{sweet}}.',
      'Aber er ist {{expensive}}.',
      'Sara {{buy|kauft}} den Kuchen mit Schokolade.',
    ],
  },
  'decoys': {
    'es': ['hola', 'adiós'],
    'fr': ['salut', 'bonjour'],
    'de': ['hallo', 'tschüss'],
  },
  'teaser': "Where is Sara's wallet?",
  'sticker': 'strawberry',
  'scene': 'day-024.webp',
  'sceneAlt':
    'A cake shop counter with a chocolate cake and a strawberry cake under glass.',
};
