/*
 * Akvoniveloj — Andreas Kück
 *
 * Harmona metodo:
 * Werner Kumm: Gezeitenkunde: Theorie und Praxis, 1992, p. 126–129.
 * https://refmar.shom.fr/sites/default/files/2024-01/TIPE_formulation.pdf
 * https://legacy.iho.int/mtg_docs/com_wg/IHOTC/IHOTC8/Product_Spec_for_Exchange_of_HCs.pdf
 *
 * TICON-4: Hart-Davis, Dettmering kaj Seitz (2025).
 * https://doi.org/10.17882/109129
 * TICON: Piccioni, Dettmering, Bosch kaj Seitz (2019).
 * https://doi.org/10.1002/gdj3.72
 */

const customDomain = 'https://jhau1.de/';
const MIN_DATE = '1900-03-01';
const MAX_DATE = '2100-02-28';

const TICON_RIMARKO =
  'La konstituantoj 3L2, 3N2, MKS2, R3, S1 kaj T3 de TICON-4 ne estas konsiderataj, char pri ili estas malklarajhoj en la priskribo de TICON-4.';

const TICON_ESCEPTOJ = new Set(['3L2', '3N2', 'MKS2', 'R3', 'S1', 'T3']);

const DEFAULT_POVUMO = [
  'M2,294.995777,-31.113392,0.085776,2.8e-05,0.0',
  'N2,53.939546,-52.782083,0.015953,0.000157,0.0',
  'S2,95.866948,20.335683,0.027892,8.7e-05,0.0',
  'K2,27.892851,18.540769,0.007418,0.000273,0.0',
  '2N2,6.756741,-73.152486,0.001962,0.001231,0.0',
  'K1,4.716208,125.91494,0.001347,0.001736,0.0',
  'P1,1.288709,119.16287,0.000375,0.006465,0.0',
  'O1,2.930952,89.441724,0.000823,0.002747,0.0',
  'Q1,1.269137,56.679763,0.000357,0.006343,0.0',
  'M1,0.257195,87.541584,7.2e-05,0.031075,0.0',
  'M4,33.557009,-141.67838,0.009707,0.000247,0.0',
  'MM,0.804071,-178.741805,0.000232,0.010237,0.0',
  'MF,1.056131,-176.436869,0.00026,0.006684,0.0',
  'SA,8.082957,-133.843281,0.002352,0.001032,0.0',
  'SSA,1.282702,137.758792,0.000373,0.006498,0.0',
  'T2,5.324299,4.646727,0.001549,0.001565,0.0',
  'J1,0.454069,-150.363374,0.000107,0.014922,0.0',
  'L2,15.208473,-24.637124,0.004237,0.000525,0.0',
  'R2,1.089361,53.773987,0.000317,0.00765,0.0',
  '2Q1,0.185478,4.77304,5.4e-05,0.044891,0.0',
  'MSF,0.602657,15.875074,0.000175,0.013808,0.0',
  'MSQM,0.269449,80.222035,7.8e-05,0.030891,0.0',
  'EP2,2.945053,31.370099,0.000856,0.002827,0.0',
  'M3,1.248872,16.748784,0.000362,0.006651,0.0',
  'MU2,11.382165,35.908614,0.003306,0.000731,0.0',
  'MTM,0.065502,-155.288506,1.9e-05,0.127029,0.0',
  'NU2,12.666254,-62.627431,0.003679,0.000657,0.0',
  'LAMBDA2,7.745355,-32.775355,0.00225,0.001074,0.0',
  'MN4,11.877831,-165.44559,0.003436,0.000698,0.0',
  'MS4,21.886545,-87.753523,0.006355,0.00038,0.0',
  'N4,2.52439,172.401419,0.000734,0.003298,0.0',
  'M6,6.897503,85.980848,0.002004,0.001207,0.0',
  'M8,2.435899,-17.095803,0.0007,0.00338,0.0',
  'S4,2.07191,-7.788484,0.000602,0.004018,0.0',
  'OO1,0.365933,-80.362794,0.000106,0.022747,0.0',
  'S3,0.067714,159.06719,2e-05,0.123064,0.0',
  'MA2,3.030893,-88.387267,0.000881,0.002747,0.0',
  'MB2,1.134485,65.738309,0.00033,0.007341,0.0',
  'RHO1,0.156136,98.688827,4.5e-05,0.053317,0.0',
  'SGM,0.458826,137.102821,0.000133,0.018147,0.0',
  '2SM2,6.052553,-138.211278,0.001757,0.001374,0.0',
  '2MS6,6.829483,131.420016,0.001985,0.001219,0.0',
  '2MK5,0.846297,-151.319669,0.000246,0.009836,0.0',
  '2MO5,0.910047,-101.742612,0.000264,0.009147,0.0'
].map(line =>
  '50.72738,1.57766,' + line +
  ',328143,49.0,21/11/1941,31/03/2025,gesla4.REFMAR,' +
  'boulogne_sur_mer-111-fra-refmar,Coastal,FRA,' +
  'No obvious issues,Zero Hydrographique'
).join('\n');

// La tabelo priskribas la metodon. La aparta TICON-filtrilo estas
// aplikata ankau al mane algluitaj TICON-datumoj.
const HARMONIC_DATA = {
  M2:[2,0,0,0,0,0,0], N2:[2,-1,0,1,0,0,0],
  S2:[2,2,-2,0,0,0,0], K2:[2,2,0,0,0,0,0],
  '2N2':[2,-2,0,2,0,0,0], S1:[1,1,-1,0,0,1,1],
  K1:[1,1,0,0,0,0,1], P1:[1,1,-2,0,0,0,-1],
  O1:[1,-1,0,0,0,0,-1], Q1:[1,-2,0,1,0,0,-1],
  M1:[1,0,0,1,0,0,1], M4:[4,0,0,0,0,0,0],
  MM:[0,1,0,-1,0,0,0], MF:[0,2,0,0,0,0,0],
  SA:[0,0,1,0,0,-1,0], SSA:[0,0,2,0,0,0,0],
  T2:[2,2,-3,0,0,1,0], J1:[1,2,0,-1,0,0,1],
  L2:[2,1,0,-1,0,0,2], R2:[2,2,-1,0,0,-1,2],
  '2Q1':[1,-3,0,2,0,0,-1], MSF:[0,2,-2,0,0,0,0],
  MSQM:[0,4,-2,0,0,0,0], EP2:[2,-3,2,1,0,0,0],
  M3:[3,0,0,0,0,0,2], MU2:[2,-2,2,0,0,0,0],
  MTM:[0,3,0,-1,0,0,0], NU2:[2,-1,2,-1,0,0,0],
  LAMBDA2:[2,1,-2,1,0,0,2], MN4:[4,-1,0,1,0,0,0],
  MS4:[4,2,-2,0,0,0,0], MKS2:[2,0,2,0,0,0,0],
  N4:[4,-2,0,2,0,0,0], M6:[6,0,0,0,0,0,0],
  M8:[8,0,0,0,0,0,0], S4:[4,4,-4,0,0,0,0],
  OO1:[1,3,0,0,0,0,1], S3:[3,3,-3,0,0,0,2],
  MA2:[2,0,-1,0,0,0,0], MB2:[2,0,1,0,0,0,0],
  T3:[3,3,-4,0,0,0,0], R3:[3,3,-2,0,0,0,0],
  RHO1:[1,-2,2,-1,0,0,-1], SGM:[1,-3,2,0,0,0,-1],
  '3L2':[2,1,0,0,0,0,0], '3N2':[2,-1,0,0,0,0,0],
  '2SM2':[2,4,-4,0,0,0,0], '2MS6':[6,2,-2,0,0,0,0],
  '2MK5':[5,1,0,0,0,0,1], '2MO5':[5,-1,0,0,0,0,-1]
};

function doGet() {
  const t = HtmlService.createTemplateFromFile('index');
  t.defaultPovumo = DEFAULT_POVUMO;
  t.minDate = MIN_DATE;
  t.maxDate = MAX_DATE;
  t.ticonRimarko = TICON_RIMARKO;
  return t.evaluate()
    .setTitle('Prognozo de akvoniveloj per TICON-4-datumoj')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0');
}

function getDu() { return HtmlService.createHtmlOutputFromFile('du').getContent(); }
function getTri() { return HtmlService.createHtmlOutputFromFile('tri').getContent(); }
function getKvin() { return HtmlService.createHtmlOutputFromFile('kvin').getContent(); }
function getCustomDomain() { return customDomain; }

function parseSendoloko_(v) {
  const s = String(v || Utilities.formatDate(new Date(), 'UTC', 'yyyyMMddHHmm'));
  if (!/^\d{12}$/.test(s)) throw new Error('Nevalidaj dato kaj horo.');
  const dato = s.slice(0,4) + '-' + s.slice(4,6) + '-' + s.slice(6,8);
  const horo = s.slice(8,10) + ':' + s.slice(10);
  const iso = dato + 'T' + horo + ':00.000Z';
  const time = Date.parse(iso);
  if (!Number.isFinite(time) || new Date(time).toISOString() !== iso ||
      dato < MIN_DATE || dato > MAX_DATE) {
    throw new Error('Elektu validan daton inter ' + MIN_DATE + ' kaj ' + MAX_DATE +
                    ' kaj validan horon en UTK.');
  }
  return {dato, horo, time, momento:s};
}

function konata_(n) {
  return Object.prototype.hasOwnProperty.call(HARMONIC_DATA, n);
}

// Akceptu ankau liniojn kunigitajn dum kopiado el teksta dokumento.
// Nur disigu che komenco de nova CSV-vico, ne forigu datumajn kampojn.
function puriguPovumon(v) {
  const coord = '[-+]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)';
  const next = coord + ',\\s*' + coord + ',\\s*[A-Za-z0-9]+\\s*,';
  return String(v).replace(/\r\n?/g, '\n')
    .replace(new RegExp('([^\\d.,\\n\\s])([ \\t]*)(?=' + next + ')', 'g'), '$1\n')
    .replace(new RegExp('[ \\t]+(?=' + next + ')', 'g'), '\n');
}

function prepariDatumojn_(input) {
  const raw = String(input && input.povumo || '').trim();
  const text = raw || DEFAULT_POVUMO;
  const alternative = !!raw && input && input.alternativa === true;
  const rows = [];
  const usedLines = [];
  const stations = new Set();

  for (const line of puriguPovumon(text).split('\n')) {
    if (!line.trim()) continue;
    const p = line.includes('"') ? Utilities.parseCsv(line)[0] : line.split(',');
    if (!p) continue;
    const n = String(p[2] || '').trim().toUpperCase();
    if (!konata_(n)) continue;

    // Sen eksplicita elekto la enigo estas traktata kiel TICON-4.
    // Originalaj TICON-vicoj restas filtrataj ech en alternativa reghimo.
    const ticon = !alternative || /^gesla4\./i.test(String(p[12] || '').trim()) ||
                  text === DEFAULT_POVUMO;
    if (ticon && TICON_ESCEPTOJ.has(n)) continue;

    const a = String(p[3] || '').trim();
    const g = String(p[4] || '').trim();
    if (!a || !g || !Number.isFinite(Number(a)) || !Number.isFinite(Number(g))) {
      throw new Error('Nevalidaj amplitudo au fazo por ' + n + '.');
    }
    if (p[13]) stations.add(String(p[13]).trim());
    rows.push({
      n, a:Number(a), g:Number(g), k:HARMONIC_DATA[n],
      lat:String(p[0] || '').trim(), lon:String(p[1] || '').trim(),
      lens:[n, a, g].concat(HARMONIC_DATA[n]).join(' ')
    });
    usedLines.push(line);
  }
  if (!rows.length) throw new Error('Neniuj uzeblaj harmonaj konstituantoj trovitaj.');
  if (stations.size > 1) {
    throw new Error('La enigo enhavas plurajn staciojn. Elektu nur unu stacion.');
  }
  return {rows, text:usedLines.join('\n')};
}

function datumajRimarkoj_(text) {
  let utk = /-cmems|-rws_hist|-fra-refmar|borkum_fischerbalje-bor-deu-bfg|la_jolla_ca-554a-usa-uhslc_rq/.test(text);
  if (/deu-wsv|nld-rws/.test(text) && /LAT/.test(text)) utk = true;

  const rekonoj = [
    ['53.382698','172.563438'], ['53.836957','309.3729326989401'],
    ['53.756276','320.0173727138068'],
    ['53.642089','335.479994','minimumoj'], ['53.642089','325.719869','maksimumoj'],
    ['53.485666','28.777775','minimumoj'], ['53.485666','15.299507','maksimumoj'],
    ['53.2458041','281.426059','minimumoj'], ['53.2458041','276.081228','maksimumoj'],
    ['53.10969','347.217832','minimumoj'], ['53.10969','347.169921','maksimumoj'],
    ['53.141738','317.995187','minimumoj'], ['53.141738','311.488437','maksimumoj'],
    ['53.82435','107.659963'], ['53.629727','333.600534'],
    ['53.317505','329.59618370452847'], ['53.464497','313.9736550820532'],
    ['53.670735','306.73887'], ['53.750813','305.89634'],
    ['53.72481','307.932154'], ['53.968643','294.823815'],
    ['53.64079','309.761301'], ['53.720212','305.159991'], ['51.500','322.418451']
  ];
  let speco = '';
  for (const [lat, val, tipo] of rekonoj) {
    if (text.includes(lat) && text.includes(val)) {
      utk = true;
      if (tipo) speco = tipo;
    }
  }
  const avertoj = [
    'La enigitaj kaj montrataj tempoj estas en Universala Tempo Kunordigita (UTK), sen somera tempo.',
    'La referenca aldono estas 0 cm. La akvoniveloj rilatas al la loka meza marnivelo.',
    'La maksimumoj kaj minimumoj estas serchataj per unuminuta tempokrado. Tio ne signifas precizecon de unu minuto.'
  ];
  if (!utk) {
    avertoj.push(/gesla4\.WSV|nld-rws(?!_hist)/.test(text)
      ? 'ATENTU: La temporeferenco de tiuj datumoj estas neklara au ne rilatas al UTK. Uzu konstituantojn rilatantajn al UTK. La apo ne faras automatan horzonan korekton.'
      : 'ATENTU: La apo ne povas konfirmi, ke tiuj konstituantoj rilatas al UTK. Ili povas rilati al loka horo. Kontrolu la fonton kaj komparu kun fidinda prognozo. La apo ne faras automatan horzonan korekton.');
  }
  if (speco) avertoj.push('Oni atentu nur la tempojn de ' + speco +
    ', char por ili la konstituantoj estas optimumigitaj. Por aliaj tempoj la prognozo estas nepreciza kaj ignorinda.');
  return {avertoj, speco};
}

// zp estas la UTK-horo en dekumaj horoj, ne en la formo HH.MM.
function niv_(jaro, monato, tago, zp, rows) {
  const f = Math.floor(1 / (monato + 1) + 0.7);
  const gt = Math.floor(30.6001 * (1 + monato + 12*f)) +
    Math.floor(365.25 * (jaro - f)) + tago + zp/24 - 723258;
  const s = 78.16001 + 13.17639673*gt;
  const h = 279.82 + 0.98564734*gt;
  const pp = 349.5 + 0.11140408*gt;
  const ns = 208.1 + 0.05295392*gt;
  const q = 282.6 + 0.000047069*gt;
  const rad = Math.PI / 180;
  let sum = 0;
  for (const c of rows) {
    const k = c.k;
    const arg = (k[0]*zp*15 + s*(k[1]-k[0]) + h*(k[2]+k[0]) +
                 pp*k[3] + ns*k[4] + q*k[5] + 90*k[6])*rad - c.g*rad;
    sum += c.a*Math.cos(arg);
    if (c.n === 'M2') sum -= c.a/27*Math.cos(arg-ns*rad);
    if (c.n === 'O1') sum += c.a/5.3*Math.cos(arg-ns*rad);
    if (c.n === 'K1') sum += c.a/7.4*Math.cos(arg+ns*rad);
    if (c.n === 'S2') sum += c.a/12*Math.cos(arg+(2*h+ns)*rad);
  }
  if (!Number.isFinite(sum)) throw new Error('Ne eblis kalkuli validan akvonivelon.');
  return sum/100;
}

function nivJe_(ms, rows) {
  const d = new Date(ms);
  return niv_(d.getUTCFullYear(), d.getUTCMonth()+1, d.getUTCDate(),
              d.getUTCHours()+d.getUTCMinutes()/60, rows);
}

function loknomoPorLenso_(lat, lon) {
  const cache = CacheService.getScriptCache();
  const key = 'maro-place-v1:' + lat.toFixed(5) + ':' + lon.toFixed(5);
  const hit = cache.get(key);
  if (hit !== null) return hit;
  const r = Maps.newGeocoder().reverseGeocode(lat, lon);
  if (!r || r.status === 'ZERO_RESULTS') return '';
  if (r.status !== 'OK') throw new Error(String(r.status));
  for (const typ of ['locality','postal_town','sublocality_level_1',
                     'sublocality','administrative_area_level_3']) {
    for (const result of r.results || []) {
      for (const part of result.address_components || []) {
        if ((part.types || []).includes(typ) && part.long_name) {
          const name = String(part.long_name).trim();
          cache.put(key, name, 21600);
          return name;
        }
      }
    }
  }
  return '';
}

function prepariLenson_(rows, momento) {
  const r = {bazo:rows.map(c => c.lens).join('\n')+' '+momento, loko:'', rimarko:''};
  let pos;
  for (const c of rows) {
    const lat = Number(c.lat);
    let lon = Number(c.lon);
    if (!c.lat || !c.lon || !Number.isFinite(lat) || !Number.isFinite(lon) ||
        Math.abs(lat)>90 || lon < -180 || lon > 360) {
      r.rimarko = 'Nevalidaj au mankantaj koordinatoj. Bonvolu enigi la loknomon.';
      return r;
    }
    if (lon > 180) lon -= 360;
    if (pos && (Math.abs(pos[0]-lat)>0.00001 || Math.abs(pos[1]-lon)>0.00001)) {
      r.rimarko = 'La datumoj enhavas plurajn poziciojn. Kontrolu la stacion antau kopiado.';
      return r;
    }
    pos = [lat,lon];
  }
  try {
    r.loko = loknomoPorLenso_(pos[0], pos[1]);
  } catch (err) {
    console.warn(String(err));
  }
  r.rimarko = r.loko
    ? 'Loknomo lau la koordinatoj ' + pos.join(', ') + '. Vi povas korekti ghin.'
    : 'Neniu loknomo trovita por ' + pos.join(', ') + '. Bonvolu enigi nomon.';
  return r;
}

function addLink(input) {
  const t = parseSendoloko_(input && input.sendoloko);
  const data = prepariDatumojn_(input);
  const {avertoj,speco} = datumajRimarkoj_(data.text);
  const start = Date.parse(t.dato+'T00:00:00Z');
  const eventoj = [];
  let a = nivJe_(start-60000, data.rows);
  let b = nivJe_(start, data.rows);
  for (let i=0; i<1440; i++) {
    const ms = start+i*60000;
    const c = nivJe_(ms+60000, data.rows);
    const max = b>a && b>c;
    const min = b<a && b<c;
    if ((max && speco !== 'minimumoj') || (min && speco !== 'maksimumoj')) {
      eventoj.push({
        speco:max ? 'Maksimuma akvonivelo' : 'Minimuma akvonivelo',
        tempo:new Date(ms).toISOString().slice(0,16).replace('T',' ')+' UTK',
        nivelo:(Math.round(b*10)/10).toFixed(1).replace('.',',')+' m'
      });
    }
    a=b; b=c;
  }
  return {
    dato:t.dato, horo:t.horo, unuo:'m',
    nivelo:speco ? null : String(Math.round(nivJe_(t.time,data.rows)*1e6)/1e6).replace('.',','),
    eventoj, avertoj, lenso:prepariLenson_(data.rows,t.momento)
  };
}

function getCurve(input) {
  const t = parseSendoloko_(input && input.sendoloko);
  const data = prepariDatumojn_(input);
  const points = [];
  if (!datumajRimarkoj_(data.text).speco) {
    for (let i=-720; i<=720; i+=10) {
      const ms = t.time+i*60000;
      const d = new Date(ms).toISOString();
      points.push({t:ms, h:nivJe_(ms,data.rows),
        label:d.slice(8,10)+'.'+d.slice(5,7)+'. '+d.slice(11,16)});
    }
  }
  return {points, startLabel:points.length ? points[0].label : '',
    endLabel:points.length ? points[points.length-1].label : ''};
}

// Loka kontrolo sen reta peto. Rulu en la Apps-Script-redaktilo.
function testiTiconFiltrilon() {
  const extra = Array.from(TICON_ESCEPTOJ, n =>
    '50.72738,1.57766,'+n+',999999,0').join('\n');
  const a = prepariDatumojn_({povumo:''}).rows;
  const b = prepariDatumojn_({povumo:DEFAULT_POVUMO+'\n'+extra}).rows;
  if (a.length !== 44 || b.length !== 44 ||
      a.map(x=>x.lens).join('\n') !== b.map(x=>x.lens).join('\n') ||
      DEFAULT_POVUMO.split('\n').some(l=>TICON_ESCEPTOJ.has(l.split(',')[2]))) {
    throw new Error('La kontrolo de la TICON-filtrilo malsukcesis.');
  }
  console.log('En ordo: 44 konstituantoj; la ses aldonitaj vicoj ne estas uzataj.');
}
