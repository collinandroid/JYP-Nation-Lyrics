import { getAlbumById } from '../data/discography';
import { ALL_MEMBERS, getFeaturedArtistsForSong } from './constants';
import type { ArtistId, LyricTab, MemberInfo, Song } from '../types';

export type SectionKey =
  | 'intro'
  | 'verse'
  | 'pre_chorus'
  | 'chorus'
  | 'post_chorus'
  | 'bridge'
  | 'outro';

export type SectionHeaderMap = Record<SectionKey, string>;

export interface LanguageDefinition {
  /** BCP-47 locale code (e.g., zh-CN, zh-TW, yue, es, fr, ar) */
  code: string;
  /** English display name */
  name: string;
  /** Native script display name */
  nativeName: string;
  /** Text direction */
  dir?: 'ltr' | 'rtl';
  /** Pinned group for picker UX */
  featured?: boolean;
  /** Localized phrase for "Lyrics of" (used by fallback template) */
  lyricsOf?: string;
  /** Optional custom top song header template; null omits top header completely (English) */
  headerTemplate?: string | null;
  /** Quotation marks wrapping {SongTitle} for fallback template */
  quotes?: [string, string];
  /** Structural section header translations (defaults to English when omitted) */
  sections?: Partial<SectionHeaderMap>;
  /** Extra lookup aliases for legacy saved tab names */
  aliases?: string[];
  /** Custom format for numbered Verse in languages like Korean ("[1절]") */
  verseFormat?: (num: string) => string;
}

export const ENGLISH_SECTIONS: SectionHeaderMap = {
  intro: 'Intro',
  verse: 'Verse',
  pre_chorus: 'Pre-Chorus',
  chorus: 'Chorus',
  post_chorus: 'Post-Chorus',
  bridge: 'Bridge',
  outro: 'Outro',
};

const ZH_CN_SECTIONS: SectionHeaderMap = {
  intro: '前奏',
  verse: '主歌',
  pre_chorus: '导歌',
  chorus: '副歌',
  post_chorus: '后副歌',
  bridge: '桥段',
  outro: '尾声',
};

const ZH_TW_SECTIONS: SectionHeaderMap = {
  intro: '前奏',
  verse: '主歌',
  pre_chorus: '導歌',
  chorus: '副歌',
  post_chorus: '後副歌',
  bridge: '橋段',
  outro: '尾聲',
};

const YUE_SECTIONS: SectionHeaderMap = {
  intro: '前奏',
  verse: '主歌',
  pre_chorus: '導歌',
  chorus: '副歌',
  post_chorus: '後副歌',
  bridge: '橋段',
  outro: '尾聲',
};

const KO_SECTIONS: SectionHeaderMap = {
  intro: '인트로',
  verse: '절',
  pre_chorus: '프리코러스',
  chorus: '후렴',
  post_chorus: '포스트코러스',
  bridge: '브릿지',
  outro: '아웃트로',
};

const ES_SECTIONS: SectionHeaderMap = {
  intro: 'Intro',
  verse: 'Verso',
  pre_chorus: 'Pre-Coro',
  chorus: 'Coro',
  post_chorus: 'Post-Coro',
  bridge: 'Puente',
  outro: 'Outro',
};

const FR_SECTIONS: SectionHeaderMap = {
  intro: 'Intro',
  verse: 'Couplet',
  pre_chorus: 'Pré-Refrain',
  chorus: 'Refrain',
  post_chorus: 'Post-Refrain',
  bridge: 'Pont',
  outro: 'Outro',
};

const PT_SECTIONS: SectionHeaderMap = {
  intro: 'Intro',
  verse: 'Verso',
  pre_chorus: 'Pré-Refrão',
  chorus: 'Refrão',
  post_chorus: 'Pós-Refrão',
  bridge: 'Ponte',
  outro: 'Outro',
};

const IT_SECTIONS: SectionHeaderMap = {
  intro: 'Intro',
  verse: 'Strofa',
  pre_chorus: 'Pre-Ritornello',
  chorus: 'Ritornello',
  post_chorus: 'Post-Ritornello',
  bridge: 'Bridge',
  outro: 'Outro',
};

const DE_SECTIONS: SectionHeaderMap = {
  intro: 'Intro',
  verse: 'Strophe',
  pre_chorus: 'Pre-Chorus',
  chorus: 'Refrain',
  post_chorus: 'Post-Chorus',
  bridge: 'Bridge',
  outro: 'Outro',
};

const RU_SECTIONS: SectionHeaderMap = {
  intro: 'Интро',
  verse: 'Куплет',
  pre_chorus: 'Пре-припев',
  chorus: 'Припев',
  post_chorus: 'Пост-припев',
  bridge: 'Бридж',
  outro: 'Аутро',
};

const UK_SECTIONS: SectionHeaderMap = {
  intro: 'Інтро',
  verse: 'Куплет',
  pre_chorus: 'Пре-приспів',
  chorus: 'Приспів',
  post_chorus: 'Пост-приспів',
  bridge: 'Бридж',
  outro: 'Аутро',
};

const PL_SECTIONS: SectionHeaderMap = {
  intro: 'Intro',
  verse: 'Zwrotka',
  pre_chorus: 'Pre-Chorus',
  chorus: 'Refren',
  post_chorus: 'Post-Chorus',
  bridge: 'Mostek',
  outro: 'Outro',
};

const NL_SECTIONS: SectionHeaderMap = {
  intro: 'Intro',
  verse: 'Couplet',
  pre_chorus: 'Pre-Chorus',
  chorus: 'Refrein',
  post_chorus: 'Post-Chorus',
  bridge: 'Bridge',
  outro: 'Outro',
};

const TR_SECTIONS: SectionHeaderMap = {
  intro: 'Giriş',
  verse: 'Bölüm',
  pre_chorus: 'Nakarat Öncesi',
  chorus: 'Nakarat',
  post_chorus: 'Nakarat Sonrası',
  bridge: 'Köprü',
  outro: 'Çıkış',
};

const SV_SECTIONS: SectionHeaderMap = {
  intro: 'Intro',
  verse: 'Vers',
  pre_chorus: 'Pre-Refräng',
  chorus: 'Refräng',
  post_chorus: 'Post-Refräng',
  bridge: 'Brygga',
  outro: 'Outro',
};

const NO_SECTIONS: SectionHeaderMap = {
  intro: 'Intro',
  verse: 'Vers',
  pre_chorus: 'Pre-Refreng',
  chorus: 'Refreng',
  post_chorus: 'Post-Refreng',
  bridge: 'Bro',
  outro: 'Outro',
};

const DA_SECTIONS: SectionHeaderMap = {
  intro: 'Intro',
  verse: 'Vers',
  pre_chorus: 'Pre-Omkvæd',
  chorus: 'Omkvæd',
  post_chorus: 'Post-Omkvæd',
  bridge: 'Bro',
  outro: 'Outro',
};

const FI_SECTIONS: SectionHeaderMap = {
  intro: 'Intro',
  verse: 'Säkeistö',
  pre_chorus: 'Esikertosäe',
  chorus: 'Kertosäe',
  post_chorus: 'Jälkikertosäe',
  bridge: 'Silta',
  outro: 'Outro',
};

const CS_SECTIONS: SectionHeaderMap = {
  intro: 'Intro',
  verse: 'Sloka',
  pre_chorus: 'Předrefrén',
  chorus: 'Refrén',
  post_chorus: 'Post-Refrén',
  bridge: 'Most',
  outro: 'Outro',
};

const HU_SECTIONS: SectionHeaderMap = {
  intro: 'Intro',
  verse: 'Versszak',
  pre_chorus: 'Előrefrén',
  chorus: 'Refrén',
  post_chorus: 'Utórefrén',
  bridge: 'Híd',
  outro: 'Outro',
};

const RO_SECTIONS: SectionHeaderMap = {
  intro: 'Intro',
  verse: 'Strofă',
  pre_chorus: 'Pre-Refren',
  chorus: 'Refren',
  post_chorus: 'Post-Refren',
  bridge: 'Punte',
  outro: 'Outro',
};

const EL_SECTIONS: SectionHeaderMap = {
  intro: 'Εισαγωγή',
  verse: 'Στροφή',
  pre_chorus: 'Προ-Ρεφρέν',
  chorus: 'Ρεφρέν',
  post_chorus: 'Μετά-Ρεφρέν',
  bridge: 'Γέφυρα',
  outro: 'Φινάλε',
};

/**
 * 160+ Global Languages Dictionary.
 * Explicitly separates Chinese into Simplified (zh-CN), Traditional (zh-TW), and Cantonese (yue).
 */
export const GLOBAL_LANGUAGES: LanguageDefinition[] = [
  // === Pinned Chinese Variants (explicitly separated) ===
  {
    code: 'zh-CN',
    name: 'Chinese (Simplified)',
    nativeName: '简体中文',
    featured: true,
    headerTemplate: '[Stray Kids《{title} (中文翻译)》歌词]',
    sections: ZH_CN_SECTIONS,
    aliases: ['chinese (simplified)', 'simplified chinese', 'mandarin simplified', 'zh-hans', 'zh', 'chinese'],
  },
  {
    code: 'zh-TW',
    name: 'Chinese (Traditional)',
    nativeName: '繁體中文',
    featured: true,
    headerTemplate: '[Stray Kids《{title} (中文翻譯)》歌詞]',
    sections: ZH_TW_SECTIONS,
    aliases: ['chinese (traditional)', 'traditional chinese', 'mandarin traditional', 'zh-hant', 'zh-hk'],
  },
  {
    code: 'yue',
    name: 'Cantonese',
    nativeName: '粵語 (廣東話)',
    featured: true,
    headerTemplate: '[Stray Kids《{title} (粵語翻譯)》歌詞]',
    sections: YUE_SECTIONS,
    aliases: ['cantonese', 'yue chinese', '廣東話', '粵語', 'zh-yue'],
  },

  // === Primary / Core Featured Global Languages ===
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    featured: true,
    headerTemplate: null, // Omit top song header completely per spec
    sections: ENGLISH_SECTIONS,
    aliases: ['english'],
  },
  {
    code: 'ko',
    name: 'Korean',
    nativeName: '한국어',
    featured: true,
    headerTemplate: '[스트레이 키즈 “{title}” 가사]',
    sections: KO_SECTIONS,
    verseFormat: (num) => (num ? `${num}절` : '절'),
    aliases: ['korean', 'hangul'],
  },
  {
    code: 'ja',
    name: 'Japanese',
    nativeName: '日本語',
    featured: true,
    headerTemplate: '[Stray Kids「{title}」歌詞]',
    sections: ENGLISH_SECTIONS, // English headers per spec
    aliases: ['japanese', 'jp'],
  },
  {
    code: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    featured: true,
    headerTemplate: '[Letra de "{title}"{feat}]',
    sections: ES_SECTIONS,
    aliases: ['spanish', 'español'],
  },
  {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    featured: true,
    headerTemplate: '[Paroles de "{title}"{feat}]',
    sections: FR_SECTIONS,
    aliases: ['french', 'français'],
  },
  {
    code: 'pt',
    name: 'Portuguese',
    nativeName: 'Português',
    featured: true,
    headerTemplate: '[Letra de "{title}"{feat}]',
    sections: PT_SECTIONS,
    aliases: ['portuguese', 'pt-br', 'pt-pt', 'português'],
  },
  {
    code: 'de',
    name: 'German',
    nativeName: 'Deutsch',
    featured: true,
    headerTemplate: '[Songtext zu "{title}"{feat}]',
    sections: DE_SECTIONS,
    aliases: ['german', 'deutsch'],
  },
  {
    code: 'id',
    name: 'Indonesian',
    nativeName: 'Bahasa Indonesia',
    featured: true,
    headerTemplate: '[Lirik "{title}"{feat}]',
    sections: ENGLISH_SECTIONS,
    aliases: ['indonesian', 'bahasa indonesia'],
  },
  {
    code: 'tl',
    name: 'Tagalog',
    nativeName: 'Tagalog / Filipino',
    featured: true,
    headerTemplate: '[Titik ng "{title}"{feat}]',
    sections: ENGLISH_SECTIONS,
    aliases: ['tagalog', 'filipino', 'fil'],
  },
  {
    code: 'th',
    name: 'Thai',
    nativeName: 'ภาษาไทย',
    featured: true,
    headerTemplate: '[เนื้อเพลง "{title}"{feat}]',
    sections: ENGLISH_SECTIONS,
    aliases: ['thai'],
  },
  {
    code: 'vi',
    name: 'Vietnamese',
    nativeName: 'Tiếng Việt',
    featured: true,
    headerTemplate: '[Lời bài hát "{title}"{feat}]',
    sections: ENGLISH_SECTIONS,
    aliases: ['vietnamese'],
  },
  {
    code: 'ru',
    name: 'Russian',
    nativeName: 'Русский',
    featured: true,
    headerTemplate: '[Текст песни «{title}»{feat}]',
    sections: RU_SECTIONS,
    aliases: ['russian'],
  },
  {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    dir: 'rtl',
    featured: true,
    headerTemplate: '[كلمات أغنية "{title}"{feat}]',
    sections: ENGLISH_SECTIONS,
    aliases: ['arabic'],
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    featured: true,
    headerTemplate: '["{title}" के बोल{feat}]',
    sections: ENGLISH_SECTIONS,
    aliases: ['hindi'],
  },

  // === Full Global Catalog (140+ Additional Languages) ===
  { code: 'af', name: 'Afrikaans', nativeName: 'Afrikaans', lyricsOf: 'Lirieke van' },
  { code: 'sq', name: 'Albanian', nativeName: 'Shqip', lyricsOf: 'Teksti i' },
  { code: 'am', name: 'Amharic', nativeName: 'አማርኛ', lyricsOf: 'የዘፈን ግጥም' },
  { code: 'hy', name: 'Armenian', nativeName: 'Հայերեն', lyricsOf: 'Երգի բառեր՝' },
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া', lyricsOf: 'গীতৰ কথা' },
  { code: 'ay', name: 'Aymara', nativeName: 'Aymar aru', lyricsOf: 'Q\'uchu aru' },
  { code: 'az', name: 'Azerbaijani', nativeName: 'Azərbaycan', lyricsOf: 'Sözləri:' },
  { code: 'bm', name: 'Bambara', nativeName: 'Bamanankan', lyricsOf: 'Dɔnkili kumaw' },
  { code: 'eu', name: 'Basque', nativeName: 'Euskara', lyricsOf: 'Hitzak:' },
  { code: 'be', name: 'Belarusian', nativeName: 'Беларуская', lyricsOf: 'Тэкст песні', quotes: ['«', '»'], sections: RU_SECTIONS },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', lyricsOf: 'গানের কথা' },
  { code: 'bho', name: 'Bhojpuri', nativeName: 'भोजपुरी', lyricsOf: 'गीत के बोल' },
  { code: 'bs', name: 'Bosnian', nativeName: 'Bosanski', lyricsOf: 'Tekst pjesme' },
  { code: 'bg', name: 'Bulgarian', nativeName: 'Български', lyricsOf: 'Текст на песента', quotes: ['„', '“'] },
  { code: 'my', name: 'Burmese', nativeName: 'မြန်မာဘာသာ', lyricsOf: 'သီချင်းစာသား' },
  { code: 'ca', name: 'Catalan', nativeName: 'Català', lyricsOf: 'Lletra de', sections: ES_SECTIONS },
  { code: 'ceb', name: 'Cebuano', nativeName: 'Cebuano', lyricsOf: 'Mga liriko sa' },
  { code: 'ny', name: 'Chichewa', nativeName: 'Chichewa', lyricsOf: 'Mawu a nyimbo' },
  { code: 'co', name: 'Corsican', nativeName: 'Corsu', lyricsOf: 'Parolle di' },
  { code: 'hr', name: 'Croatian', nativeName: 'Hrvatski', lyricsOf: 'Tekst pjesme' },
  { code: 'cs', name: 'Czech', nativeName: 'Čeština', lyricsOf: 'Text písně', quotes: ['„', '“'], sections: CS_SECTIONS },
  { code: 'da', name: 'Danish', nativeName: 'Dansk', lyricsOf: 'Sangtekst til', sections: DA_SECTIONS },
  { code: 'dv', name: 'Dhivehi', nativeName: 'ދިވެހި', dir: 'rtl', lyricsOf: 'ލަވައިގެ ލިރިކްސް' },
  { code: 'doi', name: 'Dogri', nativeName: 'डोगरी', lyricsOf: 'गीत दे बोल' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands', lyricsOf: 'Songtekst van', sections: NL_SECTIONS },
  { code: 'dz', name: 'Dzongkha', nativeName: 'རྫོང་ཁ', lyricsOf: 'གླུ་ཚིག' },
  { code: 'eo', name: 'Esperanto', nativeName: 'Esperanto', lyricsOf: 'Kantoteksto de' },
  { code: 'et', name: 'Estonian', nativeName: 'Eesti', lyricsOf: 'Laulusõnad:' },
  { code: 'ee', name: 'Ewe', nativeName: 'Eʋegbe', lyricsOf: 'Ha ƒe nyawo' },
  { code: 'fj', name: 'Fijian', nativeName: 'Vosa Vakaviti', lyricsOf: 'Qaqanisere ni' },
  { code: 'fi', name: 'Finnish', nativeName: 'Suomi', lyricsOf: 'Sanat:', sections: FI_SECTIONS },
  { code: 'fy', name: 'Frisian', nativeName: 'Frysk', lyricsOf: 'Liettekst fan' },
  { code: 'ff', name: 'Fula', nativeName: 'Fulfulde', lyricsOf: 'Konngi jimol' },
  { code: 'gl', name: 'Galician', nativeName: 'Galego', lyricsOf: 'Letra de', sections: ES_SECTIONS },
  { code: 'ka', name: 'Georgian', nativeName: 'ქართული', lyricsOf: 'ტექსტი:' },
  { code: 'el', name: 'Greek', nativeName: 'Ελληνικά', lyricsOf: 'Στίχοι για', quotes: ['«', '»'], sections: EL_SECTIONS },
  { code: 'gn', name: 'Guarani', nativeName: 'Avañe\'ẽ', lyricsOf: 'Purahéi ñe\'ẽ' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', lyricsOf: 'ગીતના બોલ' },
  { code: 'ht', name: 'Haitian Creole', nativeName: 'Kreyòl ayisyen', lyricsOf: 'Pawòl pou' },
  { code: 'ha', name: 'Hausa', nativeName: 'Hausa', lyricsOf: 'Kalmomin waƙa' },
  { code: 'haw', name: 'Hawaiian', nativeName: 'ʻŌlelo Hawaiʻi', lyricsOf: 'Nā huaʻōlelo o' },
  { code: 'he', name: 'Hebrew', nativeName: 'עברית', dir: 'rtl', lyricsOf: 'מילים לשיר' },
  { code: 'hil', name: 'Hiligaynon', nativeName: 'Ilonggo', lyricsOf: 'Liriko sang' },
  { code: 'hmn', name: 'Hmong', nativeName: 'Hmoob', lyricsOf: 'Nkauj cov lus' },
  { code: 'hu', name: 'Hungarian', nativeName: 'Magyar', lyricsOf: 'Dalszöveg:', quotes: ['„', '“'], sections: HU_SECTIONS },
  { code: 'is', name: 'Icelandic', nativeName: 'Íslenska', lyricsOf: 'Lagatexti við', quotes: ['„', '“'] },
  { code: 'ig', name: 'Igbo', nativeName: 'Igbo', lyricsOf: 'Okwu egwu' },
  { code: 'ilo', name: 'Ilocano', nativeName: 'Ilokano', lyricsOf: 'Liriko ti' },
  { code: 'ga', name: 'Irish', nativeName: 'Gaeilge', lyricsOf: 'Liricí le' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', headerTemplate: '[Testo di "{title}"{feat}]', sections: IT_SECTIONS },
  { code: 'jv', name: 'Javanese', nativeName: 'Basa Jawa', lyricsOf: 'Lirik' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', lyricsOf: 'ಹಾಡಿನ ಸಾಹಿತ್ಯ' },
  { code: 'kk', name: 'Kazakh', nativeName: 'Қазақ тілі', lyricsOf: 'Ән мәтіні', quotes: ['«', '»'] },
  { code: 'km', name: 'Khmer', nativeName: 'ភាសាខ្មែរ', lyricsOf: 'ទំនុកច្រៀង' },
  { code: 'rw', name: 'Kinyarwanda', nativeName: 'Ikinyarwanda', lyricsOf: 'Amagambo y\'indirimbo' },
  { code: 'kok', name: 'Konkani', nativeName: 'कोंकणी', lyricsOf: 'गीताचे उतर' },
  { code: 'kri', name: 'Krio', nativeName: 'Krio', lyricsOf: 'Lyrics fɔ' },
  { code: 'ku', name: 'Kurdish (Kurmanji)', nativeName: 'Kurmancî', lyricsOf: 'Gotinên stranê' },
  { code: 'ckb', name: 'Kurdish (Sorani)', nativeName: 'سۆرانی', dir: 'rtl', lyricsOf: 'دەقی گۆرانی' },
  { code: 'ky', name: 'Kyrgyz', nativeName: 'Кыргызча', lyricsOf: 'Ырдын тексти', quotes: ['«', '»'] },
  { code: 'lo', name: 'Lao', nativeName: 'ພາສາລາວ', lyricsOf: 'ເນື້ອເພງ' },
  { code: 'la', name: 'Latin', nativeName: 'Latina', lyricsOf: 'Verba carminis' },
  { code: 'lv', name: 'Latvian', nativeName: 'Latviešu', lyricsOf: 'Dziesmas vārdi', quotes: ['„', '“'] },
  { code: 'ln', name: 'Lingala', nativeName: 'Lingála', lyricsOf: 'Maloba ya nzembo' },
  { code: 'lt', name: 'Lithuanian', nativeName: 'Lietuvių', lyricsOf: 'Dainos žodžiai', quotes: ['„', '“'] },
  { code: 'lg', name: 'Luganda', nativeName: 'Luganda', lyricsOf: 'Ebigambo by\'oluyimba' },
  { code: 'lb', name: 'Luxembourgish', nativeName: 'Lëtzebuergesch', lyricsOf: 'Liddtext vun' },
  { code: 'mk', name: 'Macedonian', nativeName: 'Македонски', lyricsOf: 'Текст на песна' },
  { code: 'mai', name: 'Maithili', nativeName: 'मैथिली', lyricsOf: 'गीतक बोल' },
  { code: 'mg', name: 'Malagasy', nativeName: 'Malagasy', lyricsOf: 'Tononkiran\'ny' },
  { code: 'ms', name: 'Malay', nativeName: 'Bahasa Melayu', lyricsOf: 'Lirik' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', lyricsOf: 'വരികൾ' },
  { code: 'mt', name: 'Maltese', nativeName: 'Malti', lyricsOf: 'Lirika ta\'' },
  { code: 'mi', name: 'Māori', nativeName: 'Te Reo Māori', lyricsOf: 'Ngā kupu o' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', lyricsOf: 'गाण्याचे बोल' },
  { code: 'mni-Mtei', name: 'Meiteilon (Manipuri)', nativeName: 'ꯃꯩꯇꯩꯂꯣꯟ', lyricsOf: 'ঈশৈগী ৱাহৈ' },
  { code: 'lus', name: 'Mizo', nativeName: 'Mizo ṭawng', lyricsOf: 'Hla thu' },
  { code: 'mn', name: 'Mongolian', nativeName: 'Монгол', lyricsOf: 'Дууны үг', quotes: ['«', '»'] },
  { code: 'ne', name: 'Nepali', nativeName: 'नेपाली', lyricsOf: 'गीतका शब्दहरू' },
  { code: 'no', name: 'Norwegian', nativeName: 'Norsk', lyricsOf: 'Sangtekst til', sections: NO_SECTIONS },
  { code: 'oc', name: 'Occitan', nativeName: 'Occitan', lyricsOf: 'Paraulas de' },
  { code: 'or', name: 'Odia (Oriya)', nativeName: 'ଓଡ଼ିଆ', lyricsOf: 'ଗୀତର କଥା' },
  { code: 'om', name: 'Oromo', nativeName: 'Afaan Oromoo', lyricsOf: 'Jechoota sirbaa' },
  { code: 'ps', name: 'Pashto', nativeName: 'پښتو', dir: 'rtl', lyricsOf: 'د سندرې شعر' },
  { code: 'fa', name: 'Persian (Farsi)', nativeName: 'فارسی', dir: 'rtl', lyricsOf: 'متن آهنگ' },
  { code: 'pl', name: 'Polish', nativeName: 'Polski', lyricsOf: 'Tekst piosenki', quotes: ['„', '“'], sections: PL_SECTIONS },
  { code: 'pa', name: 'Punjabi (Gurmukhi)', nativeName: 'ਪੰਜਾਬੀ', lyricsOf: 'ਗੀਤ ਦੇ ਬੋਲ' },
  { code: 'pa-Arab', name: 'Punjabi (Shahmukhi)', nativeName: 'پنجابی', dir: 'rtl', lyricsOf: 'گیت دے بول' },
  { code: 'qu', name: 'Quechua', nativeName: 'Runasimi', lyricsOf: 'Takiy qillqa' },
  { code: 'ro', name: 'Romanian', nativeName: 'Română', lyricsOf: 'Versuri pentru', quotes: ['„', '“'], sections: RO_SECTIONS },
  { code: 'rn', name: 'Kirundi', nativeName: 'Ikirundi', lyricsOf: 'Amajambo y\'indirimbo' },
  { code: 'sm', name: 'Samoan', nativeName: 'Gagana Samoa', lyricsOf: 'Upu o le pese' },
  { code: 'sa', name: 'Sanskrit', nativeName: 'संस्कृतम्', lyricsOf: 'गीतस्य पदानि' },
  { code: 'gd', name: 'Scottish Gaelic', nativeName: 'Gàidhlig', lyricsOf: 'Faclan airson' },
  { code: 'nso', name: 'Sepedi', nativeName: 'Sesotho sa Leboa', lyricsOf: 'Mantšu a koša' },
  { code: 'sr', name: 'Serbian', nativeName: 'Српски', lyricsOf: 'Текст песме' },
  { code: 'st', name: 'Sesotho', nativeName: 'Sesotho', lyricsOf: 'Mantsoe a pina' },
  { code: 'sn', name: 'Shona', nativeName: 'chiShona', lyricsOf: 'Mashoko erwiyo' },
  { code: 'sd', name: 'Sindhi', nativeName: 'سنڌي', dir: 'rtl', lyricsOf: 'گيت جا ٻول' },
  { code: 'si', name: 'Sinhala', nativeName: 'සිංහල', lyricsOf: 'ගී පද' },
  { code: 'sk', name: 'Slovak', nativeName: 'Slovenčina', lyricsOf: 'Text piesne', quotes: ['„', '“'], sections: CS_SECTIONS },
  { code: 'sl', name: 'Slovenian', nativeName: 'Slovenščina', lyricsOf: 'Besedilo pesmi', quotes: ['„', '“'] },
  { code: 'so', name: 'Somali', nativeName: 'Soomaali', lyricsOf: 'Erayada heesta' },
  { code: 'su', name: 'Sundanese', nativeName: 'Basa Sunda', lyricsOf: 'Lirik' },
  { code: 'sw', name: 'Swahili', nativeName: 'Kiswahili', lyricsOf: 'Maneno ya wimbo' },
  { code: 'sv', name: 'Swedish', nativeName: 'Svenska', lyricsOf: 'Låttext till', sections: SV_SECTIONS },
  { code: 'tg', name: 'Tajik', nativeName: 'Тоҷикӣ', lyricsOf: 'Матни суруд', quotes: ['«', '»'] },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', lyricsOf: 'பாடல் வரிகள்' },
  { code: 'tt', name: 'Tatar', nativeName: 'Татарча', lyricsOf: 'Җыр сүзләре', quotes: ['«', '»'] },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', lyricsOf: 'పాట సాహిత్యం' },
  { code: 'ti', name: 'Tigrinya', nativeName: 'ትግርኛ', lyricsOf: 'ግጥሚ ደርፊ' },
  { code: 'ts', name: 'Tsonga', nativeName: 'Xitsonga', lyricsOf: 'Marito ya risimu' },
  { code: 'tn', name: 'Tswana', nativeName: 'Setswana', lyricsOf: 'Mafoko a pina' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', lyricsOf: 'Şarkı Sözleri:', sections: TR_SECTIONS },
  { code: 'tk', name: 'Turkmen', nativeName: 'Türkmençe', lyricsOf: 'Aýdym sözleri' },
  { code: 'tw', name: 'Twi', nativeName: 'Twi', lyricsOf: 'Ndwom nsɛm' },
  { code: 'uk', name: 'Ukrainian', nativeName: 'Українська', lyricsOf: 'Текст пісні', quotes: ['«', '»'], sections: UK_SECTIONS },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', dir: 'rtl', lyricsOf: 'گانے کے بول' },
  { code: 'ug', name: 'Uyghur', nativeName: 'ئۇيغۇرچە', dir: 'rtl', lyricsOf: 'ناخشا تېكىستى' },
  { code: 'uz', name: 'Uzbek', nativeName: 'Oʻzbek', lyricsOf: 'Qoʻshiq matni' },
  { code: 'cy', name: 'Welsh', nativeName: 'Cymraeg', lyricsOf: 'Geiriau' },
  { code: 'xh', name: 'Xhosa', nativeName: 'isiXhosa', lyricsOf: 'Amagama engoma' },
  { code: 'yi', name: 'Yiddish', nativeName: 'ייִדיש', dir: 'rtl', lyricsOf: 'ווערטער פֿון' },
  { code: 'yo', name: 'Yoruba', nativeName: 'Yorùbá', lyricsOf: 'Ọ̀rọ̀ orin' },
  { code: 'zu', name: 'Zulu', nativeName: 'isiZulu', lyricsOf: 'Amazwi engoma' },
  // Additional regional / indigenous / world languages (reaching 160+)
  { code: 'ace', name: 'Acehnese', nativeName: 'Bahsa Acèh', lyricsOf: 'Lirik' },
  { code: 'ban', name: 'Balinese', nativeName: 'Basa Bali', lyricsOf: 'Lirik' },
  { code: 'ba', name: 'Bashkir', nativeName: 'Башҡортса', lyricsOf: 'Йыр һүҙҙәре', quotes: ['«', '»'] },
  { code: 'btx', name: 'Batak Karo', nativeName: 'Cakap Karo', lyricsOf: 'Lirik' },
  { code: 'bts', name: 'Batak Simalungun', nativeName: 'Sahap Simalungun', lyricsOf: 'Lirik' },
  { code: 'bbc', name: 'Batak Toba', nativeName: 'Hata Toba', lyricsOf: 'Lirik' },
  { code: 'bem', name: 'Bemba', nativeName: 'Ichibemba', lyricsOf: 'Amashiwi ya lwimbo' },
  { code: 'bik', name: 'Bikol', nativeName: 'Bikolano', lyricsOf: 'Liriko kan' },
  { code: 'br', name: 'Breton', nativeName: 'Brezhoneg', lyricsOf: 'Pozioù' },
  { code: 'bug', name: 'Buginese', nativeName: 'Basa Ugi', lyricsOf: 'Lirik' },
  { code: 'cv', name: 'Chuvash', nativeName: 'Чӑвашла', lyricsOf: 'Юрӑ сӑмахӗсем', quotes: ['«', '»'] },
  { code: 'crh', name: 'Crimean Tatar', nativeName: 'Qırımtatarca', lyricsOf: 'Yır sözleri' },
  { code: 'din', name: 'Dinka', nativeName: 'Thuɔŋjäŋ', lyricsOf: 'Wëët de diët' },
  { code: 'fo', name: 'Faroese', nativeName: 'Føroyskt', lyricsOf: 'Sangtekstur til', sections: DA_SECTIONS },
  { code: 'gaa', name: 'Ga', nativeName: 'Gã', lyricsOf: 'Lala mli wiemɔi' },
  { code: 'kl', name: 'Greenlandic', nativeName: 'Kalaallisut', lyricsOf: 'Erinarsuutit oqaasii' },
  { code: 'hak', name: 'Hakka Chinese', nativeName: '客家話', headerTemplate: '[Stray Kids《{title} (客語翻譯)》歌詞]', sections: ZH_TW_SECTIONS },
  { code: 'hnn', name: 'Hanunoo', nativeName: 'Hanunó\'o', lyricsOf: 'Mga liriko' },
  { code: 'hrx', name: 'Hunsrik', nativeName: 'Hunsrik', lyricsOf: 'Liedtext vun' },
  { code: 'iba', name: 'Iban', nativeName: 'Jaku Iban', lyricsOf: 'Lirik' },
  { code: 'kab', name: 'Kabyle', nativeName: 'Taqbaylit', lyricsOf: 'Imeslayen n tezlit' },
  { code: 'pam', name: 'Kapampangan', nativeName: 'Kapampangan', lyricsOf: 'Liriko ning' },
  { code: 'cgg', name: 'Kiga', nativeName: 'Rukiga', lyricsOf: 'Ebigambo by\'ekyeshongoro' },
  { code: 'ktu', name: 'Kituba', nativeName: 'Kikongo ya leta', lyricsOf: 'Bangogo ya nkunga' },
  { code: 'li', name: 'Limburgish', nativeName: 'Limburgs', lyricsOf: 'Leedtekst vaan' },
  { code: 'lij', name: 'Ligurian', nativeName: 'Ligure', lyricsOf: 'Paròlle de' },
  { code: 'lmo', name: 'Lombard', nativeName: 'Lombard', lyricsOf: 'Paroll de' },
  { code: 'luo', name: 'Luo', nativeName: 'Dholuo', lyricsOf: 'Weche mag wer' },
  { code: 'mad', name: 'Madurese', nativeName: 'Bhâsa Madhurâ', lyricsOf: 'Lirik' },
  { code: 'mak', name: 'Makassarese', nativeName: 'Basa Mangkasara', lyricsOf: 'Lirik' },
  { code: 'gv', name: 'Manx', nativeName: 'Gaelg', lyricsOf: 'Focklyn' },
  { code: 'min', name: 'Minangkabau', nativeName: 'Baso Minangkabau', lyricsOf: 'Lirik' },
  { code: 'nan', name: 'Hokkien / Min Nan', nativeName: '閩南語 (台語)', headerTemplate: '[Stray Kids《{title} (台語翻譯)》歌詞]', sections: ZH_TW_SECTIONS },
  { code: 'new', name: 'Nepalbhasa (Newari)', nativeName: 'नेपाल भाषा', lyricsOf: 'म्येया खँग्वः' },
  { code: 'nus', name: 'Nuer', nativeName: 'Thok Nath', lyricsOf: 'Kɛɛk dit' },
  { code: 'pag', name: 'Pangasinan', nativeName: 'Pangasinan', lyricsOf: 'Liriko na' },
  { code: 'pap', name: 'Papiamento', nativeName: 'Papiamentu', lyricsOf: 'Letra di' },
  { code: 'rom', name: 'Romani', nativeName: 'Romani čhib', lyricsOf: 'Giljake lava' },
  { code: 'se', name: 'Northern Sami', nativeName: 'Davvisámegiella', lyricsOf: 'Lávllasánit' },
  { code: 'sg', name: 'Sango', nativeName: 'Sängö', lyricsOf: 'Tënë ti bia' },
  { code: 'scn', name: 'Sicilian', nativeName: 'Sicilianu', lyricsOf: 'Paroli di' },
  { code: 'szl', name: 'Silesian', nativeName: 'Ślōnski', lyricsOf: 'Tekst śpiywki' },
  { code: 'tet', name: 'Tetum', nativeName: 'Tetun', lyricsOf: 'Lirik' },
  { code: 'bo', name: 'Tibetan', nativeName: 'བོད་སྐད་', lyricsOf: 'གླུ་ཚིག' },
  { code: 'tpi', name: 'Tok Pisin', nativeName: 'Tok Pisin', lyricsOf: 'Tok bilong singsing' },
  { code: 'udm', name: 'Udmurt', nativeName: 'Удмурт', lyricsOf: 'Кырӟан кылъёс' },
  { code: 'vec', name: 'Venetian', nativeName: 'Vèneto', lyricsOf: 'Parołe de' },
  { code: 'war', name: 'Waray', nativeName: 'Winaray', lyricsOf: 'Mga liriko han' },
  { code: 'wo', name: 'Wolof', nativeName: 'Wolof', lyricsOf: 'Baati woy' },
  { code: 'yua', name: 'Yucatec Maya', nativeName: 'Màaya t\'àan', lyricsOf: 'T\'aanil k\'aay' },
  { code: 'zap', name: 'Zapotec', nativeName: 'Diidxazá', lyricsOf: 'Stiidxa rii' },
  { code: 'wuu', name: 'Shanghainese (Wu)', nativeName: '吴语 (上海话)', headerTemplate: '[Stray Kids《{title} (吴语翻译)》歌词]', sections: ZH_CN_SECTIONS },
];

const LANG_BY_CODE = new Map<string, LanguageDefinition>();
const LANG_BY_LOOKUP = new Map<string, LanguageDefinition>();

for (const lang of GLOBAL_LANGUAGES) {
  LANG_BY_CODE.set(lang.code.toLowerCase(), lang);
  LANG_BY_LOOKUP.set(lang.code.toLowerCase(), lang);
  LANG_BY_LOOKUP.set(lang.name.toLowerCase(), lang);
  LANG_BY_LOOKUP.set(lang.nativeName.toLowerCase(), lang);
  for (const alias of lang.aliases || []) {
    LANG_BY_LOOKUP.set(alias.toLowerCase(), lang);
  }
}

export function getLanguageInfo(codeOrName: string): LanguageDefinition | null {
  const clean = (codeOrName || '').trim().toLowerCase();
  if (!clean) return null;
  return LANG_BY_CODE.get(clean) || LANG_BY_LOOKUP.get(clean) || null;
}

/**
 * Storage key for saving translations in Firestore (`translations` map).
 * Chinese variants explicitly save under 'zh-CN', 'zh-TW', and 'yue' so they never collide.
 */
export function getLanguageStorageKey(codeOrName: string): string {
  const info = getLanguageInfo(codeOrName);
  if (!info) return codeOrName.trim();
  if (info.code === 'zh-CN' || info.code === 'zh-TW' || info.code === 'yue') {
    return info.code;
  }
  return info.code;
}

export function getLanguageTabLabel(key: LyricTab): string {
  if (key === 'hangul') return 'Original';
  if (key === 'romanization') return 'Romanization';
  if (key === 'english') return 'English';
  const info = getLanguageInfo(key);
  if (!info) return key;
  if (info.code === 'zh-CN') return '简体中文 (zh-CN)';
  if (info.code === 'zh-TW') return '繁體中文 (zh-TW)';
  if (info.code === 'yue') return '粵語 (yue)';
  return `${info.name} (${info.code})`;
}

export function getLanguageFullLabel(codeOrName: string): string {
  const info = getLanguageInfo(codeOrName);
  if (!info) return codeOrName;
  if (info.name === info.nativeName) return `${info.name} (${info.code})`;
  return `${info.name} / ${info.nativeName} (${info.code})`;
}

export function searchLanguages(query: string): LanguageDefinition[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    // Show Chinese variants & featured languages first, then alphabetical
    const featured = GLOBAL_LANGUAGES.filter((l) => l.featured);
    const rest = GLOBAL_LANGUAGES.filter((l) => !l.featured).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
    return [...featured, ...rest];
  }

  return GLOBAL_LANGUAGES.filter(
    (l) =>
      l.code.toLowerCase().includes(q) ||
      l.name.toLowerCase().includes(q) ||
      l.nativeName.toLowerCase().includes(q) ||
      (l.aliases || []).some((a) => a.toLowerCase().includes(q))
  );
}

/**
 * Checks whether a song is primarily a Japanese release so Original view uses Japanese header rules.
 */
export function isJapaneseSong(
  song: Pick<Song, 'albumId' | 'albumIds' | 'titleEn' | 'category'>
): boolean {
  const titleLower = (song.titleEn || '').toLowerCase();
  if (
    titleLower.includes('korean ver') ||
    titleLower.includes('english ver') ||
    titleLower.includes('skz2020 ver') ||
    titleLower.includes('chinese ver') ||
    titleLower.includes('spanish ver')
  ) {
    return false;
  }
  if (
    /(?:\(|-\s*)(?:japanese|jp)\s*(?:ver\.?|version)\s*\)?-?/i.test(titleLower) ||
    titleLower.includes('(japanese ver') ||
    titleLower.includes('(jp ver')
  ) {
    return true;
  }

  if (song.category === 'japanese') return true;
  if (song.category && song.category !== 'solo' && song.category !== 'unit' && song.category !== 'ost' && song.category !== 'collab') {
    return false;
  }

  const album = getAlbumById(song.albumId);
  if (album?.japanese) return true;
  if (song.albumIds && song.albumIds.length > 0 && song.albumIds.every((id) => getAlbumById(id)?.japanese)) {
    return true;
  }
  return false;
}

/**
 * Extracts optional featured artist string for localized top headers without duplicating "(feat. ...)" already inside the song title.
 */
export function getFeaturedHeaderSuffix(
  song: Pick<Song, 'titleEn' | 'unit' | 'sections' | 'artistId'>
): string {
  const titleLower = (song.titleEn || '').toLowerCase();
  if (titleLower.includes('(feat.') || titleLower.includes('(ft.') || titleLower.includes('feat.')) {
    return '';
  }
  const featured = getFeaturedArtistsForSong(song);
  if (featured.length === 0) return '';
  if (titleLower.includes('like magic')) {
    if (song.artistId === 'itzy') return ' ft. J.Y. Park, Stray Kids, NMIXX';
    if (song.artistId === 'nmixx') return ' ft. J.Y. Park, Stray Kids, ITZY';
    return ' ft. J.Y. Park, ITZY, NMIXX';
  }
  const names = featured.slice(0, 3).map((a) => a.name).join(', ');
  return ` ft. ${names}`;
}

/**
 * Returns the solo member info when a track's unit field identifies a single Stray Kids,
 * 3RACHA, TWICE, ITZY, or NMIXX member (including Woojin/Jinni), otherwise null.
 */
export function getSoloMemberForSong(unit?: string): MemberInfo | null {
  if (!unit) return null;
  const trimmed = unit.trim();
  if (!trimmed) return null;

  // Exclude multi-member units, collaborations, and group labels
  if (/[,/&+]|\b(?:feat\.?|ft\.?|and|3racha|vocalracha|danceracha|stray kids|twice|misamo|itzy|nmixx)\b/i.test(trimmed)) {
    return null;
  }

  const normalized = trimmed
    .toLowerCase()
    .replace(/\s*\(former(?:\s+member)?\)\s*/i, '')
    .trim();

  const compact = normalized.replace(/[\s.]/g, '');

  for (const m of ALL_MEMBERS) {
    if (m.id === 'all' || m.id === 'twice-all' || m.id === 'itzy-all' || m.id === 'nmixx-all') continue;
    const idNorm = m.id.toLowerCase();
    const nameNorm = m.name.toLowerCase();
    const nameCompact = nameNorm.replace(/[\s.]/g, '');
    const stageNorm = m.stageName?.toLowerCase();
    const stageCompact = stageNorm?.replace(/[\s.]/g, '');
    if (
      normalized === idNorm ||
      normalized === nameNorm ||
      normalized === m.koreanName ||
      compact === nameCompact ||
      compact === idNorm ||
      (stageNorm && (normalized === stageNorm || compact === stageCompact))
    ) {
      return m;
    }
  }
  return null;
}

/**
 * Dynamic Top Song Header Rules per active language tab & artist.
 * Supports Stray Kids, 3RACHA, TWICE, MISAMO, ITZY, NMIXX (incl. Chinese FEIFEI & Spanish Soñar), and soloists.
 * Returns null for English (omits top song header completely per spec).
 */
export function getLocalizedTopHeader(params: {
  tab: LyricTab;
  songTitle: string;
  featSuffix?: string;
  isJapanese?: boolean;
  isChinese?: boolean;
  isSpanish?: boolean;
  unit?: string;
  artistId?: ArtistId;
  albumTitle?: string;
}): string | null {
  const {
    tab,
    songTitle,
    featSuffix = '',
    isJapanese = false,
    isChinese = false,
    isSpanish = false,
    unit,
    artistId = 'stray-kids',
    albumTitle = '',
  } = params;

  const soloMember = getSoloMemberForSong(unit);
  const isMisamo =
    albumTitle.toLowerCase().includes('misamo') ||
    (unit || '').trim().toLowerCase() === 'misamo';

  let koreanArtist = '스트레이 키즈';
  let defaultArtist = 'Stray Kids';

  if (soloMember) {
    koreanArtist = soloMember.koreanName;
    defaultArtist = soloMember.name;
  } else if (isMisamo) {
    koreanArtist = '미사모';
    defaultArtist = 'MISAMO';
  } else if (artistId === '3racha') {
    koreanArtist = '쓰리라차 (3RACHA)';
    defaultArtist = '3RACHA';
  } else if (artistId === 'twice') {
    koreanArtist = '트와이스';
    defaultArtist = 'TWICE';
  } else if (artistId === 'itzy') {
    koreanArtist = '있지';
    defaultArtist = 'ITZY';
  } else if (artistId === 'nmixx') {
    koreanArtist = '엔믹스';
    defaultArtist = 'NMIXX';
  }

  if (tab === 'hangul') {
    if (isChinese) {
      return `[${defaultArtist}《${songTitle}》歌词]`;
    }
    if (isSpanish) {
      return `[Letra de "${songTitle}"${featSuffix}]`;
    }
    return isJapanese
      ? `[${defaultArtist}「${songTitle}」歌詞]`
      : `[${koreanArtist} “${songTitle}” 가사]`;
  }
  if (tab === 'romanization') {
    return `[${koreanArtist} “${songTitle} (Romanized)” 가사]`;
  }
  if (tab === 'english' || tab.toLowerCase() === 'en') {
    return null; // Explicitly omit top song header for English
  }

  const lang = getLanguageInfo(tab);
  if (lang) {
    if (lang.headerTemplate === null) return null;
    if (lang.headerTemplate) {
      return lang.headerTemplate
        .replace('스트레이 키즈', koreanArtist)
        .replace('Stray Kids', defaultArtist)
        .replace('{title}', songTitle)
        .replace('{feat}', featSuffix);
    }
    const [qOpen, qClose] = lang.quotes || ['"', '"'];
    const phrase = lang.lyricsOf || 'Lyrics of';
    return `[${phrase} ${qOpen}${songTitle}${qClose}${featSuffix}]`;
  }

  // Fallback for any custom user-entered language
  return `[Lyrics of "${songTitle}"${featSuffix} (${tab})]`;
}

/**
 * Parses a structural section label like "[Verse 1]" or "[Pre-Chorus: All]" into its key + optional number.
 */
function parseSectionParts(rawLabel: string): { key: SectionKey | null; num: string; baseName: string } {
  const stripped = rawLabel.trim().replace(/^\[/, '').replace(/\]$/, '').split(':')[0].split('—')[0].trim();
  const normalized = stripped.toLowerCase();

  // Match English & common localized section labels back to canonical SectionKey
  const match = normalized.match(
    /^(intro|인트로|前奏|outro|아웃트로|尾声|尾聲|giriş|çıkış|фінале|pre[\s-]?chorus|프리코러스|导歌|導歌|pre[\s-]?coro|pré[\s-]?refrain|pré[\s-]?refrão|pré[\s-]?refren|pre[\s-]?ritornello|пре-припев|пре-приспів|nakarat öncesi|esikertosäe|předrefrén|előrefrén|προ-ρεφρέν|post[\s-]?chorus|포스트코러스|后副歌|後副歌|post[\s-]?coro|post[\s-]?refrain|pós[\s-]?refrão|post[\s-]?refrão|post[\s-]?ritornello|пост-припев|пост-приспів|nakarat sonrası|jälkikertosäe|utórefrén|μετά-ρεφρέν|chorus|후렴|副歌|coro|refrain|refrão|ritornello|припев|приспів|refren|refräng|refreng|omkvæd|kertosäe|refrén|nakarat|ρεφρέν|bridge|브릿지|브리지|桥段|橋段|puente|pont|ponte|бридж|mostek|köprü|brygga|bro|silta|most|híd|γέφυρα|verse|절|主歌|verso|couplet|strofa|strophe|куплет|zwrotka|bölüm|vers|säkeistö|sloka|versszak|strofă|στροφή)\s*(\d*)$/i
  );

  // Also match Korean "1절" / "2절"
  const koVerse = normalized.match(/^(\d+)\s*절$/);
  if (koVerse) {
    return { key: 'verse', num: koVerse[1], baseName: stripped };
  }

  if (!match) {
    return { key: null, num: '', baseName: stripped || 'Section' };
  }

  const token = match[1].toLowerCase().replace(/\s+/g, '-');
  const num = match[2] || '';

  let key: SectionKey = 'verse';
  if (['intro', '인트로', '前奏', 'giriş'].includes(token)) key = 'intro';
  else if (['outro', '아웃트로', '尾声', '尾聲', 'çıkış', 'фінале'].includes(token)) key = 'outro';
  else if (
    token.includes('pre-') ||
    ['prechorus', '프리코러스', '导歌', '導歌', 'pré-refrain', 'pré-refrão', 'пре-припев', 'пре-приспів', 'nakarat-öncesi', 'esikertosäe', 'předrefrén', 'előrefrén', 'προ-ρεφρέν'].includes(token)
  ) {
    key = 'pre_chorus';
  } else if (
    token.includes('post-') ||
    token.includes('pós-') ||
    ['postchorus', '포스트코러스', '后副歌', '後副歌', 'пост-припев', 'пост-приспів', 'nakarat-sonrası', 'jälkikertosäe', 'utórefrén', 'μετά-ρεφρέν'].includes(token)
  ) {
    key = 'post_chorus';
  } else if (
    ['chorus', '후렴', '副歌', 'coro', 'refrain', 'refrão', 'ritornello', 'припев', 'приспів', 'refren', 'refräng', 'refreng', 'omkvæd', 'kertosäe', 'refrén', 'nakarat', 'ρεφρέν'].includes(token)
  ) {
    key = 'chorus';
  } else if (
    ['bridge', '브릿지', '브리지', '桥段', '橋段', 'puente', 'pont', 'ponte', 'бридж', 'mostek', 'köprü', 'brygga', 'bro', 'silta', 'most', 'híd', 'γέφυρα'].includes(token)
  ) {
    key = 'bridge';
  } else {
    key = 'verse';
  }

  return { key, num, baseName: stripped };
}

/**
 * Translates structural section headers ([Intro], [Verse 1], [Pre-Chorus], [Chorus], [Bridge], [Outro])
 * into the selected language while preserving English headers for English, Romanized, Original, Japanese,
 * Southeast Asian languages, Arabic, etc. Member tags are never altered.
 */
export function translateSectionHeader(rawLabel: string, tab: LyricTab): string {
  const { key, num, baseName } = parseSectionParts(rawLabel);
  if (!key) {
    return `[${baseName}]`;
  }

  // Original, Romanization, and English keep English structural headers
  if (tab === 'hangul' || tab === 'romanization' || tab === 'english') {
    const label = ENGLISH_SECTIONS[key];
    return `[${num ? `${label} ${num}` : label}]`;
  }

  const lang = getLanguageInfo(tab);
  const dict = lang?.sections ? { ...ENGLISH_SECTIONS, ...lang.sections } : ENGLISH_SECTIONS;

  if (key === 'verse' && lang?.verseFormat) {
    return `[${lang.verseFormat(num)}]`;
  }

  const localized = dict[key];
  return `[${num ? `${localized} ${num}` : localized}]`;
}

export const ALL_LOCALIZED_SECTION_HEADERS = new Set<string>(
  [
    ...Object.values(ENGLISH_SECTIONS),
    ...Object.values(ZH_CN_SECTIONS),
    ...Object.values(ZH_TW_SECTIONS),
    ...Object.values(YUE_SECTIONS),
    ...Object.values(KO_SECTIONS),
    ...Object.values(ES_SECTIONS),
    ...Object.values(FR_SECTIONS),
    ...Object.values(PT_SECTIONS),
    ...Object.values(IT_SECTIONS),
    ...Object.values(DE_SECTIONS),
    ...Object.values(RU_SECTIONS),
    ...Object.values(UK_SECTIONS),
    ...Object.values(PL_SECTIONS),
    ...Object.values(NL_SECTIONS),
    ...Object.values(TR_SECTIONS),
    ...Object.values(SV_SECTIONS),
    ...Object.values(NO_SECTIONS),
    ...Object.values(DA_SECTIONS),
    ...Object.values(FI_SECTIONS),
    ...Object.values(CS_SECTIONS),
    ...Object.values(HU_SECTIONS),
    ...Object.values(RO_SECTIONS),
    ...Object.values(EL_SECTIONS),
  ].map((s) => s.toLowerCase())
);
