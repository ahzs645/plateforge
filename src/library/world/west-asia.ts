import { IRAQ_GOVERNORATES } from '../../regions/asia/iraq-data';
import { IRAN_CODES, IRAN_MOTORCYCLE_CODES } from '../../regions/asia/iran-data';
import { IRAN_ZONE_EXHIBITS, IRAN_ZONE_EVENTS, zonePresetId } from '../../templates/iran-unified-zones';
import { IRAN_ENERGY } from '../../templates/iran-energy';
import { normalizeSearch } from './index';

const persian: Record<string, string> = {
  'Tehran city': 'شهر تهران', 'Tehran / Alborz': 'تهران / البرز',
  'Razavi Khorasan': 'خراسان رضوی', 'North Khorasan': 'خراسان شمالی', 'South Khorasan': 'خراسان جنوبی',
  Isfahan: 'اصفهان', Fars: 'فارس', Mazandaran: 'مازندران', Khuzestan: 'خوزستان', Gilan: 'گیلان',
  Kermanshah: 'کرمانشاه', Lorestan: 'لرستان', Bushehr: 'بوشهر', 'Chaharmahal and Bakhtiari': 'چهارمحال و بختیاری',
  Qazvin: 'قزوین', Zanjan: 'زنجان', Ardabil: 'اردبیل', 'East Azerbaijan': 'آذربایجان شرقی',
  'West Azerbaijan': 'آذربایجان غربی', 'Sistan and Baluchestan': 'سیستان و بلوچستان', Yazd: 'یزد',
  Semnan: 'سمنان', Kerman: 'کرمان', 'Kohgiluyeh and Boyer-Ahmad': 'کهگیلویه و بویراحمد', Qom: 'قم',
  Kurdistan: 'کردستان', Ilam: 'ایلام', Golestan: 'گلستان', Hormozgan: 'هرمزگان', Markazi: 'مرکزی', Hamadan: 'همدان',
  Qeshm: 'قشم', Kish: 'کیش', Arvand: 'اروند', Maku: 'ماکو', Aras: 'ارس', Anzali: 'انزلی', Chabahar: 'چابهار', Sarakhs: 'سرخس',
};
const iraqiAliases: Record<string, string> = {
  '12': 'Ninewa Mosul نينوا الموصل', '13': 'Missan Misan', '14': 'Basrah', '16': 'Qadisiyah Diwaniyah الديوانية',
  '17': 'Muthana', '18': 'Babylon', '19': 'Kerbala', '21': 'سلیمانی سلێمانی Sulaimani Slemani Sulaymaniyya',
  '22': 'هەولێر Hawler Irbil', '23': 'هەڵەبجە Halabcha', '24': 'دهۆک Dihok Dohuk', '25': 'کەرکووک',
  '26': 'Salah al-Din Salahuddin', '27': 'Thi Qar Dhiqar', '29': 'Wassit Waset Kut الكوت',
};
export interface Allocation {
  code: string;
  title: string;
  native: string;
  kind: string;
  aliases?: string;
  note?: string;
  format: string;
  alternate?: string;
}
export const iqCodes: Allocation[] = IRAQ_GOVERNORATES.map(g => ({
  code: g.code, title: g.name, native: g.arabic, kind: g.kr ? 'Kurdistan' : 'Federal',
  aliases: iraqiAliases[g.code], alternate: g.alternative,
  format: g.kr ? 'krg-2022-private-long' : 'federal-modern-private',
  note: g.code === '28' ? '28 on a photographed pair in 2024. A 2022 chart lists 30.'
    : g.code === '29' ? '29 in the working table. A 2022 chart lists 31. Unresolved.' : undefined,
}));
export const irCodes: Allocation[] = [
  ...IRAN_CODES.map(({ value, provinces }) => {
    const names = provinces.map(p => p.split(' (')[0]);
    const khorasan = value === '32' || value === '42';
    return {
      code: value, title: names.join(' / '), native: names.map(p => persian[p]).join(' / '), kind: 'Car', format: 'national-private',
      aliases: value === '64' ? 'Tabas طبس' : '',
      note: value === '50' || value === '60' ? 'Tehran in Plate Atlas and Persian-language tables. Omitted by Global Plate Collector.'
        : khorasan ? 'North and South Khorasan have legacy exceptions. Check the letter and period.'
        : value === '64' ? 'Check the Tabas exception.' : names[0] === 'Tehran / Alborz' ? 'Shared or reassigned. Check the letter and county.' : undefined,
    };
  }),
  ...IRAN_ENERGY.map(({ id, code, mark, label }) => ({
    code, title: label + ' · ' + mark, native: id === 'electric' ? 'برقی' : 'هیبریدی',
    kind: 'Launch vehicle', format: 'national-' + id, aliases: 'Tehran تهران',
    note: 'Fitted at the Tehran unveiling on 3 February 2026. General allocation remains unverified.',
  })),
  ...IRAN_ZONE_EXHIBITS.map(({ zone, code }) => {
    const title = zone[0].toUpperCase() + zone.slice(1);
    return { code, title, native: persian[title], kind: 'Free zone', format: zonePresetId(zone, code),
      note: code === '12' ? 'Public use, Qeshm fitting in 2017.' : 'Private display sample, 2017 launch board.' };
  }),
  ...IRAN_ZONE_EVENTS.map(({ name, code, native, id, date, vehicleClass, uncertain, zone }) => ({
    code, title: name, native, kind: 'Free zone', format: 'free-zone-2026-' + id,
    aliases: zone === 'airport' ? 'Tehran IKAC تهران فرودگاه' : zone === 'qasr' ? 'Qasr Shirin Qasre Shirin قصرشیرین' : undefined,
    note: `${vehicleClass} · ${date}${uncertain ? ' · provisional' : ''}`,
  })),
  ...IRAN_MOTORCYCLE_CODES.map(({ value, label }) => {
    const title = label.split(' — ')[1];
    return { code: value, title, native: persian[title], kind: 'Motorcycle', format: 'motorcycle' };
  }),
];
export function findCodes(list: Allocation[], term: string, kind: string) {
  const q = normalizeSearch(term);
  return list.filter(c => {
    if (kind && c.kind !== kind) return false;
    if (!q) return true;
    if (/^\d+$/.test(q)) {
      // Exact two- and three-digit searches must not silently return other systems' prefixes.
      return [c.code, c.alternate].some(code => code === q || (q.length === 1 && code?.startsWith(q)));
    }
    return normalizeSearch([c.title, c.native, c.aliases].join(' ')).includes(q);
  });
}
