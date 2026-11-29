import type { DayContent } from '../types.ts';

export const day025: DayContent = {
  'day': 25,
  'arc': 'The Birthday Cake',
  'chapterTitle': 'The Wallet',
  'recap': 'Sara chose a chocolate cake.',
  'theme': 'A problem',
  'vocab': [
    {
      'id': 'pay',
      'en': 'to pay',
      'pos': 'verb',
      'es': {
        'word': 'pagar',
      },
      'fr': {
        'word': 'payer',
      },
      'de': {
        'word': 'zahlen',
      },
    },
    {
      'id': 'bag',
      'en': 'bag',
      'pos': 'noun',
      'es': {
        'word': 'bolso',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'sac',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Tasche',
        'article': 'die',
        'gender': 'f',
      },
    },
    {
      'id': 'empty',
      'en': 'empty',
      'pos': 'adj',
      'es': {
        'word': 'vacío',
      },
      'fr': {
        'word': 'vide',
      },
      'de': {
        'word': 'leer',
      },
    },
    {
      'id': 'wallet',
      'en': 'wallet',
      'pos': 'noun',
      'es': {
        'word': 'cartera',
        'article': 'la',
        'gender': 'f',
      },
      'fr': {
        'word': 'portefeuille',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Geldbeutel',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'seller',
      'en': 'shop assistant',
      'pos': 'noun',
      'es': {
        'word': 'vendedora',
        'article': 'la',
        'gender': 'f',
      },
      'fr': {
        'word': 'vendeuse',
        'article': 'la',
        'gender': 'f',
      },
      'de': {
        'word': 'Verkäuferin',
        'article': 'die',
        'gender': 'f',
      },
    },
  ],
  'chapter': {
    'en': [
      'Sara wants to pay.',
      'She opens her bag.',
      'But the bag is empty!',
      'Where is her wallet?',
      'The shop assistant says: "You can wait here."',
      'Sara wants to think.',
    ],
    'es': [
      'Sara quiere {{pay}}.',
      'Abre su {{bag}}.',
      '¡Pero el bolso está {{empty}}!',
      '¿Dónde está su {{wallet}}?',
      'La {{seller}} dice: «Puedes esperar aquí».',
      'Sara quiere pensar.',
    ],
    'fr': [
      'Sara veut {{pay}}.',
      'Elle ouvre son {{bag}}.',
      'Mais le sac est {{empty}} !',
      'Où est son {{wallet}} ?',
      'La {{seller}} dit : « Tu peux attendre ici. »',
      'Sara veut réfléchir.',
    ],
    'de': [
      'Sara will {{pay}}.',
      'Sie öffnet ihre {{bag}}.',
      'Aber die Tasche ist {{empty}}!',
      'Wo ist ihr {{wallet}}?',
      'Die {{seller}} sagt: „Du kannst hier warten.“',
      'Sara will nachdenken.',
    ],
  },
  'decoys': {
    'es': ['hola', 'gracias'],
    'fr': ['salut', 'merci'],
    'de': ['hallo', 'danke'],
  },
  'teaser': 'Where did Sara lose her wallet?',
  'sticker': 'wallet',
  'scene': 'day-025.webp',
  'sceneAlt':
    'An open, empty handbag on the shop counter next to the boxed chocolate cake.',
};
