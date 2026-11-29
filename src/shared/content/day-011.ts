import type { DayContent } from '../types.ts';

export const day011: DayContent = {
  'day': 11,
  'arc': 'The Lost Recipe',
  'chapterTitle': 'The Secret',
  'recap': 'Tom followed the cat into the garden. It had a piece of paper.',
  'theme': 'A note from grandmother',
  'vocab': [
    {
      'id': 'write',
      'en': 'to write',
      'pos': 'verb',
      'es': {
        'word': 'escribir',
      },
      'fr': {
        'word': 'écrire',
      },
      'de': {
        'word': 'schreiben',
      },
    },
    {
      'id': 'secret',
      'en': 'secret',
      'pos': 'noun',
      'es': {
        'word': 'secreto',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'secret',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Geheimnis',
        'article': 'das',
        'gender': 'n',
      },
    },
    {
      'id': 'box',
      'en': 'box',
      'pos': 'noun',
      'es': {
        'word': 'caja',
        'article': 'la',
        'gender': 'f',
      },
      'fr': {
        'word': 'boîte',
        'article': 'la',
        'gender': 'f',
      },
      'de': {
        'word': 'Kiste',
        'article': 'die',
        'gender': 'f',
      },
    },
    {
      'id': 'bed',
      'en': 'bed',
      'pos': 'noun',
      'es': {
        'word': 'cama',
        'article': 'la',
        'gender': 'f',
      },
      'fr': {
        'word': 'lit',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Bett',
        'article': 'das',
        'gender': 'n',
      },
    },
    {
      'id': 'room',
      'en': 'room',
      'pos': 'noun',
      'es': {
        'word': 'habitación',
        'article': 'la',
        'gender': 'f',
      },
      'fr': {
        'word': 'chambre',
        'article': 'la',
        'gender': 'f',
      },
      'de': {
        'word': 'Zimmer',
        'article': 'das',
        'gender': 'n',
      },
    },
  ],
  'chapter': {
    'en': [
      'On the paper, grandmother writes:',
      '"My recipe is a secret."',
      '"It is in a box."',
      '"The box is under my bed."',
      '"My bed is in the blue room."',
      'Tom runs to the house.',
    ],
    'es': [
      'En el papel, la abuela {{write|escribe}}:',
      '«Mi receta es un {{secret}}».',
      '«Está en una {{box}}».',
      '«La caja está debajo de mi {{bed}}».',
      '«Mi cama está en la {{room}} azul».',
      'Tom corre a la casa.',
    ],
    'fr': [
      'Sur le papier, grand-mère {{write|écrit}} :',
      '« Ma recette est un {{secret}}. »',
      '« Elle est dans une {{box}}. »',
      '« La boîte est sous mon {{bed}}. »',
      '« Mon lit est dans la {{room}} bleue. »',
      'Tom court à la maison.',
    ],
    'de': [
      'Auf dem Papier {{write|schreibt}} Oma:',
      '„Mein Rezept ist ein {{secret}}.“',
      '„Es ist in einer {{box}}.“',
      '„Die Kiste ist unter meinem {{bed}}.“',
      '„Mein Bett ist im blauen {{room}}.“',
      'Tom rennt zum Haus.',
    ],
  },
  'decoys': {
    'es': ['dos', 'adiós'],
    'fr': ['deux', 'bonjour'],
    'de': ['zwei', 'tschüss'],
  },
  'teaser': 'Can Tom find the blue room?',
  'sticker': 'scroll',
  'scene': 'day-011.webp',
  'sceneAlt':
    "Grandmother's handwritten note on a wooden table, next to her glasses and a pen.",
};
