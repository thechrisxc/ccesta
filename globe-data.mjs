// Taiwan-standard (zh-TW) region names, short city labels, extra rail/bus cities,
// and unbranded 3D-shaded CCESTA transport sprites.

export const TW_REGIONS = {
  TW:'台灣',HK:'香港',MO:'澳門',JP:'日本',KR:'韓國',KP:'北韓',CN:'中國',MN:'蒙古',
  TH:'泰國',SG:'新加坡',MY:'馬來西亞',VN:'越南',ID:'印尼',PH:'菲律賓',KH:'柬埔寨',
  LA:'寮國',MM:'緬甸',BN:'汶萊',TL:'東帝汶',
  IN:'印度',LK:'斯里蘭卡',MV:'馬爾地夫',NP:'尼泊爾',BT:'不丹',BD:'孟加拉',PK:'巴基斯坦',
  AE:'阿拉伯聯合大公國',QA:'卡達',SA:'沙烏地阿拉伯',OM:'阿曼',KW:'科威特',BH:'巴林',
  JO:'約旦',IL:'以色列',PS:'巴勒斯坦',LB:'黎巴嫩',TR:'土耳其',IR:'伊朗',IQ:'伊拉克',
  GE:'喬治亞',AM:'亞美尼亞',AZ:'亞塞拜然',KZ:'哈薩克',UZ:'烏茲別克',KG:'吉爾吉斯',
  TJ:'塔吉克',TM:'土庫曼',
  AT:'奧地利',SK:'斯洛伐克',CZ:'捷克',HU:'匈牙利',PL:'波蘭',DE:'德國',CH:'瑞士',
  LI:'列支敦斯登',FR:'法國',MC:'摩納哥',BE:'比利時',NL:'荷蘭',LU:'盧森堡',
  GB:'英國',IE:'愛爾蘭',ES:'西班牙',PT:'葡萄牙',AD:'安道爾',IT:'義大利',
  VA:'梵蒂岡',SM:'聖馬利諾',MT:'馬爾他',GR:'希臘',CY:'賽普勒斯',
  DK:'丹麥',SE:'瑞典',NO:'挪威',FI:'芬蘭',IS:'冰島',FO:'法羅群島',GL:'格陵蘭',
  EE:'愛沙尼亞',LV:'拉脫維亞',LT:'立陶宛',
  HR:'克羅埃西亞',SI:'斯洛維尼亞',BA:'波士尼亞與赫塞哥維納',RS:'塞爾維亞',
  ME:'蒙特內哥羅',MK:'北馬其頓',AL:'阿爾巴尼亞',XK:'科索沃',BG:'保加利亞',
  RO:'羅馬尼亞',MD:'摩爾多瓦',UA:'烏克蘭',BY:'白俄羅斯',RU:'俄羅斯',
  US:'美國',CA:'加拿大',MX:'墨西哥',GT:'瓜地馬拉',BZ:'貝里斯',HN:'宏都拉斯',
  SV:'薩爾瓦多',NI:'尼加拉瓜',CR:'哥斯大黎加',PA:'巴拿馬',CU:'古巴',JM:'牙買加',
  DO:'多明尼加',HT:'海地',BS:'巴哈馬',PR:'波多黎各',
  BR:'巴西',AR:'阿根廷',CL:'智利',PE:'秘魯',CO:'哥倫比亞',EC:'厄瓜多',
  BO:'玻利維亞',UY:'烏拉圭',PY:'巴拉圭',VE:'委內瑞拉',
  AU:'澳洲',NZ:'紐西蘭',FJ:'斐濟',PG:'巴布亞紐幾內亞',PW:'帛琉',GU:'關島',
  MP:'北馬利安納群島',WS:'薩摩亞',TO:'東加',VU:'萬那杜',SB:'索羅門群島',
  MH:'馬紹爾群島',FM:'密克羅尼西亞',KI:'吉里巴斯',TV:'吐瓦魯',NR:'諾魯',
  PF:'法屬玻里尼西亞',NC:'新喀里多尼亞',
  EG:'埃及',MA:'摩洛哥',TN:'突尼西亞',DZ:'阿爾及利亞',ZA:'南非',KE:'肯亞',
  TZ:'坦尚尼亞',ET:'衣索比亞',NA:'納米比亞',BW:'波札那',ZW:'辛巴威',ZM:'尚比亞',
  MU:'模里西斯',SC:'塞席爾',MG:'馬達加斯加',NG:'奈及利亞',GH:'迦納',SN:'塞內加爾',
  RW:'盧安達',UG:'烏干達'
};

export const EN_REGIONS = {
  TW:'Taiwan',HK:'Hong Kong',MO:'Macao',TR:'Türkiye',CZ:'Czechia',
  AT:'Austria',SK:'Slovakia',ES:'Spain',HU:'Hungary',JP:'Japan',TH:'Thailand',
  DE:'Germany',FR:'France',IT:'Italy',CH:'Switzerland',NL:'Netherlands',BE:'Belgium',
  PT:'Portugal',GR:'Greece',PL:'Poland',SG:'Singapore',MY:'Malaysia',ID:'Indonesia',
  US:'United States',GB:'United Kingdom',KR:'South Korea',AE:'UAE',
  VN:'Vietnam',LA:'Laos',RU:'Russia',CN:'China',BA:'Bosnia & Herzegovina'
};

let intlEn = null, intlZh = null;
try {
  intlEn = new Intl.DisplayNames(['en'], { type: 'region' });
  intlZh = new Intl.DisplayNames(['zh-TW'], { type: 'region' });
} catch {}

export function regionName(cc, lang, worldNames = {}) {
  const code = (cc || '').toUpperCase();
  if (lang === 'zh-Hant') {
    if (TW_REGIONS[code]) return TW_REGIONS[code];
    try { const n = intlZh?.of(code); if (n && n !== code) return n; } catch {}
    return worldNames[code] || code;
  }
  if (EN_REGIONS[code]) return EN_REGIONS[code];
  if (worldNames[code]) return worldNames[code];
  try { const n = intlEn?.of(code); if (n && n !== code) return n; } catch {}
  return code;
}

import { EN_CITY } from './locale.mjs?v=18';

// Clean short city names for the globe map (inherits EN_CITY from locale.mjs)
const SHORT_EN = { ...EN_CITY, IAD:'Washington', DCA:'Washington', ONT:'Los Angeles' };

const SHORT_ZH = {
  TPE:'台北',TSA:'台北',KHH:'高雄',RMQ:'台中',TNN:'台南',CYI:'嘉義',HUN:'花蓮',TTT:'台東',
  MZG:'澎湖',KNH:'金門',LZN:'馬祖',MFK:'馬祖',GNI:'綠島',KYD:'蘭嶼',HKG:'香港',MFM:'澳門',
  NRT:'東京',HND:'東京',KIX:'大阪',ITM:'大阪',UKB:'神戶',CTS:'札幌',HKD:'函館',
  AKJ:'旭川',SDJ:'仙台',NGO:'名古屋',KMQ:'金澤',OKJ:'岡山',HIJ:'廣島',TAK:'高松',
  MYJ:'松山',KCZ:'高知',FUK:'福岡',KMJ:'熊本',KOJ:'鹿兒島',NGS:'長崎',OIT:'大分',
  KMI:'宮崎',HSG:'佐賀',OKA:'沖繩',ISG:'石垣島',MMY:'宮古島',AOJ:'青森',AXT:'秋田',
  KIJ:'新潟',IBR:'茨城',FSZ:'靜岡',
  ICN:'首爾',GMP:'首爾',PUS:'釜山',CJU:'濟州島',TAE:'大邱',CJJ:'清州',
  BKK:'曼谷',DMK:'曼谷',CNX:'清邁',HKT:'普吉島',USM:'蘇美島',KBV:'喀比',
  SIN:'新加坡',KUL:'吉隆坡',PEN:'檳城',BKI:'沙巴',LGK:'蘭卡威',
  SGN:'胡志明市',HAN:'河內',DAD:'峴港',PQC:'富國島',CXR:'芽莊',
  MNL:'馬尼拉',CEB:'宿霧',MPH:'長灘島',CRK:'克拉克',DPS:'峇里島',CGK:'雅加達',
  PNH:'金邊',SAI:'暹粒',VTE:'永珍',RGN:'仰光',
  PVG:'上海',SHA:'上海',PEK:'北京',PKX:'北京',CAN:'廣州',SZX:'深圳',
  TFU:'成都',CTU:'成都',CKG:'重慶',HGH:'杭州',NKG:'南京',XMN:'廈門',FOC:'福州',
  WUH:'武漢',XIY:'西安',TAO:'青島',
  VIE:'維也納',SZG:'薩爾斯堡',INN:'因斯布魯克',PRG:'布拉格',BTS:'布拉提斯拉瓦',BUD:'布達佩斯',BCN:'巴塞隆納',
  MAD:'馬德里',AGP:'馬拉加',SVQ:'塞維亞',GRX:'格拉納達',LIS:'里斯本',OPO:'波多',
  LHR:'倫敦',LGW:'倫敦',STN:'倫敦',EDI:'愛丁堡',MAN:'曼徹斯特',DUB:'都柏林',
  CDG:'巴黎',ORY:'巴黎',NCE:'尼斯',LYS:'里昂',MRS:'馬賽',BOD:'波爾多',AMS:'阿姆斯特丹',BRU:'布魯塞爾',
  FRA:'法蘭克福',MUC:'慕尼黑',BER:'柏林',DUS:'杜塞道夫',HAM:'漢堡',
  ZRH:'蘇黎世',GVA:'日內瓦',FCO:'羅馬',MXP:'米蘭',LIN:'米蘭',VCE:'威尼斯',
  FLR:'佛羅倫斯',NAP:'拿坡里',PMO:'巴勒莫',CTA:'卡塔尼亞',CPH:'哥本哈根',ARN:'斯德哥爾摩',OSL:'奧斯陸',
  HEL:'赫爾辛基',KEF:'雷克雅維克',WAW:'華沙',KRK:'克拉科夫',ATH:'雅典',JTR:'聖托里尼',JMK:'米克諾斯',
  ZAG:'札格瑞布',DBV:'杜布羅夫尼克',SPU:'斯普利特',ZAD:'札達爾',LJU:'盧比安納',IST:'伊斯坦堡',SAW:'伊斯坦堡',
  DXB:'杜拜',AUH:'阿布達比',DOH:'杜哈',DEL:'新德里',BOM:'孟買',CMB:'可倫坡',
  MLE:'馬爾地夫',CAI:'開羅',
  LAX:'洛杉磯',ONT:'洛杉磯',SFO:'舊金山',SJC:'聖荷西',SEA:'西雅圖',SAN:'聖地牙哥',
  LAS:'拉斯維加斯',HNL:'檀香山',JFK:'紐約',EWR:'紐約',LGA:'紐約',BOS:'波士頓',
  ORD:'芝加哥',IAH:'休士頓',DFW:'達拉斯',ATL:'亞特蘭大',MIA:'邁阿密',IAD:'華盛頓',
  DEN:'丹佛',PHX:'鳳凰城',YVR:'溫哥華',YYZ:'多倫多',YUL:'蒙特婁',YYC:'卡加利',
  MEX:'墨西哥城',SYD:'雪梨',MEL:'墨爾本',BNE:'布里斯本',PER:'伯斯',
  AKL:'奧克蘭',CHC:'基督城',ZQN:'皇后鎮',GUM:'關島',ROR:'帛琉'
};

// Popular rail / bus / road-trip destinations without major IATA airports
// Format matches airports.json: [code, cityEn, label, cc, lat, lon, zhName]
export const EXTRA_CITIES = [
  // Japan
  ['C:KYO','Kyoto','Kyoto (City / Rail)','JP',35.012,135.768,'京都'],
  ['C:UJI','Uji','Uji (City / Rail)','JP',34.884,135.8,'宇治'],
  ['C:NAR','Nara','Nara (City / Rail)','JP',34.685,135.805,'奈良'],
  ['C:HKN','Hakone','Hakone (City / Rail)','JP',35.232,139.107,'箱根'],
  ['C:KMK','Kamakura','Kamakura (City / Rail)','JP',35.319,139.547,'鎌倉'],
  ['C:YKH','Yokohama','Yokohama (City / Rail)','JP',35.444,139.638,'橫濱'],
  ['C:NKK','Nikko','Nikko (City / Rail)','JP',36.75,139.61,'日光'],
  ['C:KAW','Kawaguchiko','Fujikawaguchiko (City)','JP',35.498,138.768,'河口湖 富士山'],
  ['C:KRZ','Karuizawa','Karuizawa (Town / Rail)','JP',36.348,138.636,'輕井澤'],
  ['C:SHK','Shirakawa-go','Shirakawa-go (Village / Bus)','JP',36.257,136.906,'白川鄉 合掌村'],
  ['C:TKY','Takayama','Takayama (City / Rail)','JP',36.146,137.252,'高山 飛驒高山'],
  ['C:YKF','Yufuin','Yufuin (Town / Rail)','JP',33.265,131.355,'由布院 湯布院'],
  ['C:OTR','Otaru','Otaru (City / Rail)','JP',43.191,140.995,'小樽'],
  ['C:FRN','Furano','Furano & Biei (Town / Rail)','JP',43.342,142.383,'富良野 美瑛'],
  // Korea
  ['C:GYJ','Gyeongju','Gyeongju (City / Rail)','KR',35.856,129.225,'慶州'],
  // Europe
  ['C:HAL','Hallstatt','Hallstatt (City / Rail)','AT',47.562,13.649,'哈修塔特'],
  ['C:CKR','Český Krumlov','Cesky Krumlov (City / Bus)','CZ',48.813,14.317,'庫倫洛夫 CK小鎮'],
  ['C:KVA','Karlovy Vary','Karlovy Vary (City / Bus)','CZ',50.232,12.871,'卡羅維瓦利'],
  ['C:INT','Interlaken','Interlaken (City / Rail)','CH',46.686,7.863,'因特拉肯'],
  ['C:ZMT','Zermatt','Zermatt (City / Rail)','CH',46.021,7.749,'策馬特'],
  ['C:GDW','Grindelwald','Grindelwald (Village / Rail)','CH',46.624,8.041,'格林德瓦 少女峰'],
  ['C:LTR','Lauterbrunnen','Lauterbrunnen (Village / Rail)','CH',46.593,7.909,'勞特布魯嫩 瀑布鎮'],
  ['C:LUC','Lucerne','Lucerne (City / Rail)','CH',47.05,8.309,'琉森'],
  ['C:MTR','Montreux','Montreux (City / Rail)','CH',46.431,6.911,'蒙特勒'],
  ['C:BRG','Bruges','Bruges (City / Rail)','BE',51.209,3.224,'布魯日'],
  ['C:GNT','Ghent','Ghent (City / Rail)','BE',51.054,3.717,'根特'],
  ['C:COL','Colmar','Colmar (City / Rail)','FR',48.079,7.359,'科爾馬'],
  ['C:ANX','Annecy','Annecy (City / Rail)','FR',45.899,6.129,'安納西'],
  ['C:MSM','Mont-Saint-Michel','Mont-Saint-Michel (Bus)','FR',48.636,-1.511,'聖米歇爾山'],
  ['C:AVN','Avignon','Avignon (City / Rail)','FR',43.949,4.806,'亞維農 普羅旺斯'],
  ['C:CTQ','Cinque Terre','Cinque Terre (Rail)','IT',44.127,9.71,'五漁村'],
  ['C:AMF','Amalfi','Amalfi (Coast / Ferry)','IT',40.634,14.603,'阿瑪菲'],
  ['C:POS','Positano','Positano (Coast / Ferry)','IT',40.628,14.485,'波西塔諾'],
  ['C:COM','Lake Como','Lake Como (Town / Rail)','IT',45.986,9.259,'科莫湖 科莫'],
  ['C:SIE','Siena','Siena (City / Bus)','IT',43.319,11.331,'西恩納 托斯卡尼'],
  ['C:DLP','Dolomites','Dolomites / Cortina (Road)','IT',46.54,12.136,'多洛米堤 多洛米蒂'],
  ['C:TOL','Toledo','Toledo (City / Rail)','ES',39.863,-4.027,'托雷多'],
  ['C:CRD','Córdoba','Cordoba (City / Rail)','ES',37.888,-4.779,'哥多華'],
  ['C:SGV','Segovia','Segovia (City / Rail)','ES',40.943,-4.109,'塞哥維亞'],
  ['C:RND','Ronda','Ronda (Town / Road)','ES',36.742,-5.167,'隆達'],
  ['C:SNT','Sintra','Sintra (City / Rail)','PT',38.798,-9.39,'辛特拉'],
  ['C:BLD','Bled','Lake Bled (City / Bus)','SI',46.368,14.114,'布萊德湖'],
  ['C:BTH','Bath','Bath (City / Rail)','GB',51.381,-2.36,'巴斯'],
  ['C:OXF','Oxford','Oxford (City / Rail)','GB',51.752,-1.258,'牛津'],
  ['C:HDB','Heidelberg','Heidelberg (City / Rail)','DE',49.399,8.672,'海德堡'],
  ['C:RTB','Rothenburg','Rothenburg ob der Tauber (Rail)','DE',49.377,10.179,'羅騰堡'],
  ['C:FUS','Füssen','Fussen / Neuschwanstein (Rail)','DE',47.569,10.7,'富森 新天鵝堡'],
  ['C:LOF','Lofoten','Lofoten Islands (Road / Ferry)','NO',68.209,13.883,'羅浮敦群島 羅浮敦'],
  // North America
  ['C:BNF','Banff','Banff (Town / Road)','CA',51.178,-115.571,'班夫'],
  // Taiwan
  ['C:JFN','Jiufen','Jiufen (Town / Bus)','TW',25.109,121.845,'九份 瑞芳'],
  ['C:YIL','Yilan','Yilan (City / Rail)','TW',24.757,121.753,'宜蘭'],
  ['C:HSZ','Hsinchu','Hsinchu (City / Rail)','TW',24.804,120.969,'新竹'],
  ['C:CHG','Changhua','Changhua / Lukang (Rail)','TW',24.082,120.538,'彰化 鹿港'],
  ['C:SML','Sun Moon Lake','Sun Moon Lake (Town)','TW',23.862,120.916,'日月潭'],
  ['C:ALS','Alishan','Alishan (Mountain / Rail)','TW',23.51,120.802,'阿里山'],
  ['C:KNT','Kenting','Kenting (Town / Road)','TW',21.946,120.797,'墾丁'],
  ['C:XLQ','Xiaoliuqiu','Xiaoliuqiu (Island / Ferry)','TW',22.339,120.369,'小琉球 琉球嶼']
];

export function shortCity(place, lang) {
  if (!place) return '';
  const code = place[0];
  if (lang === 'zh-Hant') {
    if (place[6]) return place[6].split(' ')[0];
    if (SHORT_ZH[code]) return SHORT_ZH[code];
  }
  if (SHORT_EN[code]) return SHORT_EN[code];
  return (place[1] || place[2] || code).replace(/\s*\([^)]*\)\s*$/, '');
}

export function placeDisplayCode(place) {
  return place[0].startsWith('C:') ? '●' : place[0];
}

// 5 sleek, unbranded, 3D-shaded CCESTA transport sprites (pearl white + champagne gold #EFD5A0 + slate glass).
// `flight` faces RIGHT (0 deg) so rotating by projected heading aligns the nose accurately.
// Ground/sea modes are 3/4 isometric facing RIGHT, gently pitched & mirrored horizontally when heading left.
const SVGS = {
  flight: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
    <defs>
      <filter id="sh" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="0" dy="8" stdDeviation="7" flood-color="#000" flood-opacity=".55"/></filter>
      <linearGradient id="body" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="52%" stop-color="#f2ede3"/><stop offset="100%" stop-color="#b9b0a1"/></linearGradient>
      <linearGradient id="wing" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#cfc7b9"/><stop offset="55%" stop-color="#f8f4ec"/><stop offset="100%" stop-color="#e3dcd0"/></linearGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f7e3b8"/><stop offset="55%" stop-color="#e2be78"/><stop offset="100%" stop-color="#9e7638"/></linearGradient>
    </defs>
    <g filter="url(#sh)">
      <!-- Engines -->
      <rect x="122" y="72" width="32" height="14" rx="7" fill="url(#gold)"/>
      <rect x="122" y="170" width="32" height="14" rx="7" fill="url(#gold)"/>
      <ellipse cx="152" cy="79" rx="3" ry="6" fill="#232830"/>
      <ellipse cx="152" cy="177" rx="3" ry="6" fill="#232830"/>
      <!-- Main wings -->
      <path d="M158 117 L112 22 L95 22 L114 117 Z" fill="url(#wing)"/>
      <path d="M158 139 L112 234 L95 234 L114 139 Z" fill="url(#wing)"/>
      <path d="M112 22 L104 22 L108 32 L116 30 Z" fill="url(#gold)"/>
      <path d="M112 234 L104 234 L108 224 L116 226 Z" fill="url(#gold)"/>
      <!-- Tailplanes -->
      <path d="M62 121 L34 80 L23 80 L38 122 Z" fill="url(#wing)"/>
      <path d="M62 135 L34 176 L23 176 L38 134 Z" fill="url(#wing)"/>
      <!-- Fuselage -->
      <path d="M22 128 C22 119 46 112 88 112 L182 112 C214 112 236 121 238 128 C236 135 214 144 182 144 L88 144 C46 144 22 137 22 128 Z" fill="url(#body)"/>
      <!-- Subtle gold spine / tail fin -->
      <path d="M24 128 L66 123 L66 133 Z" fill="url(#gold)"/>
      <path d="M26 128 L58 128" stroke="#fff7e2" stroke-width="2" stroke-linecap="round" opacity=".7"/>
      <!-- Cockpit glass -->
      <path d="M206 119 C216 120 223 124 224 128 C223 132 216 136 206 137 L202 132 C207 131 210 130 210 128 C210 126 207 125 202 124 Z" fill="#18202a"/>
      <!-- Cabin window dots -->
      <g fill="#2d3642" opacity=".75">
        <circle cx="96" cy="119" r="1.5"/><circle cx="108" cy="119" r="1.5"/><circle cx="120" cy="119" r="1.5"/><circle cx="132" cy="119" r="1.5"/><circle cx="144" cy="119" r="1.5"/><circle cx="156" cy="119" r="1.5"/><circle cx="168" cy="119" r="1.5"/><circle cx="180" cy="119" r="1.5"/>
        <circle cx="96" cy="137" r="1.5"/><circle cx="108" cy="137" r="1.5"/><circle cx="120" cy="137" r="1.5"/><circle cx="132" cy="137" r="1.5"/><circle cx="144" cy="137" r="1.5"/><circle cx="156" cy="137" r="1.5"/><circle cx="168" cy="137" r="1.5"/><circle cx="180" cy="137" r="1.5"/>
      </g>
    </g>
  </svg>`,

  bus: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
    <defs>
      <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="9" stdDeviation="7" flood-color="#000" flood-opacity=".58"/></filter>
      <linearGradient id="roof" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fffdf8"/><stop offset="100%" stop-color="#dcd3c3"/></linearGradient>
      <linearGradient id="side" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f3ece0"/><stop offset="100%" stop-color="#c9beab"/></linearGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#d4ad63"/><stop offset="50%" stop-color="#f2d9a5"/><stop offset="100%" stop-color="#b68c44"/></linearGradient>
      <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2c3846"/><stop offset="100%" stop-color="#11161d"/></linearGradient>
    </defs>
    <g filter="url(#sh)">
      <!-- Roof -->
      <path d="M36 92 L62 72 L196 72 C210 72 220 79 224 92 L202 104 L36 104 Z" fill="url(#roof)"/>
      <rect x="98" y="77" width="46" height="10" rx="3" fill="#bdb3a2"/>
      <!-- Body -->
      <path d="M30 96 C30 89 36 84 44 84 L196 84 C213 84 225 97 228 116 L230 154 C230 163 223 169 214 169 L42 169 C35 169 30 163 30 155 Z" fill="url(#side)"/>
      <!-- Gold lower beltline -->
      <path d="M30 140 L229 140 L230 154 C230 163 223 169 214 169 L42 169 C35 169 30 163 30 155 Z" fill="url(#gold)"/>
      <!-- Windows -->
      <path d="M40 96 L186 96 C191 96 194 99 194 104 L194 131 L40 131 Z" fill="url(#glass)"/>
      <g stroke="#404e5e" stroke-width="2"><line x1="76" y1="96" x2="76" y2="131"/><line x1="114" y1="96" x2="114" y2="131"/><line x1="152" y1="96" x2="152" y2="131"/></g>
      <!-- Curved front windshield -->
      <path d="M200 94 C212 95 221 105 224 120 L226 135 L200 135 Z" fill="url(#glass)"/>
      <!-- Headlight & taillight -->
      <rect x="219" y="150" width="9" height="6" rx="2" fill="#fff9e6"/>
      <rect x="30" y="148" width="5" height="10" rx="2" fill="#b84238"/>
      <!-- Wheels -->
      <circle cx="78" cy="168" r="18" fill="#181b20"/><circle cx="78" cy="168" r="9" fill="#c7c0b4"/><circle cx="78" cy="168" r="4" fill="#3a3f47"/>
      <circle cx="184" cy="168" r="18" fill="#181b20"/><circle cx="184" cy="168" r="9" fill="#c7c0b4"/><circle cx="184" cy="168" r="4" fill="#3a3f47"/>
    </g>
  </svg>`,

  train: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
    <defs>
      <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="9" stdDeviation="7" flood-color="#000" flood-opacity=".58"/></filter>
      <linearGradient id="body" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="60%" stop-color="#ece5d8"/><stop offset="100%" stop-color="#bfb5a3"/></linearGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#c99f54"/><stop offset="55%" stop-color="#f5dea9"/><stop offset="100%" stop-color="#b58a40"/></linearGradient>
      <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2e3b4a"/><stop offset="100%" stop-color="#10151c"/></linearGradient>
    </defs>
    <g filter="url(#sh)">
      <!-- Pantograph -->
      <path d="M132 94 L146 78 L160 94 M138 78 L154 78" fill="none" stroke="#c8bba8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Rear car -->
      <rect x="20" y="96" width="76" height="58" rx="8" fill="url(#body)"/>
      <rect x="20" y="96" width="76" height="10" rx="5" fill="#9ea3aa"/>
      <rect x="20" y="136" width="76" height="9" fill="url(#gold)"/>
      <rect x="28" y="112" width="60" height="17" rx="3" fill="url(#glass)"/>
      <!-- Coupler -->
      <rect x="94" y="106" width="8" height="42" fill="#2b3038"/>
      <!-- Lead sleek locomotive -->
      <path d="M100 96 L186 96 C206 96 226 114 236 138 C238 146 233 154 223 154 L100 154 Z" fill="url(#body)"/>
      <path d="M100 96 L184 96 C191 96 198 99 204 104 L100 104 Z" fill="#9ea3aa"/>
      <path d="M100 136 L234 136 C237 141 236 146 233 149 L100 145 Z" fill="url(#gold)"/>
      <rect x="110" y="112" width="64" height="17" rx="3" fill="url(#glass)"/>
      <!-- Slanted cab window -->
      <path d="M184 108 L206 108 C215 114 222 122 226 130 L184 130 Z" fill="url(#glass)"/>
      <ellipse cx="228" cy="144" rx="4" ry="2.5" fill="#fff9e6"/>
      <!-- Undercarriage / bogies -->
      <rect x="24" y="152" width="202" height="10" rx="4" fill="#22262d"/>
      <g fill="#121418"><circle cx="42" cy="162" r="8"/><circle cx="76" cy="162" r="8"/><circle cx="122" cy="162" r="8"/><circle cx="154" cy="162" r="8"/><circle cx="198" cy="162" r="8"/></g>
    </g>
  </svg>`,

  car: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
    <defs>
      <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="9" stdDeviation="7" flood-color="#000" flood-opacity=".58"/></filter>
      <linearGradient id="body" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#f7e3b8"/><stop offset="55%" stop-color="#e3c07c"/><stop offset="100%" stop-color="#a8803c"/></linearGradient>
      <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2f3c4c"/><stop offset="100%" stop-color="#11161d"/></linearGradient>
    </defs>
    <g filter="url(#sh)">
      <path d="M40 132 L64 96 C70 88 79 84 90 84 L152 84 C164 84 175 90 183 100 L204 126 L220 131 C228 134 232 141 232 150 L232 160 C232 166 227 170 220 170 L38 170 C31 170 26 165 26 158 L26 146 C26 138 32 133 40 132 Z" fill="url(#body)"/>
      <path d="M72 122 L88 96 C91 93 95 92 100 92 L148 92 C156 92 163 96 168 103 L184 122 Z" fill="url(#glass)"/>
      <line x1="126" y1="92" x2="126" y2="122" stroke="#d8b46e" stroke-width="4"/>
      <rect x="218" y="142" width="12" height="6" rx="3" fill="#fff9e6"/>
      <rect x="26" y="142" width="8" height="7" rx="2" fill="#b84238"/>
      <circle cx="76" cy="168" r="20" fill="#171a20"/><circle cx="76" cy="168" r="10" fill="#d8d1c5"/><circle cx="76" cy="168" r="4" fill="#3a3f47"/>
      <circle cx="184" cy="168" r="20" fill="#171a20"/><circle cx="184" cy="168" r="10" fill="#d8d1c5"/><circle cx="184" cy="168" r="4" fill="#3a3f47"/>
    </g>
  </svg>`,

  ferry: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
    <defs>
      <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="9" stdDeviation="7" flood-color="#000" flood-opacity=".55"/></filter>
      <linearGradient id="hull" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="70%" stop-color="#e3dccf"/><stop offset="100%" stop-color="#b7ae9e"/></linearGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#c99f54"/><stop offset="50%" stop-color="#f4dda8"/><stop offset="100%" stop-color="#b0863e"/></linearGradient>
    </defs>
    <g filter="url(#sh)">
      <!-- Funnel -->
      <path d="M84 96 L90 70 L114 70 L118 96 Z" fill="url(#gold)"/>
      <rect x="88" y="70" width="27" height="6" rx="2" fill="#232830"/>
      <!-- Upper & lower cabin -->
      <path d="M62 114 L70 94 L162 94 L178 114 Z" fill="#fffdf8"/>
      <path d="M46 134 L54 112 L182 112 L198 134 Z" fill="url(#hull)"/>
      <rect x="74" y="100" width="84" height="8" rx="3" fill="#1b232e"/>
      <rect x="58" y="119" width="118" height="9" rx="3" fill="#1b232e"/>
      <!-- Hull -->
      <path d="M24 134 L232 134 L212 164 C208 169 202 172 195 172 L46 172 C38 172 32 167 30 160 Z" fill="url(#hull)"/>
      <path d="M30 156 L217 156 L212 164 C208 169 202 172 195 172 L46 172 C39 172 33 167 30 160 Z" fill="url(#gold)"/>
    </g>
  </svg>`
};

export async function loadTransportSprites() {
  const out = {};
  await Promise.all(Object.entries(SVGS).map(([k, svg]) => new Promise(resolve => {
    const img = new Image();
    img.onload = () => { out[k] = img; resolve(); };
    img.onerror = () => resolve();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  })));
  return out;
}
