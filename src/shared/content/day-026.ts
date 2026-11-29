import type { DayContent } from '../types.ts';

export const day026: DayContent = {
  'day': 26,
  'arc': 'The Birthday Cake',
  'chapterTitle': 'The Bus Again',
  'recap': 'Sara wanted to pay, but her wallet was gone.',
  'theme': 'Going back',
  'vocab': [
    {
      'id': 'stop',
      'en': 'bus stop',
      'pos': 'noun',
      'es': {
        'word': 'parada',
        'article': 'la',
        'gender': 'f',
      },
      'fr': {
        'word': 'arrêt',
        'article': "l'",
        'gender': 'm',
      },
      'de': {
        'word': 'Haltestelle',
        'article': 'die',
        'gender': 'f',
      },
    },
    {
      'id': 'driver',
      'en': 'driver',
      'pos': 'noun',
      'es': {
        'word': 'conductor',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'chauffeur',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Fahrer',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'kind',
      'en': 'kind',
      'pos': 'adj',
      'es': {
        'word': 'amable',
      },
      'fr': {
        'word': 'gentil',
      },
      'de': {
        'word': 'nett',
      },
    },
    {
      'id': 'seat',
      'en': 'seat',
      'pos': 'noun',
      'es': {
        'word': 'asiento',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'siège',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Sitz',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'give',
      'en': 'to give',
      'pos': 'verb',
      'es': {
        'word': 'dar',
      },
      'fr': {
        'word': 'donner',
      },
      'de': {
        'word': 'geben',
      },
    },
  ],
  'chapter': {
    'en': [
      'Now Sara knows: the wallet is on the bus!',
      'She runs to the bus stop.',
      'The bus is there. The driver is kind.',
      'The wallet is on a seat.',
      'The driver gives Sara the wallet.',
      '"Thank you!" says Sara.',
    ],
    'es': [
      'Ahora Sara sabe: ¡la cartera está en el autobús!',
      'Corre a la {{stop}}.',
      'El autobús está allí. El {{driver}} es {{kind}}.',
      'La cartera está en un {{seat}}.',
      'El conductor le {{give|da}} la cartera a Sara.',
      '«¡Gracias!», dice Sara.',
    ],
    'fr': [
      'Maintenant Sara sait : le portefeuille est dans le bus !',
      "Elle court à l'{{stop}}.",
      'Le bus est là. Le {{driver}} est {{kind}}.',
      'Le portefeuille est sur un {{seat}}.',
      'Le chauffeur {{give|donne}} le portefeuille à Sara.',
      '« Merci ! », dit Sara.',
    ],
    'de': [
      'Jetzt weiß Sara: Der Geldbeutel ist im Bus!',
      'Sie rennt zur {{stop}}.',
      'Der Bus ist da. Der {{driver}} ist {{kind}}.',
      'Der Geldbeutel liegt auf einem {{seat}}.',
      'Der Fahrer {{give|gibt}} Sara den Geldbeutel.',
      '„Danke!“, sagt Sara.',
    ],
  },
  'decoys': {
    'es': ['hola', 'ocho'],
    'fr': ['salut', 'huit'],
    'de': ['hallo', 'acht'],
  },
  'teaser': "Will Sara get to Eva's party?",
  'sticker': 'bus',
  'scene': 'day-026.webp',
  'sceneAlt':
    'Inside a city bus: rows of seats, and a wallet lying on one of them.',
};
