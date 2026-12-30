import { black, divider, dot, label, region, run, shield, star, white } from './model';
import { seriesStudy } from './series';

function arms(x: number, y: number, colour: string) {
  return <g transform={`translate(${x} ${y})`} data-role="simplified-emblem">
    {divider('M-24 8Q-37 -6 -18 -12L-12 7M24 8Q37 -6 18 -12L12 7M-24 10Q0 21 24 10', 4, '#bca46b')}
    {shield([-14, -17, 28, 35], colour, star(15, 16, 9, '#f5ce56'), '#b49b5c')}
  </g>;
}
const easternCape = seriesStudy('ZA-EC', 'Eastern Cape · elephant and aloe', 'BYD ### EC', '735',
  'A BYD series example with the EC suffix. A pale elephant and an aloe sit behind the large characters. The province slogan runs along the top edge.', {
    id: 'eastern-cape', width: 440, height: 120, inset: 5, radius: 10, box: [16, 21, 408, 79], face: 'condensed',
    decoration: () => <>
      <path d="M7 106Q78 84 174 106L221 113H7Z" fill="#5cbc97" />
      <g opacity=".67" fill="#c4a864">
        <ellipse cx="132" cy="42" rx="27" ry="32" /><ellipse cx="163" cy="42" rx="26" ry="32" />
        <path d="M124 33Q148 1 171 33L153 63V89Q150 99 130 91Q142 91 141 80L137 57Z" />
      </g>
      {divider('M365 91L365 29M364 69L346 51M365 60L385 41M364 57L350 35', 4, '#61a277')}
      {divider('M365 33V15M358 36L354 23M372 32L377 16', 4, '#e68041')}
      {label('FRIENDLY PROVINCE OF THE EASTERN CAPE', [204, 11, 145, 6], '#8a6a2e')}
    </>,
  });
const freeState = seriesStudy('ZA-FS', 'Free State · cheetah', 'FST ### FS', '853',
  'The provincial suffix follows a small cheetah. The registration has three letters and three digits. The white dealer format uses a different background.', {
    id: 'free-state', width: 440, height: 120, inset: 5, radius: 10,
    draw: ({ parts: p }) => <>
      <path d="M7 39Q98 15 190 41T432 46V102H7Z" fill="#f1debb" />
      <path d="M7 71Q114 62 253 82T432 81V113H7Z" fill="#b3d4c9" />
      {label('FREE STATE PROVINCE', [277, 18, 59, 6], black, 'condensed')}
      <g fill="#725b42">
        <path d="M274 54Q245 64 240 46Q253 61 272 49L306 48L317 39L326 45L316 51L306 57L305 78H301L297 60L279 58L267 77H261L276 55Z" />
        {dot(315, 44, 5, '#67492a')}
      </g>
      {run('FST' + p.serial, [14, 22, 246, 76], 'heavy', 5)}
      {run('FS', [345, 22, 77, 76], 'heavy')}
    </>,
  });
const gauteng = seriesStudy('ZA-new', 'Gauteng · paired letters', 'ZY ## WX GP', '98',
  'The illustrated later series has letters in pairs around two digits. GP sits beyond the provincial arms. This example fixes both letter pairs. Their wider allocations remain unverified.', {
    id: 'gauteng-pairs', width: 440, height: 120, ink: '#134fb0', radius: 10,
    draw: ({ parts: p }) => <>
      {run('ZY ' + p.serial + ' WX', [11, 27, 261, 66], 'narrow', 2)}
      {arms(310, 50, '#175297')}{label('GAUTENG', [285, 76, 52, 9], '#c63b26')}
      {run('GP', [353, 27, 72, 66], 'narrow')}
    </>,
  });
const gautengOlder = seriesStudy('ZA-GP', 'Gauteng · three letters', 'FDX ### GP', '746',
  'The blue FDX series predates the paired-letter pattern. The coat of arms and red provincial name separate the serial from GP.', {
    id: 'gauteng-three', width: 440, height: 120, ink: '#2d407f', radius: 10, inset: 5,
    draw: ({ parts: p }) => <>
      {run('FDX' + p.serial, [23, 21, 244, 78], 'condensed', 10)}
      {arms(304, 53, '#123583')}{label('GAUTENG', [278, 79, 52, 8], '#c52d2a')}
      {run('GP', [346, 21, 76, 78], 'condensed')}
    </>,
  });
const kwazulu = seriesStudy('ZA-KZ', 'KwaZulu-Natal · ZN', 'BB ## BB ZN', '00',
  'The illustrated province-wide ZN scheme is separate from the town-prefixed series. The all-zero demonstration is preserved. Serial numbers are illustrative.', {
    id: 'kwazulu-zn', width: 520, height: 110, ink: '#073fb8', radius: 7, allowZero: true,
    draw: ({ parts: p }) => <>
      {label('KWAZULU-NATAL', [210, 8, 96, 10])}
      {run('BB ' + p.serial + ' BB', [23, 22, 320, 68], 'narrow')}
      {arms(382, 57, '#1d784a')}{run('ZN', [421, 22, 81, 68], 'narrow')}
    </>,
  });
const durban = seriesStudy('ZA-KZN', 'KwaZulu-Natal · Durban ND', 'ND ###-###', '224050',
  'The earlier white ND design identifies Durban. The numeric field is split into two groups of three. The later provincial design puts ZN at the opposite end.', {
    id: 'kwazulu-nd', width: 520, height: 112, ink: '#2a3030', inset: 4, box: [17, 22, 486, 68], face: 'sans', tracking: 6,
  });

const limpopo = seriesStudy('ZA-L', 'Limpopo · L suffix', 'CHZ ### L', '231',
  'The letter L appears after the arms at the right. This example includes the LIMPOPO name along the lower edge. Early N suffixes are outside this design.', {
    id: 'limpopo', width: 520, height: 118, ink: '#1c2835', radius: 7, border: 4,
    draw: ({ parts: p }) => <>
      {run('CHZ', [27, 20, 127, 77], 'condensed')}
      {run(p.serial, [219, 20, 128, 77], 'condensed', 7)}
      {arms(403, 56, '#4b9476')}{run('L', [462, 20, 34, 77], 'condensed')}
      {label('LIMPOPO', [207, 101, 85, 8], undefined, 'sans', 14)}
    </>,
  });
const mpumalanga = seriesStudy('ZA-MP', 'Mpumalanga · sunrise', 'CJW ### MP', '450',
  'The sunrise sits behind the three digits, with MP to the right. Small base and maker details are omitted.', {
    id: 'mpumalanga', width: 440, height: 120, inset: 4, radius: 12, face: 'condensed', box: [18, 20, 404, 80],
    decoration: () => <>
      {dot(229, 63, 26, '#eac66a')}
      {divider('M228 36V21M214 39L204 25M200 50L183 42M245 39L255 25M258 52L275 43', 6, '#eac66a')}
      <path d="M169 69Q236 44 269 103H168Z" fill={white} />
      {divider('M168 69Q236 44 269 103', 6, '#3c548b')}
    </>,
  });
const northernCape = seriesStudy('ZA-NC', 'Northern Cape · green NC', 'BDM ### NC', '273',
  'Green serial lettering over an ochre landscape. The antelope is positioned in the gap after the three letters. NC identifies the province.', {
    id: 'northern-cape', width: 440, height: 120, ink: '#155c46', inset: 4, radius: 12,
    draw: ({ parts: p }) => <>
      <path d="M6 82Q24 56 112 72T268 61Q340 31 434 73V80H6Z" fill="#e5ad40" />
      <g data-role="scenery">
        <path d="M165 46L176 40L188 48Q216 37 228 56L228 69L221 93H216L220 66H188L184 94H180L180 58Z" fill="#bd8745" />
        {divider('M166 44L149 14M171 43L173 11M187 53L185 66L217 69L226 59M180 65V95M220 65V95', 2, '#4f3d2e')}
      </g>
      {run('BDM', [19, 21, 129, 76], 'heavy')}
      {run(p.serial, [183, 21, 126, 76], 'heavy', 8)}
      {run('NC', [335, 21, 84, 76], 'heavy')}
    </>,
  });
const northWest = seriesStudy('ZA-NW', 'North West · blue field', 'HYT ### NW', '654',
  'This HYT registration has dark letters on bright blue. It is one observed North West variant. Landscape examples and different colours occur in the same gallery.', {
    id: 'north-west', width: 440, height: 120, bg: '#059bd4', ink: '#0d1e35', inset: 6, border: 4, radius: 10,
    box: [23, 22, 394, 77], face: 'heavy', tracking: 5,
  });
const westernCape = seriesStudy('ZA-WC', 'Western Cape · Cape Town CAA', 'CAA ###-###', '123456',
  'The Cape Town diagram illustrates CAA before two blocks of three digits. The CAA office identifier starts the sequence. WP is a separate personalised format.', {
    id: 'western-cape', width: 440, height: 119, radius: 14, border: 4, box: [14, 26, 412, 67], tracking: 2,
  });
const personalised = seriesStudy('ZA-auto', 'Western Cape · personalised WP', 'CHEV##-WP', '41',
  'The gallery labels this a personalised Western Cape plate. The editor fixes the observed word and WP. It cannot check name availability.', {
    id: 'western-cape-wp', width: 440, height: 120, radius: 10, border: 4, inset: 4, box: [22, 23, 396, 74], face: 'condensed', tracking: 7,
  });

export const southAfrica = [
  region('ZA', easternCape, freeState, gauteng, gautengOlder, kwazulu, durban, limpopo, mpumalanga, northernCape, northWest, westernCape, personalised),
];
