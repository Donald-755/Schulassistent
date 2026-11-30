// Stammdaten Kaiser-Karls-Gymnasium Aachen
// Hinweis: Lehrkräfte bewusst nur mit Kürzel + Fächern (keine Namen).
// Namen o. Ä. können in der App ergänzt werden und bleiben privat (Gerät + eigener privater Gist).

const BASE = 'https://kaiser-karls-gymnasium.de/unterricht-und-co/unterrichtsfaecher/';

export const SUBJECTS = {
  D:  { name: 'Deutsch',                     color: '#FF7AB6', url: BASE + '187-deutsch16' },
  E:  { name: 'Englisch',                    color: '#5DA9FF', url: BASE + '288-englisch22' },
  F:  { name: 'Französisch',                 color: '#A78BFA', url: BASE + '69-franzoesisch' },
  L:  { name: 'Latein',                      color: '#E9C46A', url: BASE + '68-latein' },
  S:  { name: 'Spanisch',                    color: '#FF9F1C', url: BASE + '147-das-unterrichtsfach-spanisch' },
  IT: { name: 'Italienisch',                 color: '#7BD389', url: null },
  G:  { name: 'Griechisch',                  color: '#C3B1E1', url: null },
  H:  { name: 'Hebräisch',                   color: '#F4A261', url: BASE + '66-hebraeisch' },
  M:  { name: 'Mathematik',                  color: '#FFD23F', url: BASE + '153-mathematik' },
  BI: { name: 'Biologie',                    color: '#4ADE80', url: BASE + '338-biologie' },
  CH: { name: 'Chemie',                      color: '#3DDCD7', url: BASE + '137-chemie' },
  PH: { name: 'Physik',                      color: '#7DD3FC', url: BASE + '273-physik' },
  IF: { name: 'Informatik',                  color: '#B8F35D', url: BASE + '1119-informatik' },
  EK: { name: 'Erdkunde',                    color: '#A3E635', url: BASE + '404-erdkunde' },
  GE: { name: 'Geschichte',                  color: '#D4A373', url: BASE + '70-geschichte' },
  SW: { name: 'Sozialwissenschaften',        color: '#FDBA74', url: BASE + '166-sozialwissenschaften' },
  WP: { name: 'Wirtschaft-Politik',          color: '#FCA5A5', url: BASE + '165-politik' },
  PA: { name: 'Pädagogik',                   color: '#F9A8D4', url: BASE + '346-erziehungswissenschaft' },
  KR: { name: 'Kath. Religion',              color: '#C4B5FD', url: BASE + '203-katholische-religionslehre' },
  ER: { name: 'Ev. Religion',                color: '#93C5FD', url: BASE + '132-evangelische-religionslehre' },
  PL: { name: 'Philosophie',                 color: '#D8B4FE', url: BASE + '266-philosophie' },
  PP: { name: 'Praktische Philosophie',      color: '#E879F9', url: BASE + '263-praktische-philosophie' },
  MU: { name: 'Musik',                       color: '#FB7185', url: BASE + '433-musik' },
  KU: { name: 'Kunst',                       color: '#FDE047', url: BASE + '1901-kunst-neu' },
  SP: { name: 'Sport',                       color: '#FF5C5C', url: BASE + '485-sport' },
};

// Kürzel -> Fächer
export const TEACHERS = [
  ['ADM', 'D EK'], ['ADA', 'E M'], ['AX', 'BI M PA'], ['BAE', 'D ER'], ['BAR', 'E BI'],
  ['BAU', 'M PH S'], ['BAM', 'F S'], ['BDI', 'SP BI D'], ['BGW', 'D E'], ['BIE', 'MU S'],
  ['BOD', 'E GE'], ['BOE', 'M PH'], ['BSM', 'D E KU'], ['CLM', 'KU'], ['DT', 'L MU'],
  ['DOM', 'F D WP'], ['DOE', 'D KR MU'], ['FRD', 'CH M PH'], ['FRL', 'D SW'], ['FRG', 'F SP'],
  ['GAZ', 'E EK'], ['GLN', 'D GE'], ['GER', 'M PH'], ['GTN', 'E SP'], ['GOM', 'M SW'],
  ['GJA', 'E SW'], ['GRA', 'MU'], ['HAK', 'EK MU'], ['HEL', 'E GE'], ['HMN', 'D L S'],
  ['JAN', 'BI D'], ['JOP', 'BI E'], ['KFH', 'E GE'], ['KSL', 'E GE'], ['KIR', 'E SW'],
  ['KNO', 'ER L MU'], ['KON', 'BI E'], ['KB', 'D E'], ['KRA', 'D F'], ['KRL', 'M PH'],
  ['KRS', 'D KR'], ['KUC', 'D SP'], ['KUN', 'E GE'], ['LAS', 'D PA'], ['LAU', 'E F'],
  ['MAH', 'D SW'], ['MIL', 'D SW'], ['MTZ', 'E PP S'], ['MLR', ''], ['NEL', 'ER F H'],
  ['NEU', 'KU'], ['NIS', 'H L PL'], ['NÜS', 'BI D'], ['OL', 'M PH'], ['PAU', 'D KR'],
  ['PF', 'D E'], ['RZF', 'BI KR'], ['RCK', 'IF M'], ['RTG', 'EK L IF'], ['SAL', 'BI EK SP'],
  ['SCF', 'GE D'], ['SHO', 'CH GE M'], ['SIE', 'D E F'], ['SV', 'D KU'], ['STN', 'CH M'],
  ['STK', 'S SP'], ['STR', 'EK MU'], ['STE', 'D KU'], ['THI', 'BI CH'], ['VAE', 'M PH'],
  ['WGN', 'BI E'], ['WAG', 'M PH'], ['WAN', 'IF M PL'], ['WEI', 'F SP'], ['WDH', 'BI SP'],
  ['WED', 'D GE PA'], ['WEN', 'L PA'], ['WRN', 'F SP'], ['WIL', 'EK SP'], ['WRZ', 'KR PL'],
  ['WOL', 'E IF M'],
].map(([k, f]) => ({ id: k, subjects: f ? f.split(' ') : [] }));

// Stundenraster laut kaiser-karls-gymnasium.de/unterricht-und-co/stundenplaene
export const PERIODS = [
  { n: 1,  start: '08:00', end: '08:45' },
  { n: 2,  start: '08:50', end: '09:35' },
  { n: 3,  start: '09:50', end: '10:35', breakBefore: 'Pause' },
  { n: 4,  start: '10:40', end: '11:25' },
  { n: 5,  start: '11:40', end: '12:25', breakBefore: 'Pause' },
  { n: 6,  start: '12:30', end: '13:15' },
  { n: 7,  start: '14:00', end: '14:45', breakBefore: 'Mittagspause' },
  { n: 8,  start: '14:45', end: '15:30' },
  { n: 9,  start: '15:30', end: '16:15' },
  { n: 10, start: '16:15', end: '17:00' },
  { n: 11, start: '17:00', end: '17:45' },
];

export const PALETTE = [
  '#FFD23F', '#FF7AB6', '#5DA9FF', '#4ADE80', '#FF9F1C', '#A78BFA',
  '#3DDCD7', '#FF5C5C', '#B8F35D', '#FDE047', '#F9A8D4', '#D4A373',
];

export const LINKS = [
  { title: 'Vertretungsplan', url: 'https://kaiser-karls-gymnasium.de/service/vertreungsplanneu' },
  { title: 'Termine', url: 'https://kaiser-karls-gymnasium.de/kkg-aktiv/termine' },
  { title: 'Stundenpläne & Downloads', url: 'https://kaiser-karls-gymnasium.de/unterricht-und-co/stundenplaene' },
  { title: 'KKG Website', url: 'https://kaiser-karls-gymnasium.de' },
];

export const EXAM_TYPES = ['Klausur', 'Klassenarbeit', 'Test', 'Vokabeltest', 'Referat', 'Präsentation', 'Mündliche Prüfung'];
