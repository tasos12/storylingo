import type { DayContent } from '../types.ts';

export const day017: DayContent = {
  'day': 17,
  'arc': 'The Storm',
  'chapterTitle': 'The Park',
  'recap': "In the storm, Bo ran outside. Nora can't find him.",
  'theme': 'Looking for Bo',
  'vocab': [
    {
      'id': 'coat',
      'en': 'coat',
      'pos': 'noun',
      'es': {
        'word': 'abrigo',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'manteau',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Mantel',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'umbrella',
      'en': 'umbrella',
      'pos': 'noun',
      'es': {
        'word': 'paraguas',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'parapluie',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Regenschirm',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'wet',
      'en': 'wet',
      'pos': 'adj',
      'es': {
        'word': 'mojado',
      },
      'fr': {
        'word': 'mouillé',
      },
      'de': {
        'word': 'nass',
      },
    },
    {
      'id': 'park',
      'en': 'park',
      'pos': 'noun',
      'es': {
        'word': 'parque',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'parc',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Park',
        'article': 'der',
        'gender': 'm',
      },
    },
    {
      'id': 'neighbor',
      'en': 'neighbor',
      'pos': 'noun',
      'es': {
        'word': 'vecino',
        'article': 'el',
        'gender': 'm',
      },
      'fr': {
        'word': 'voisin',
        'article': 'le',
        'gender': 'm',
      },
      'de': {
        'word': 'Nachbar',
        'article': 'der',
        'gender': 'm',
      },
    },
  ],
  'chapter': {
    'en': [
      'Nora takes her coat and an umbrella.',
      'The street is very wet.',
      'Nora looks for Bo in the park.',
      'He is not in the park.',
      'A neighbor says: "I see a dog."',
      '"He is near the water."',
    ],
    'es': [
      'Nora toma su {{coat}} y un {{umbrella}}.',
      'La calle está muy {{wet|mojada}}.',
      'Nora busca a Bo en el {{park}}.',
      'No está en el parque.',
      'Un {{neighbor}} dice: «Veo un perro».',
      '«Está cerca del agua».',
    ],
    'fr': [
      'Nora prend son {{coat}} et un {{umbrella}}.',
      'La rue est très {{wet|mouillée}}.',
      'Nora cherche Bo dans le {{park}}.',
      "Il n'est pas dans le parc.",
      'Un {{neighbor}} dit : « Je vois un chien. »',
      "« Il est près de l'eau. »",
    ],
    'de': [
      'Nora nimmt ihren {{coat}} und einen {{umbrella}}.',
      'Die Straße ist sehr {{wet}}.',
      'Nora sucht Bo im {{park}}.',
      'Er ist nicht im Park.',
      'Ein {{neighbor}} sagt: „Ich sehe einen Hund.“',
      '„Er ist nah am Wasser.“',
    ],
  },
  'decoys': {
    'es': ['hola', 'siete'],
    'fr': ['salut', 'sept'],
    'de': ['hallo', 'sieben'],
  },
  'teaser': 'Is Bo near the water?',
  'sticker': 'umbrella',
  'scene': 'day-017.webp',
  'sceneAlt':
    'A rainy park with a bench, a street lamp, puddles and an open red umbrella.',
};
