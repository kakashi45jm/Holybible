import { BOOK_BY_ABBREV } from './bibleMetadata';
import type { BibleTranslation } from '../types/holyWord';

export interface TranslationMeta {
  id: BibleTranslation;
  shortLabel: string;
  name: string;
  language: string;
  subtitle: string;
  licenseNote: string;
}

export const BIBLE_TRANSLATIONS: TranslationMeta[] = [
  {
    id: 'kjv',
    shortLabel: 'KJV',
    name: 'King James Version',
    language: 'English',
    subtitle: 'King James Version · English',
    licenseNote: 'Public Domain',
  },
  {
    id: 'bbe',
    shortLabel: 'BBE',
    name: 'Bible in Basic English',
    language: 'English',
    subtitle: 'Bible in Basic English · English',
    licenseNote: 'Public Domain',
  },
  {
    id: 'tgl',
    shortLabel: 'TGL',
    name: 'Tagalog (Banal na Bibliya)',
    language: 'Tagalog',
    subtitle: 'Normal Everyday Tagalog · CC BY-SA 4.0',
    licenseNote: 'Tagalog Unlocked Literal Bible (Door43) · CC BY-SA 4.0',
  },
];

export const TRANSLATION_BY_ID: Record<BibleTranslation, TranslationMeta> = {
  kjv: BIBLE_TRANSLATIONS[0],
  bbe: BIBLE_TRANSLATIONS[1],
  tgl: BIBLE_TRANSLATIONS[2],
};

export const TAGALOG_BOOK_NAMES: Record<string, string> = {
  gn: 'Genesis',
  ex: 'Exodo',
  lv: 'Levitico',
  nm: 'Mga Bilang',
  dt: 'Deuteronomio',
  js: 'Josue',
  jz: 'Mga Hukom',
  rt: 'Ruth',
  '1sm': '1 Samuel',
  '2sm': '2 Samuel',
  '1rs': '1 Mga Hari',
  '2rs': '2 Mga Hari',
  '1cr': '1 Mga Cronica',
  '2cr': '2 Mga Cronica',
  ed: 'Ezra',
  ne: 'Nehemias',
  et: 'Ester',
  job: 'Job',
  sl: 'Mga Awit',
  pv: 'Mga Kawikaan',
  ec: 'Eclesiastes',
  ct: 'Awit ni Solomon',
  is: 'Isaias',
  jr: 'Jeremias',
  lm: 'Mga Panaghoy',
  ez: 'Ezekiel',
  dn: 'Daniel',
  os: 'Oseas',
  jl: 'Joel',
  am: 'Amos',
  ob: 'Obadias',
  jn: 'Jonas',
  mq: 'Mikas',
  na: 'Nahum',
  hc: 'Habakuk',
  sf: 'Zefanias',
  ag: 'Hagai',
  zc: 'Zacarias',
  ml: 'Malakias',
  mt: 'Mateo',
  mc: 'Marcos',
  lc: 'Lucas',
  jo: 'Juan',
  atos: 'Mga Gawa',
  rm: 'Mga Taga-Roma',
  '1co': '1 Mga Taga-Corinto',
  '2co': '2 Mga Taga-Corinto',
  gl: 'Mga Taga-Galacia',
  ef: 'Mga Taga-Efeso',
  fp: 'Mga Taga-Filipos',
  cl: 'Mga Taga-Colosas',
  '1ts': '1 Mga Taga-Tesalonica',
  '2ts': '2 Mga Taga-Tesalonica',
  '1tm': '1 Timoteo',
  '2tm': '2 Timoteo',
  tt: 'Tito',
  fm: 'Filemon',
  hb: 'Mga Hebreo',
  tg: 'Santiago',
  '1pe': '1 Pedro',
  '2pe': '2 Pedro',
  '1jo': '1 Juan',
  '2jo': '2 Juan',
  '3jo': '3 Juan',
  jd: 'Judas',
  ap: 'Pahayag',
};

export function getBookDisplayName(abbrev: string, translation: BibleTranslation): string {
  const key = abbrev.toLowerCase();
  if (translation === 'tgl' && TAGALOG_BOOK_NAMES[key]) {
    return TAGALOG_BOOK_NAMES[key];
  }
  return BOOK_BY_ABBREV[key]?.name || abbrev.toUpperCase();
}
