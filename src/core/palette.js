// The master palette, "Bruised Neon". Every ramp has seven steps, dark to light, and turns its hue as it climbs: shadows fall into plum and
// indigo (never black, never grey), mids are a little dusty, lights lean to peach on warm things and to mint or ice on cold ones.
// Ramps are authored as a few stops and filled in through OKLab, so the steps between stay clean. No colour outside these ramps is painted.
// Rules and swatches: docs/STYLE_GUIDE.md.
import { C } from './px.js';
const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4), gam = (v) => Math.round(255 * Math.max(0, Math.min(1, v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)));
const toLab = (h) => { const r = lin(parseInt(h.slice(0, 2), 16) / 255), g = lin(parseInt(h.slice(2, 4), 16) / 255), b = lin(parseInt(h.slice(4, 6), 16) / 255), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b); return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]; };
const toRgb = ([L, a, b]) => { const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map(gam); };
export const STEPS = 7;
const R = (...h) => { const L = h.map(toLab), n = h.length - 1; return Array.from({ length: STEPS }, (_, i) => { const t = (i / (STEPS - 1)) * n, k = Math.min(n - 1, Math.floor(t)), f = t - k, [r, g, b] = toRgb([0, 1, 2].map((j) => L[k][j] + (L[k + 1][j] - L[k][j]) * f)); return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0; }); };

export const INK = C('#170c28');
export const P = {
  ink: R('170c28', '241436', '33204a', '46305e', '5c4576', '78608e', '9a84aa'),
  // people
  skin0: R('4a1f3c', '8c4650', 'c87c62', 'f0b48c', 'ffdcb8', 'fff2dc'), skin1: R('3e1a34', '743a40', 'ae6a4a', 'd89866', 'f4c494', 'ffe6c4'), skin2: R('301530', '5a2c36', '8c5040', 'b87a54', 'dca478', 'f6cfa4'),
  skin3: R('231027', '42222c', '683a34', '905a42', 'b67e5a', 'daa67e'), skin4: R('1a0c1e', '331a28', '4e2c2e', '6e443a', '946452', 'ba8a70'), skin5: R('52263f', '9a525c', 'd88c80', 'f8c0a8', 'ffe2d2', 'fffaf2'),
  hairInk: R('0e0a1c', '1a1430', '2c2448', '463c6a', '6a6096', 'a09ccc'), hairBrown: R('200e1a', '3e1c22', '643228', '8e5034', 'b87a4a', 'e4b078'), hairBlond: R('54262a', '94542a', 'd0922e', 'f0c050', 'ffe484', 'fffad0'),
  hairRed: R('3a0c22', '741c26', 'b03426', 'e05c30', 'fa9450', 'ffd092'), hairPink: R('521650', '9a2e74', 'd85494', 'f484b0', 'ffb8d0', 'ffe8f0'), hairTeal: R('0a2840', '10506a', '188c94', '36bca8', '80e8c4', 'd4ffe8'),
  hairViolet: R('22104c', '46227e', '7440c0', '9e6ae6', 'cca4ff', 'f0dcff'), hairWhite: R('4a4670', '7e7a9e', 'b0b0ca', 'd4d6e6', 'f0f2fa', 'ffffff'), hairLime: R('16302e', '2a6236', '58a038', '94d244', 'ccf478', 'f6ffc4'), hairBlue: R('0e1448', '1c3090', '2e66d4', '54a0f4', '96d2ff', 'dcf4ff'),
  // cloth and gear
  olive: R('16182a', '26303a', '3e4c3a', '5e6e42', '86925a', 'b4bc80', 'd8dcae'), navy: R('0d0e28', '181e44', '263466', '3a5490', '5c80b8', '90b0dc', 'c8dcf4'), char: R('0e0b1c', '1a162e', '2a2444', '3e365c', '5a5078', '80769c', 'aca4c2'),
  crimson: R('22061e', '480c2a', '7c1634', 'b02c3c', 'da4e48', 'f48468', 'ffc09e'), rust: R('260e24', '54202c', '8a3a2c', 'be6232', 'e49248', 'fac67e', 'ffe8ba'), sun: R('3c142e', '7a2e26', 'bc5e1e', 'ec9828', 'ffcc48', 'ffee90', 'fffcd6'),
  cream: R('4a3454', '7c6278', 'ac9294', 'd2bcac', 'eedcc6', 'faf2e2', 'ffffff'), snow: R('3c3c6a', '666c98', '949cc0', 'becae0', 'dee8f4', 'f4faff', 'ffffff'), teal: R('08182e', '0e3448', '165a64', '26867e', '46b49c', '84dcbc', 'c8f8e0'),
  violet: R('170c34', '2e1860', '4c2a8c', '7044b8', '9a6ce0', 'c4a0fa', 'e8d6ff'), magenta: R('260832', '521250', '8a2070', 'c43a90', 'ec66ac', 'ffa0cc', 'ffd8ea'), lime: R('0e2028', '1a4236', '34703a', '60a43a', '9cd244', 'd0f076', 'f4ffbe'),
  cyan: R('0a143e', '0e3270', '145ea4', '2094d0', '4cc8ee', '96ecfc', 'dcfeff'), denim: R('101430', '1c264e', '2e4070', '486296', '6c8aba', '9cb6da', 'd0e0f2'), tan: R('2e1a32', '583a42', '846050', 'ae8860', 'd0b080', 'ead2a8', 'faecd2'),
  leather: R('1a0b1c', '341a26', '562c2e', '7c4636', 'a46844', 'ca9462', 'e8c08e'), jade: R('0c1c2c', '143c42', '20645a', '389072', '68ba8c', 'a4deae', 'dcf8d4'), plum: R('1c0a2a', '3a1644', '602a5e', '8a4678', 'b46e94', 'daa0b4', 'f6d2d8'),
  // materials
  gun: R('0f0d20', '1e1e36', '333650', '4e546e', '727a94', '9ea8bc', 'd4dee8'), brass: R('30142a', '5c2828', '925026', 'c4822e', 'eab446', 'ffe27e', 'fff8cc'), steel: R('1c1e3c', '363c60', '586488', '8290b0', 'aab8d0', 'd2dfec', 'f8fdff'), copper: R('2a1026', '561f2e', '8e3c34', 'c26540', 'e8965a', 'fcc88e', 'ffeccc'),
  concrete: R('1c1a34', '302f4c', '484864', '62647e', '7e8298', '9ca2b2', 'bec6cc'), concWarm: R('2a2038', '443650', '625268', '80707e', '9e9094', 'bcb0aa', 'd8d0c4'), asphalt: R('110f22', '1a1930', '252640', '333552', '454866', '5c607c', '7a8094'), brick: R('200a26', '3e1630', '602834', '863e3a', 'aa5c46', 'c88060', 'e2aa88'),
  wood: R('1e0e24', '3a1c2a', '5c3230', '82503a', 'a87448', 'cc9e64', 'eacb94'), grass: R('0a1a2e', '10303a', '1c4a3e', '2e6844', '4c884a', '78aa56', 'b0cc70'), earth: R('1a0e24', '301a2e', '4a2e34', '684638', '8a6446', 'ac885e', 'ccac80'), sand: R('38243e', '624854', '8e7062', 'b49674', 'd2b88e', 'e8d6b2', 'f8eed8'),
  glass: R('0a1230', '142a54', '24507e', '3e80a6', '68b2c8', 'a4dee6', 'e4fcfc'), tile: R('34325a', '585880', '7c7e9e', '9ea2b8', 'bcc2ce', 'd8dee2', 'f2f6f6'), plaster: R('30244a', '524062', '786278', '9e868c', 'c0aaa4', 'dccabe', 'f2e6d8'), red: R('2a0820', '5a0f2a', '961c30', 'cc3a34', 'ee6a4a', 'ffa27a', 'ffd8b4'),
  // the dead
  rot: R('0c1a28', '16343a', '285844', '447c4c', '6ca056', '9cc270', 'd0e29a'), rotPale: R('1c1a3c', '38365e', '5a5c7e', '7e889a', 'a4b0b0', 'c8d2c2', 'e8ecda'), rotBruise: R('190c30', '321a4c', '522e6c', '76488c', '9c6ca8', 'c298c4', 'e2c8de'), rotGrey: R('131530', '262c48', '3e4a5e', '5c6c74', '7e9088', 'a4b49e', 'ced8c0'), rotOlive: R('141626', '282e34', '444e38', '667240', '8c9850', 'b4bc70', 'dce0a4'), rotBlue: R('10142e', '1c3050', '305672', '4a7e8e', '70a6a6', 'a0ccc0', 'd4ecd8'),
  bone: R('30203e', '5a4660', '887480', 'b4a498', 'd8ccb0', 'f0e8cc', 'fffcee'), gut: R('30061f', '620f28', '9a2434', 'cc4a4a', 'ec7e72', 'ffb09a', 'ffdcca'), blood: R('1c0318', '3e0620', '6a0c26', '9c142c', 'd02634', 'f45444', 'ff9a80'), tar: R('0a0818', '14102a', '221c40', '362e58', '544a78', '8078a0', 'bcb6d0'),
  // Velscour Corp: black iron, blood red, cold steel. Nobody else may wear these three together.
  vIron: R('080612', '12101f', '1e1b2e', '302c42', '484660', '6c6c86', 'a4a6bc'), vRed: R('1c0314', '3c061c', '640a22', '900f28', 'bc1e30', 'e04840', 'ff8a6c'), vSteel: R('262848', '464e70', '7480a0', 'a2b0c8', 'cad6e4', 'ecf4fa', 'ffffff'), vSuit: R('0a0818', '14112a', '211d3e', '322e56', '4a4674', '6c6a98', 'a09fc4'),
  acid: R('122420', '224c22', '46801e', '80b424', 'bce038', 'e8fa70', 'fcffd0'), ghost: R('121850', '1e3e88', '2e78bc', '54b0dc', '8ee0f0', 'c8fafa', 'ffffff'), fire: R('3a0824', '78101f', 'bc2c16', 'f0601a', 'ffa02c', 'ffdc58', 'fffcd0'), ice: R('0e2452', '1a4c86', '2e84bc', '5cb8e2', '9ce2f6', 'd4f8ff', 'ffffff'),
  gold: R('3a1428', '743620', 'b4701c', 'e4a828', 'ffd44c', 'fff094', 'fffde0'), plasma: R('1a0a4c', '3a1c96', '6a34dc', 'a05cff', 'd094ff', 'f2ccff', 'ffffff'), psy: R('300440', '680a68', 'ae1c8c', 'ee44aa', 'ff84cc', 'ffc4e8', 'ffffff'), toxic: R('0a2030', '0c4640', '167c4a', '34b850', '78ea5c', 'c0ff8c', 'f4ffdc'),
};
export const NEON = { pink: '#ff4fa3', cyan: '#3fe0ff', lime: '#a8ff3f', amber: '#ffb52e', violet: '#a96bff', red: '#ff3b4e', mint: '#5dffc0', white: '#ffffff', gold: '#ffd84c', orange: '#ff7a2a' };
export const RARITY = [
  { id: 0, name: 'Common', color: '#b8bcc8', ramp: 'concrete' }, { id: 1, name: 'Uncommon', color: '#92d03c', ramp: 'lime' }, { id: 2, name: 'Rare', color: '#40d0ee', ramp: 'cyan' },
  { id: 3, name: 'Epic', color: '#b478ff', ramp: 'violet' }, { id: 4, name: 'Legendary', color: '#ffb53c', ramp: 'sun' }, { id: 5, name: 'Mythic', color: '#ff4fa3', ramp: 'magenta' },
];
export const PLAYER_COLORS = ['#3fe0ff', '#ff4fa3', '#a8ff3f', '#ffb52e'];
export const PLAYER_RAMPS = ['cyan', 'magenta', 'lime', 'sun'];
