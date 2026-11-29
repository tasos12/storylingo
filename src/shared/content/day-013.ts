import type { DayContent } from '../types.ts';

export const day013: DayContent = {
  'day': 13,
  'arc': 'The Lost Recipe',
  'chapterTitle': 'The Collar',
  'recap': 'Tom found the heavy box, but it is closed.',
  'theme': 'A clever cat',
  'vocab': [
    {
      'id': 'collar',
      'en': 'collar',
      'pos': 'noun',
      'es': {
        'word': 'collar',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'collier',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Halsband',
        'article': 'das',
        'gender': 'n',
      },
    },
    {
      'id': 'neck',
      'en': 'neck',
      'pos': 'noun',
      'es': {
        'word': 'cuello',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'cou',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Hals',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'gift',
      'en': 'gift',
      'pos': 'noun',
      'es': {
        'word': 'regalo',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'cadeau',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Geschenk',
        'article': 'das',
        'gender': 'n',
      },
    },
    {
      'id': 'smart',
      'en': 'smart',
      'pos': 'adj',
      'es': {
        'word': 'listo',
      },
      'fr': {
        'word': 'malin',
      },
      'de': {
        'word': 'klug',
      },
    },
    {
      'id': 'laugh',
      'en': 'to laugh',
      'pos': 'verb',
      'es': {
        'word': 'reír',
      },
      'fr': {
        'word': 'rire',
      },
      'de': {
        'word': 'lachen',
      },
    },
  ],
  'chapter': {
    'en': [
      'The white cat comes into the room.',
      'The cat has a collar on its neck.',
      'On the collar there is a small key.',
      'It is a gift from grandmother.',
      'The cat is very smart.',
      'Tom laughs and opens the box.',
    ],
    'es': [
      'El gato blanco viene a la habitación.',
      'El gato tiene un {{collar}} en el {{neck}}.',
      'En el collar hay una llave pequeña.',
      'Es un {{gift}} de la abuela.',
      'El gato es muy {{smart|listo}}.',
      'Tom {{laugh|ríe}} y abre la caja.',
    ],
    'fr': [
      'Le chat blanc vient dans la chambre.',
      'Le chat a un {{collar}} au {{neck}}.',
      'Sur le collier, il y a une petite clé.',
      "C'est un {{gift}} de grand-mère.",
      'Le chat est très {{smart}}.',
      'Tom {{laugh|rit}} et ouvre la boîte.',
    ],
    'de': [
      'Die weiße Katze kommt ins Zimmer.',
      'Die Katze hat ein {{collar}} am {{neck}}.',
      'Am Halsband ist ein kleiner Schlüssel.',
      'Es ist ein {{gift}} von Oma.',
      'Die Katze ist sehr {{smart}}.',
      'Tom {{laugh|lacht}} und öffnet die Kiste.',
    ],
  },
  'decoys': {
    'es': ['adiós', 'seis'],
    'fr': ['bonjour', 'six'],
    'de': ['tschüss', 'sechs'],
  },
  'teaser': "What is in grandmother's box?",
  'sticker': 'bell',
  'scene': 'day-013.webp',
  'sceneAlt':
    'The white cat on a rug, a small golden key hanging from its red collar.',
};
