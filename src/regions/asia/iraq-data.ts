/** Older assignments retained for saved routes. See docs/research/international for the December review. */
import krg from './iraq-krg-sources.json';

export const IRAQ_CODE_EVIDENCE = {
  federal2010: { title: 'Iraqi Gazette 4162, p. 54 · Instruction 2, published 30 August 2010, arts. 2, 8–13 and 24 · Arabic transcription', url: 'https://wiki.dorar-aliraq.net/iraqilaws/law/21317.html' },
  federalIndex: { title: 'Qanun IQ · Instruction 2 of 2009, issue or publication date 30 August 2010', url: 'https://laws.mohamyiq.com/summary/8b58f25f0144d9fa7fd1886c9345df08' },
  evMark: { title: 'Kurdistan24 · Erbil traffic spokesperson on the electric vehicle symbol, 5 August 2026', url: 'https://www.kurdistan24.net/ckb/story/930510' },
  chart: { title: 'NINA · governorate chart, 20 May 2022', url: 'https://ninanews.com/Website/News/Details?key=977300' },
  najaf: { title: 'Iraqi News Agency · Najaf pair 28 A 91581, 4 June 2024', url: 'https://ina.iq/ar/local/210189--.html' },
  erbil: { title: 'Kurdistan24 · 22 C 79770 at launch, 26 April 2022', url: 'https://www.kurdistan24.net/en/story/388135' },
  halabja: { title: 'Kurdistan24 · first Halabja presentation, 22 February 2024', url: 'https://www.kurdistan24.net/en/story/394089' },
  crosscheck: { title: 'Carzone Iraq · source comparison, 12 October 2026', url: 'https://www.carzonee.iq/ar/guides/arqam-alsayarat-almuhafazat-aliraq-rumuz-allawhat' },
};
export const IRAQ_CODE_NOTES = 'The 2022 NINA chart gives 30 for Najaf and 31 for Wasit. The June 2024 Najaf presentation shows 28 on both plates. Wasit remains disputed between 29 and 31. This editor retains 28 and 29 in the working set.';
export const IRAQ_SOURCES = [
  { title: 'Iraq: formats, classes and governorate-code table (Wikipedia; secondary)', url: 'https://en.wikipedia.org/wiki/Vehicle_registration_plates_of_Iraq' },
  { title: 'Rudaw: Erbil traffic spokesperson / KRG instructions, 25 April 2022', url: 'https://www.rudawarabia.net/arabic/kurdistan/250420224' },
  { title: 'Alsumaria: federal rollout, 2 June 2024', url: 'https://www.alsumaria.tv/news/localnews/490157/رموز-بدل-أسماء-المحافظات-اللوحات-المرورية-الجديدة-تهوي-بـالمميز' },
  krg.ordinary, ...Object.values(IRAQ_CODE_EVIDENCE),
];
export const IRAQ_GOVERNORATES = [
  ['11', 'Baghdad', 'بغداد'], ['12', 'Nineveh', 'نينوى'], ['13', 'Maysan', 'ميسان'],
  ['14', 'Basra', 'البصرة'], ['15', 'Al Anbar', 'الانبار'], ['16', 'Al-Qadisiyyah', 'القادسية'],
  ['17', 'Muthanna', 'المثنى'], ['18', 'Babil', 'بابل'], ['19', 'Karbala', 'كربلاء'],
  ['20', 'Diyala', 'ديالى'], ['21', 'Sulaymaniyah', 'السليمانية'], ['22', 'Erbil', 'اربيل'],
  ['23', 'Halabja', 'حلبجة'], ['24', 'Duhok', 'دهوك'], ['25', 'Kirkuk', 'كركوك'],
  ['26', 'Saladin', 'صلاح الدين'], ['27', 'Dhi Qar', 'ذي قار'], ['28', 'Najaf', 'النجف'], ['29', 'Wasit', 'واسط'],
].map(([code, name, arabic]) => ({
  code, name, arabic, kr: ['21', '22', '23', '24'].includes(code),
  alternative: code === '28' ? '30' : code === '29' ? '31' : undefined,
}));
/** Latin values preserve the documented Iraqi transliteration (J, E, W), not a guessed alphabet. */
export const IRAQ_LETTERS = [
  ['A', 'ا'], ['B', 'ب'], ['J', 'ج'], ['D', 'د'], ['R', 'ر'], ['S', 'س'], ['T', 'ط'],
  ['F', 'ف'], ['K', 'ك'], ['M', 'م'], ['N', 'ن'], ['H', 'هـ'], ['E', 'ى'],
  ['Q', 'ق'], ['L', 'ل'], ['W', 'و'], ['Z', 'ز'],
].map(([latin, arabic]) => ({ latin, arabic }));
/** Approximate screen colours, NOT official colour specifications. Modern colour is on the strip. */
export const IRAQ_CLASSES = [
  { id: 'private', label: 'Private', arabic: 'خصوصي', colour: '#f8f8f3', ink: '#151515' },
  { id: 'hire', label: 'Taxi / bus / for hire', arabic: 'اجرة', colour: '#ba242b', ink: '#ffffff' },
  { id: 'government', label: 'Government', arabic: 'حكومية', colour: '#2366ac', ink: '#ffffff' },
  { id: 'commercial', label: 'Commercial / goods', arabic: 'حمل', colour: '#f1cb31', ink: '#151515' },
  { id: 'agricultural', label: 'Agricultural', arabic: 'زراعي', colour: '#247447', ink: '#ffffff' },
] as const;
export function iraqGovernorate(code: string) {
  return IRAQ_GOVERNORATES.find((g) => g.code === code);
}
