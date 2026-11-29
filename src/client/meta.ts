import type { Gender, Lang } from '../shared/types';

export const LANG_META: Record<
  Lang,
  { native: string; english: string; hello: string; code: string }
> = {
  es: { native: 'Español', english: 'Spanish', hello: '¡Hola!', code: 'ES' },
  fr: { native: 'Français', english: 'French', hello: 'Bonjour !', code: 'FR' },
  de: { native: 'Deutsch', english: 'German', hello: 'Hallo!', code: 'DE' },
};

const GENDER_TEXT: Record<Gender, string> = {
  m: 'text-masc',
  f: 'text-fem',
  n: 'text-neut',
};

export const genderTextClass = (gender: Gender | undefined) =>
  gender ? GENDER_TEXT[gender] : 'text-ink';
