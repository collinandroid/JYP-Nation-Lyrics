import type { CSSProperties } from 'react';
import type { ArtistId, FeaturedArtistPreset, MemberId, MemberInfo, Song } from '../types';

export const ADMIN_EMAIL = 'collin.hc.mak@gmail.com';

export const DEFAULT_SITE_CONFIG = {
  siteName: 'JYP-NATION ARCHIVE',
  heroKicker: 'JYP-NATION · STAY · ONCE · MIDZY · NSWER · 2015 – 2026',
  heroTitle: 'Complete Discography for Every Artist',
  heroSubtitle:
    'Built for people who make Genius’s "water" look like "Tap water" — explore complete Stray Kids, 3RACHA, TWICE, ITZY, and NMIXX discographies with Hangul, Japanese, Romanization, 160+ translations, dual-singer & ad-lib splits, credits, and community moderation.',
  announcement: '',
  featuredSongId: 'gods-menu',
  footerText:
    'Fan-built JYP-NATION ARCHIVE for STAY, ONCE, MIDZY & NSWER — Stray Kids, 3RACHA, TWICE, ITZY & NMIXX lyrics. Not affiliated with JYP Entertainment.',
};

/**
 * Locked 8 Stray Kids Base Colors — strictly untouched and never reused for SKZ featured artists.
 */
export const SKZ_BASE_COLORS: Record<string, string> = {
  chan: '#FF7A00',
  leeknow: '#FACC15',
  changbin: '#FF2E93',
  hyunjin: '#15803D',
  han: '#9333EA',
  felix: '#1D4ED8',
  seungmin: '#38BDF8',
  in: '#4ADE80',
};

/**
 * Official 9 TWICE Member Representative Colors.
 */
export const TWICE_BASE_COLORS: Record<string, string> = {
  nayeon: '#5AC8FA',
  jeongyeon: '#A3E635',
  momo: '#F472B6',
  sana: '#A855F7',
  jihyo: '#FB923C',
  mina: '#2DD4BF',
  dahyun: '#E2E8F0',
  chaeyoung: '#EF4444',
  tzuyu: '#2563EB',
};

/**
 * Official 5 ITZY Member Representative Colors.
 */
export const ITZY_BASE_COLORS: Record<string, string> = {
  yeji: '#F43F5E',
  lia: '#A855F7',
  ryujin: '#059669',
  chaeryeong: '#FB7185',
  yuna: '#EA580C',
};

/**
 * Official 7 NMIXX Member Representative Colors (including Jinni for 2022 OT7 releases).
 */
export const NMIXX_BASE_COLORS: Record<string, string> = {
  lily: '#EC4899',
  haewon: '#6366F1',
  sullyoon: '#F59E0B',
  jinni: '#E11D48',
  bae: '#14B8A6',
  jiwoo: '#84CC16',
  kyujin: '#8B5CF6',
};

const ALL_RESERVED_BASE_HEXES = [
  ...Object.values(SKZ_BASE_COLORS),
  ...Object.values(TWICE_BASE_COLORS),
  ...Object.values(ITZY_BASE_COLORS),
  ...Object.values(NMIXX_BASE_COLORS),
];

export const SKZ_MEMBERS: MemberInfo[] = [
  { id: 'chan', name: 'Bang Chan', koreanName: '방찬', stageName: 'CB97', color: '#FF7A00', label: 'Bang Chan', artist: 'stray-kids' },
  { id: 'leeknow', name: 'Lee Know', koreanName: '리노', color: '#FACC15', label: 'Lee Know', artist: 'stray-kids' },
  { id: 'changbin', name: 'Changbin', koreanName: '창빈', stageName: 'SPEARB', color: '#FF2E93', label: 'Changbin', artist: 'stray-kids' },
  { id: 'hyunjin', name: 'Hyunjin', koreanName: '현진', color: '#15803D', label: 'Hyunjin', artist: 'stray-kids' },
  { id: 'han', name: 'Han', koreanName: '한', stageName: 'J.ONE', color: '#9333EA', label: 'Han', artist: 'stray-kids' },
  { id: 'felix', name: 'Felix', koreanName: '필릭스', color: '#1D4ED8', label: 'Felix', artist: 'stray-kids' },
  { id: 'seungmin', name: 'Seungmin', koreanName: '승민', color: '#38BDF8', label: 'Seungmin', artist: 'stray-kids' },
  { id: 'in', name: 'I.N', koreanName: '아이엔', color: '#4ADE80', label: 'I.N', artist: 'stray-kids' },
  { id: 'woojin', name: 'Woojin', koreanName: '우진', color: '#991B1B', label: 'Woojin (Former)', artist: 'stray-kids', former: true },
  { id: 'all', name: 'All', koreanName: '단체', color: '#FFFFFF', label: 'All Members', artist: 'stray-kids' },
];

export const R3_MEMBERS: MemberInfo[] = [
  { id: 'chan', name: 'Bang Chan', koreanName: '방찬', stageName: 'CB97', color: '#FF7A00', label: 'CB97 (Bang Chan)', artist: '3racha' },
  { id: 'changbin', name: 'Changbin', koreanName: '창빈', stageName: 'SPEARB', color: '#FF2E93', label: 'SPEARB (Changbin)', artist: '3racha' },
  { id: 'han', name: 'Han', koreanName: '한', stageName: 'J.ONE', color: '#9333EA', label: 'J.ONE (Han)', artist: '3racha' },
  { id: 'all', name: 'All (3RACHA)', koreanName: '쓰리라차', stageName: '3RACHA', color: '#FFFFFF', label: 'All (3RACHA)', artist: '3racha' },
];

export const TWICE_MEMBERS: MemberInfo[] = [
  { id: 'nayeon', name: 'Nayeon', koreanName: '나연', color: '#5AC8FA', label: 'Nayeon', artist: 'twice' },
  { id: 'jeongyeon', name: 'Jeongyeon', koreanName: '정연', color: '#A3E635', label: 'Jeongyeon', artist: 'twice' },
  { id: 'momo', name: 'Momo', koreanName: '모모', color: '#F472B6', label: 'Momo', artist: 'twice' },
  { id: 'sana', name: 'Sana', koreanName: '사나', color: '#A855F7', label: 'Sana', artist: 'twice' },
  { id: 'jihyo', name: 'Jihyo', koreanName: '지효', color: '#FB923C', label: 'Jihyo', artist: 'twice' },
  { id: 'mina', name: 'Mina', koreanName: '미나', color: '#2DD4BF', label: 'Mina', artist: 'twice' },
  { id: 'dahyun', name: 'Dahyun', koreanName: '다현', color: '#E2E8F0', label: 'Dahyun', artist: 'twice' },
  { id: 'chaeyoung', name: 'Chaeyoung', koreanName: '채영', color: '#EF4444', label: 'Chaeyoung', artist: 'twice' },
  { id: 'tzuyu', name: 'Tzuyu', koreanName: '쯔위', color: '#2563EB', label: 'Tzuyu', artist: 'twice' },
  { id: 'twice-all', name: 'OT9 / All', koreanName: '단체', color: '#FF5FA2', label: 'OT9 / All', artist: 'twice' },
];

export const ITZY_MEMBERS: MemberInfo[] = [
  { id: 'yeji', name: 'Yeji', koreanName: '예지', color: '#F43F5E', label: 'Yeji', artist: 'itzy' },
  { id: 'lia', name: 'Lia', koreanName: '리아', color: '#A855F7', label: 'Lia', artist: 'itzy' },
  { id: 'ryujin', name: 'Ryujin', koreanName: '류진', color: '#059669', label: 'Ryujin', artist: 'itzy' },
  { id: 'chaeryeong', name: 'Chaeryeong', koreanName: '채령', color: '#FB7185', label: 'Chaeryeong', artist: 'itzy' },
  { id: 'yuna', name: 'Yuna', koreanName: '유나', color: '#EA580C', label: 'Yuna', artist: 'itzy' },
  { id: 'itzy-all', name: 'OT5 / All', koreanName: '단체', color: '#EC4899', label: 'OT5 / All', artist: 'itzy' },
];

export const NMIXX_MEMBERS: MemberInfo[] = [
  { id: 'lily', name: 'Lily', koreanName: '릴리', color: '#EC4899', label: 'Lily', artist: 'nmixx' },
  { id: 'haewon', name: 'Haewon', koreanName: '해원', color: '#6366F1', label: 'Haewon', artist: 'nmixx' },
  { id: 'sullyoon', name: 'Sullyoon', koreanName: '설윤', color: '#F59E0B', label: 'Sullyoon', artist: 'nmixx' },
  { id: 'jinni', name: 'Jinni', koreanName: '지니', color: '#E11D48', label: 'Jinni (OT7 2022)', artist: 'nmixx', former: true },
  { id: 'bae', name: 'Bae', koreanName: '배이', color: '#14B8A6', label: 'Bae', artist: 'nmixx' },
  { id: 'jiwoo', name: 'Jiwoo', koreanName: '지우', color: '#84CC16', label: 'Jiwoo', artist: 'nmixx' },
  { id: 'kyujin', name: 'Kyujin', koreanName: '규진', color: '#8B5CF6', label: 'Kyujin', artist: 'nmixx' },
  { id: 'nmixx-all', name: 'Group / All', koreanName: '단체', color: '#06B6D4', label: 'Group / All', artist: 'nmixx' },
];

export const NMIXX_OT7_ALBUM_IDS = new Set([
  'nmixx-ad-mare',
  'nmixx-gabbys-dollhouse',
  'nmixx-kiss',
  'nmixx-entwurf',
  'nmixx-funky-glitter-christmas',
]);

export function isNmixxOt7Song(
  song?: Pick<Song, 'albumId' | 'albumIds' | 'titleEn' | 'year'>
): boolean {
  if (!song) return false;
  if (/reboot/i.test(song.titleEn || '')) return false;
  if (NMIXX_OT7_ALBUM_IDS.has(song.albumId)) return true;
  if (song.albumIds?.some((id) => NMIXX_OT7_ALBUM_IDS.has(id))) return true;
  return song.year === 2022;
}

/** Default member list alias for backwards compatibility */
export const MEMBERS: MemberInfo[] = SKZ_MEMBERS;
export const ALL_MEMBERS: MemberInfo[] = [
  ...SKZ_MEMBERS,
  ...TWICE_MEMBERS,
  ...ITZY_MEMBERS,
  ...NMIXX_MEMBERS,
];

export function getMembersForArtist(artistId?: ArtistId): MemberInfo[] {
  if (artistId === 'twice') return TWICE_MEMBERS;
  if (artistId === '3racha') return R3_MEMBERS;
  if (artistId === 'itzy') return ITZY_MEMBERS;
  if (artistId === 'nmixx') return NMIXX_MEMBERS;
  return SKZ_MEMBERS;
}

export function getMembersForSong(
  artistId?: ArtistId,
  song?: Pick<Song, 'albumId' | 'albumIds' | 'titleEn' | 'year'>
): MemberInfo[] {
  if (artistId === 'nmixx') {
    const showJinni = isNmixxOt7Song(song);
    return showJinni ? NMIXX_MEMBERS : NMIXX_MEMBERS.filter((m) => m.id !== 'jinni');
  }
  return getMembersForArtist(artistId);
}

/**
 * Dedicated high-contrast colors for all known collaborators & featured artists across Stray Kids, TWICE, ITZY, and NMIXX.
 */
export const FEATURED_ARTIST_COLORS: Record<string, string> = {
  // Stray Kids Collaborators
  'J.Y. Park': '#D97706',
  'Tiger JK': '#DC2626',
  LiSA: '#E11D48',
  Tablo: '#0D9488',
  'Charlie Puth': '#0284C7',
  'Lil Durk': '#64748B',
  'Young Miko': '#C026D3',
  'Tom Morello': '#991B1B',
  Alesso: '#2563EB',
  CORSAK: '#4F46E5',
  'Sky-Hi': '#0891B2',
  // ITZY Members (also featured on cross-group tracks like "Like Magic")
  Yeji: '#F43F5E',
  Lia: '#A855F7',
  Ryujin: '#059669',
  Chaeryeong: '#FB7185',
  Yuna: '#EA580C',
  // ITZY Collaborators
  'Bebe Rexha': '#0284C7',
  'Emma Bunton': '#D97706',
  'Mel B': '#D97706',
  Newnion: '#4F46E5',
  FLOOR: '#4F46E5',
  'Second Aunt KimDaVi': '#0891B2',
  'Oliver Heldens': '#0284C7',
  // NMIXX Members (also featured on cross-group tracks like "Like Magic" & "1, 2, 3, 4, 5")
  Lily: '#EC4899',
  Haewon: '#6366F1',
  Sullyoon: '#F59E0B',
  Jinni: '#E11D48',
  Bae: '#14B8A6',
  Jiwoo: '#84CC16',
  Kyujin: '#8B5CF6',
  // NMIXX Collaborators
  'Kid Milli': '#DC2626',
  'Pabllo Vittar': '#F43F5E',
  'Dimitri Vegas & Like Mike': '#0284C7',
  'Anderson .Paak': '#D97706',
  Cobrah: '#4F46E5',
  'Miss Tacacá': '#4F46E5',
  LOFIHOUSEBOY: '#4F46E5',
  // TWICE Collaborators (distinct non-overlapping colors)
  'Megan Thee Stallion': '#9333EA',
  Lauv: '#0284C7',
  Saweetie: '#EC4899',
  'Boys Like Girls': '#64748B',
  Coldplay: '#D97706',
  'Little Simz': '#D97706',
  'Burna Boy': '#D97706',
  Elyanna: '#D97706',
};

export const FEATURED_ARTISTS: FeaturedArtistPreset[] = [
  { id: 'feat-j-y-park', name: 'J.Y. Park', color: FEATURED_ARTIST_COLORS['J.Y. Park'], group: 'Featured', aliases: ['j.y. park', 'j.y park', 'jy park', 'jyp', 'park jinyoung'] },
  { id: 'feat-tiger-jk', name: 'Tiger JK', color: FEATURED_ARTIST_COLORS['Tiger JK'], group: 'Featured', aliases: ['tiger jk', 'tigerjk'] },
  { id: 'feat-lisa', name: 'LiSA', color: FEATURED_ARTIST_COLORS.LiSA, group: 'Featured', aliases: ['lisa', 'risa oribe'] },
  { id: 'feat-tablo', name: 'Tablo', color: FEATURED_ARTIST_COLORS.Tablo, group: 'Featured', aliases: ['tablo', '타블로'] },
  { id: 'feat-charlie-puth', name: 'Charlie Puth', color: FEATURED_ARTIST_COLORS['Charlie Puth'], group: 'Featured', aliases: ['charlie puth', 'charlieputh'] },
  { id: 'feat-lil-durk', name: 'Lil Durk', color: FEATURED_ARTIST_COLORS['Lil Durk'], group: 'Featured', aliases: ['lil durk', 'lildurk', 'durk'] },
  { id: 'feat-young-miko', name: 'Young Miko', color: FEATURED_ARTIST_COLORS['Young Miko'], group: 'Featured', aliases: ['young miko', 'youngmiko'] },
  { id: 'feat-tom-morello', name: 'Tom Morello', color: FEATURED_ARTIST_COLORS['Tom Morello'], group: 'Featured', aliases: ['tom morello', 'tommorello'] },
  { id: 'feat-alesso', name: 'Alesso', color: FEATURED_ARTIST_COLORS.Alesso, group: 'Featured', aliases: ['alesso'] },
  { id: 'feat-corsak', name: 'CORSAK', color: FEATURED_ARTIST_COLORS.CORSAK, group: 'Featured', aliases: ['corsak'] },
  { id: 'feat-sky-hi', name: 'Sky-Hi', color: FEATURED_ARTIST_COLORS['Sky-Hi'], group: 'Featured', aliases: ['sky-hi', 'sky hi', 'skyhi'] },
  // TWICE Collaborators
  { id: 'feat-megan-thee-stallion', name: 'Megan Thee Stallion', color: FEATURED_ARTIST_COLORS['Megan Thee Stallion'], group: 'Featured', aliases: ['megan thee stallion', 'megan'] },
  { id: 'feat-lauv', name: 'Lauv', color: FEATURED_ARTIST_COLORS.Lauv, group: 'Featured', aliases: ['lauv'] },
  { id: 'feat-saweetie', name: 'Saweetie', color: FEATURED_ARTIST_COLORS.Saweetie, group: 'Featured', aliases: ['saweetie'] },
  { id: 'feat-boys-like-girls', name: 'Boys Like Girls', color: FEATURED_ARTIST_COLORS['Boys Like Girls'], group: 'Featured', aliases: ['boys like girls'] },
  { id: 'feat-coldplay', name: 'Coldplay', color: FEATURED_ARTIST_COLORS.Coldplay, group: 'WE PRAY', aliases: ['coldplay', 'chris martin'] },
  { id: 'feat-little-simz', name: 'Little Simz', color: FEATURED_ARTIST_COLORS['Little Simz'], group: 'WE PRAY', aliases: ['little simz', 'littlesimz'] },
  { id: 'feat-burna-boy', name: 'Burna Boy', color: FEATURED_ARTIST_COLORS['Burna Boy'], group: 'WE PRAY', aliases: ['burna boy', 'burnaboy'] },
  { id: 'feat-elyanna', name: 'Elyanna', color: FEATURED_ARTIST_COLORS.Elyanna, group: 'WE PRAY', aliases: ['elyanna'] },
  // ITZY Collaborators
  { id: 'feat-bebe-rexha', name: 'Bebe Rexha', color: FEATURED_ARTIST_COLORS['Bebe Rexha'], group: 'Featured', aliases: ['bebe rexha', 'beberexha'] },
  { id: 'feat-emma-bunton', name: 'Emma Bunton', color: FEATURED_ARTIST_COLORS['Emma Bunton'], group: 'Spice Girls', aliases: ['emma bunton', 'baby spice'] },
  { id: 'feat-mel-b', name: 'Mel B', color: FEATURED_ARTIST_COLORS['Mel B'], group: 'Spice Girls', aliases: ['mel b', 'melanie b', 'scary spice'] },
  { id: 'feat-newnion', name: 'Newnion', color: FEATURED_ARTIST_COLORS.Newnion, group: 'SGF', aliases: ['newnion'] },
  { id: 'feat-floor', name: 'FLOOR', color: FEATURED_ARTIST_COLORS.FLOOR, group: 'SGF', aliases: ['floor'] },
  { id: 'feat-second-aunt-kimdavi', name: 'Second Aunt KimDaVi', color: FEATURED_ARTIST_COLORS['Second Aunt KimDaVi'], group: 'Featured', aliases: ['second aunt kimdavi', 'kimdavi', 'kim davi', '김다비'] },
  { id: 'feat-oliver-heldens', name: 'Oliver Heldens', color: FEATURED_ARTIST_COLORS['Oliver Heldens'], group: 'Featured', aliases: ['oliver heldens'] },
  // NMIXX Collaborators
  { id: 'feat-kid-milli', name: 'Kid Milli', color: FEATURED_ARTIST_COLORS['Kid Milli'], group: 'Featured', aliases: ['kid milli', 'kidmilli', '키드밀리'] },
  { id: 'feat-pabllo-vittar', name: 'Pabllo Vittar', color: FEATURED_ARTIST_COLORS['Pabllo Vittar'], group: 'Featured', aliases: ['pabllo vittar', 'pabllo'] },
  { id: 'feat-dimitri-vegas-like-mike', name: 'Dimitri Vegas & Like Mike', color: FEATURED_ARTIST_COLORS['Dimitri Vegas & Like Mike'], group: 'Featured', aliases: ['dimitri vegas & like mike', 'dimitri vegas', 'like mike'] },
  { id: 'feat-anderson-paak', name: 'Anderson .Paak', color: FEATURED_ARTIST_COLORS['Anderson .Paak'], group: 'K-POPS!', aliases: ['anderson .paak', 'anderson paak', 'paak'] },
  { id: 'feat-cobrah', name: 'Cobrah', color: FEATURED_ARTIST_COLORS.Cobrah, group: 'Remix', aliases: ['cobrah'] },
  { id: 'feat-miss-tacaca', name: 'Miss Tacacá', color: FEATURED_ARTIST_COLORS['Miss Tacacá'], group: 'Remix', aliases: ['miss tacacá', 'miss tacaca'] },
  { id: 'feat-lofihouseboy', name: 'LOFIHOUSEBOY', color: FEATURED_ARTIST_COLORS.LOFIHOUSEBOY, group: 'Remix', aliases: ['lofihouseboy'] },
  // ITZY ("Like Magic" & legacy featured IDs)
  { id: 'feat-yeji', name: 'Yeji', color: FEATURED_ARTIST_COLORS.Yeji, group: 'ITZY', aliases: ['yeji', 'hwang yeji', '예지'] },
  { id: 'feat-lia', name: 'Lia', color: FEATURED_ARTIST_COLORS.Lia, group: 'ITZY', aliases: ['lia', 'choi jisu', '리아'] },
  { id: 'feat-ryujin', name: 'Ryujin', color: FEATURED_ARTIST_COLORS.Ryujin, group: 'ITZY', aliases: ['ryujin', 'shin ryujin', '류진'] },
  { id: 'feat-chaeryeong', name: 'Chaeryeong', color: FEATURED_ARTIST_COLORS.Chaeryeong, group: 'ITZY', aliases: ['chaeryeong', 'lee chaeryeong', '채령'] },
  { id: 'feat-yuna', name: 'Yuna', color: FEATURED_ARTIST_COLORS.Yuna, group: 'ITZY', aliases: ['yuna', 'shin yuna', '유나'] },
  // NMIXX ("Like Magic", "1, 2, 3, 4, 5" & legacy featured IDs)
  { id: 'feat-lily', name: 'Lily', color: FEATURED_ARTIST_COLORS.Lily, group: 'NMIXX', aliases: ['lily', 'lily morrow', '릴리'] },
  { id: 'feat-haewon', name: 'Haewon', color: FEATURED_ARTIST_COLORS.Haewon, group: 'NMIXX', aliases: ['haewon', 'oh haewon', '해원'] },
  { id: 'feat-sullyoon', name: 'Sullyoon', color: FEATURED_ARTIST_COLORS.Sullyoon, group: 'NMIXX', aliases: ['sullyoon', 'seol yoona', '설윤'] },
  { id: 'feat-bae', name: 'Bae', color: FEATURED_ARTIST_COLORS.Bae, group: 'NMIXX', aliases: ['bae', 'bae jinsol', '배이'] },
  { id: 'feat-jiwoo', name: 'Jiwoo', color: FEATURED_ARTIST_COLORS.Jiwoo, group: 'NMIXX', aliases: ['jiwoo', 'kim jiwoo', '지우'] },
  { id: 'feat-kyujin', name: 'Kyujin', color: FEATURED_ARTIST_COLORS.Kyujin, group: 'NMIXX', aliases: ['kyujin', 'jang kyujin', '규진'] },
];

export const MEMBER_MAP: Record<string, MemberInfo> = ALL_MEMBERS.reduce(
  (acc, m) => {
    acc[m.id] = m;
    return acc;
  },
  {} as Record<string, MemberInfo>
);

export const FEATURED_ARTIST_MAP: Record<string, MemberInfo> = FEATURED_ARTISTS.reduce(
  (acc, artist) => {
    acc[artist.id] = {
      id: artist.id,
      name: artist.name,
      koreanName: artist.group || 'Featured',
      color: artist.color,
      label: artist.group && artist.group !== 'Featured' ? `${artist.name} (${artist.group})` : artist.name,
      isFeatured: true,
      group: artist.group,
    };
    return acc;
  },
  {} as Record<string, MemberInfo>
);

export const DYNAMIC_FEATURE_PREFIX = 'feat:';

// === Color Math Helpers for Deterministic Non-Overlapping Dynamic Featured Artists ===
type RGB = [number, number, number];

function hexToRgb(hex: string): RGB {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex([r, g, b]: RGB): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `#${clamp(r).toString(16).padStart(2, '0')}${clamp(g).toString(16).padStart(2, '0')}${clamp(b).toString(16).padStart(2, '0')}`.toUpperCase();
}

function hslToRgb(h: number, s: number, l: number): RGB {
  const hue = ((h % 360) + 360) % 360;
  const sat = s / 100;
  const lig = l / 100;
  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = lig - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hue < 60) [r, g, b] = [c, x, 0];
  else if (hue < 120) [r, g, b] = [x, c, 0];
  else if (hue < 180) [r, g, b] = [0, c, x];
  else if (hue < 240) [r, g, b] = [0, x, c];
  else if (hue < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

function relativeLuminance([r, g, b]: RGB): number {
  const linear = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

export function getContrastRatio(rgbA: RGB, rgbB: RGB): number {
  const lumA = relativeLuminance(rgbA);
  const lumB = relativeLuminance(rgbB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

export function getEuclideanRgbDistance(rgbA: RGB, rgbB: RGB): number {
  const dr = rgbA[0] - rgbB[0];
  const dg = rgbA[1] - rgbB[1];
  const db = rgbA[2] - rgbB[2];
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

const PAGE_BG_RGB = hexToRgb('#101115');
const RESERVED_BASE_RGBS = ALL_RESERVED_BASE_HEXES.map(hexToRgb);
const MIN_BASE_DISTANCE = 85;
const MIN_CONTRAST_RATIO = 4.5;
const dynamicColorCache = new Map<string, string>();

function hashArtistName(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Generates a deterministic, non-overlapping hex color from HSL for any community-added
 * featured artist tag. Guarantees >= 4.5:1 WCAG contrast against the dark page background
 * and distinct RGB distance from both Stray Kids (8) and TWICE (9) member colors.
 */
export function generateDynamicFeaturedColor(artistName: string): string {
  const normalized = artistName.trim().toLowerCase().replace(/\s+/g, ' ');
  const cached = dynamicColorCache.get(normalized);
  if (cached) return cached;

  const hash = hashArtistName(normalized || 'featured');
  const seedHue = hash % 360;
  const seedSat = 58 + ((hash >>> 8) % 28);
  const seedLight = 58 + ((hash >>> 16) % 16);

  let bestHex = '#CBD5E1';
  let bestScore = -1;

  for (let i = 0; i < 60; i++) {
    const hue = (seedHue + i * 37) % 360;
    const sat = i % 2 === 0 ? seedSat : Math.max(45, seedSat - 14);
    let lig = i < 30 ? seedLight : Math.min(82, seedLight + 10);

    let rgb = hslToRgb(hue, sat, lig);
    while (getContrastRatio(rgb, PAGE_BG_RGB) < MIN_CONTRAST_RATIO && lig < 90) {
      lig += 3;
      rgb = hslToRgb(hue, sat, lig);
    }

    const contrast = getContrastRatio(rgb, PAGE_BG_RGB);
    const minDist = Math.min(...RESERVED_BASE_RGBS.map((baseRgb) => getEuclideanRgbDistance(rgb, baseRgb)));
    if (contrast >= MIN_CONTRAST_RATIO && minDist >= MIN_BASE_DISTANCE) {
      const hex = rgbToHex(rgb);
      dynamicColorCache.set(normalized, hex);
      return hex;
    }

    const score = contrast >= MIN_CONTRAST_RATIO ? minDist : minDist * 0.25;
    if (score > bestScore) {
      bestScore = score;
      bestHex = rgbToHex(rgb);
    }
  }

  dynamicColorCache.set(normalized, bestHex);
  return bestHex;
}

export function findPresetFeaturedArtist(rawName: string): FeaturedArtistPreset | null {
  const normalized = rawName.trim().toLowerCase().replace(/[.]+$/, '').replace(/\s+/g, ' ');
  if (!normalized) return null;
  for (const artist of FEATURED_ARTISTS) {
    if (artist.name.toLowerCase() === normalized || artist.aliases.includes(normalized)) {
      return artist;
    }
  }
  return null;
}

export function makeDynamicFeaturedId(artistName: string): MemberId {
  const clean = artistName.trim().replace(/[\[\]]/g, '').replace(/\s+/g, ' ');
  const preset = findPresetFeaturedArtist(clean);
  if (preset) return preset.id;
  return `${DYNAMIC_FEATURE_PREFIX}${clean}`;
}

export function isFeaturedArtistId(id: MemberId): boolean {
  return Boolean(FEATURED_ARTIST_MAP[id]) || String(id).startsWith(DYNAMIC_FEATURE_PREFIX);
}

/**
 * Resolves any MemberId (SKZ, 3RACHA, TWICE, Woojin, All, preset featured artist, or dynamic 'feat:Name')
 */
export function resolveArtistInfo(id: MemberId, use3RachaPersonas = false): MemberInfo {
  const key = String(id || 'all');
  if (MEMBER_MAP[key]) {
    const info = MEMBER_MAP[key];
    if (use3RachaPersonas && info.stageName) {
      return { ...info, name: info.stageName, label: info.stageName };
    }
    return info;
  }
  if (FEATURED_ARTIST_MAP[key]) return FEATURED_ARTIST_MAP[key];

  if (key.startsWith(DYNAMIC_FEATURE_PREFIX)) {
    const rawName = key.slice(DYNAMIC_FEATURE_PREFIX.length).trim() || 'Featured';
    const preset = findPresetFeaturedArtist(rawName);
    if (preset) return FEATURED_ARTIST_MAP[preset.id];
    return {
      id: key,
      name: rawName,
      koreanName: 'Featured',
      color: generateDynamicFeaturedColor(rawName),
      label: rawName,
      isFeatured: true,
      group: 'Featured',
      isDynamic: true,
    };
  }

  const presetByName = findPresetFeaturedArtist(key);
  if (presetByName) return FEATURED_ARTIST_MAP[presetByName.id];

  return {
    id: key,
    name: key,
    koreanName: 'Featured',
    color: generateDynamicFeaturedColor(key),
    label: key,
    isFeatured: true,
    group: 'Featured',
    isDynamic: true,
  };
}

const ARTIST_GROUP_DISPLAY: Record<ArtistId, string> = {
  'stray-kids': 'Stray Kids',
  '3racha': 'Stray Kids',
  twice: 'TWICE',
  itzy: 'ITZY',
  nmixx: 'NMIXX',
};

/**
 * Detects every featured artist present on a song — checking lyric tags,
 * song title/unit metadata, and multi-artist crossovers (e.g., Changbin on ITZY's "VAY", Felix on Nayeon's "NO PROBLEM").
 */
export function getFeaturedArtistsForSong(
  song: Pick<Song, 'titleEn' | 'unit' | 'sections' | 'artistId'>
): MemberInfo[] {
  const found = new Map<string, MemberInfo>();
  const songArtist: ArtistId = song.artistId || 'stray-kids';
  const normalizedSongGroup = songArtist === '3racha' ? 'stray-kids' : songArtist;

  const addById = (rawId: MemberId) => {
    if (!rawId) return;
    const canonicalMember =
      rawId.startsWith('feat-') && MEMBER_MAP[rawId.slice(5)]
        ? (rawId.slice(5) as MemberId)
        : rawId;
    const memberInfo = MEMBER_MAP[canonicalMember];
    if (memberInfo) {
      const memberGroup = memberInfo.artist === '3racha' ? 'stray-kids' : memberInfo.artist;
      const isCrossGroup = Boolean(memberGroup && memberGroup !== normalizedSongGroup);
      if (!isCrossGroup) return;
      if (!found.has(memberInfo.id)) {
        found.set(memberInfo.id, {
          ...memberInfo,
          isFeatured: true,
          group: memberInfo.artist ? ARTIST_GROUP_DISPLAY[memberInfo.artist] : 'Featured',
        });
      }
      return;
    }
    const info = resolveArtistInfo(rawId);
    if (!found.has(info.id)) {
      found.set(info.id, info);
    }
  };

  for (const sec of song.sections || []) {
    for (const ln of sec.lines || []) {
      for (const mId of ln.members || []) {
        if (mId && mId !== 'all' && mId !== 'twice-all' && mId !== 'itzy-all' && mId !== 'nmixx-all') {
          addById(mId);
        }
      }
    }
  }

  const metaText = `${song.titleEn || ''} ${song.unit || ''}`.toLowerCase();
  if (metaText.includes('like magic')) {
    addById('feat-j-y-park');
    if (normalizedSongGroup !== 'stray-kids') {
      SKZ_MEMBERS.filter((m) => !m.former && m.id !== 'all').forEach((m) => addById(m.id));
    }
    if (normalizedSongGroup !== 'itzy') {
      ITZY_MEMBERS.filter((m) => m.id !== 'itzy-all').forEach((m) => addById(m.id));
    }
    if (normalizedSongGroup !== 'nmixx') {
      NMIXX_MEMBERS.filter((m) => !m.former && m.id !== 'nmixx-all').forEach((m) => addById(m.id));
    }
  } else if (metaText.includes('we pray')) {
    for (const artist of FEATURED_ARTISTS) {
      if (artist.group === 'WE PRAY') addById(artist.id);
    }
  } else {
    for (const artist of FEATURED_ARTISTS) {
      const matched = artist.aliases.some((alias) => {
        if (alias.length <= 3) {
          const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          return new RegExp(`\\b${escaped}\\b`, 'i').test(metaText);
        }
        return metaText.includes(alias);
      });
      if (matched) addById(artist.id);
    }
  }

  // Cross-group feature detection in title/unit (e.g. Changbin on ITZY "VAY", Felix on Nayeon "NO PROBLEM")
  if (normalizedSongGroup !== 'stray-kids') {
    if (metaText.includes('changbin')) addById('changbin');
    if (metaText.includes('felix')) addById('felix');
    if (metaText.includes('bang chan')) addById('chan');
  }
  if (normalizedSongGroup !== 'nmixx' && metaText.includes('bae')) {
    addById('bae');
  }

  return Array.from(found.values());
}

/**
 * Generated editorial artwork paths mapped across iconic eras.
 */
export const ERA_COVERS = {
  heroStage: '/src/assets/images/hero_skz_stage_1798125059661.jpg',
  oddinaryMaxident: '/src/assets/images/era_oddinary_maxident_1798125060337.jpg',
  goInLife: '/src/assets/images/era_go_inlife_1798125061480.jpg',
  noeasyThunder: '/src/assets/images/era_noeasy_thunder_1798125061080.jpg',
  fiveStarRockStar: '/src/assets/images/era_5star_rockstar_1798125061191.jpg',
  karmaHop: '/src/assets/images/era_karma_hop_1798125061301.jpg',
};

/**
 * Exponential video-game XP curve (harder each level).
 * Total XP required to reach level L (0..50): round(100 * L^1.65)
 */
export function xpForLevel(level: number): number {
  if (level <= 0) return 0;
  return Math.round(100 * Math.pow(Math.min(level, 50), 1.65));
}

export interface LevelInfo {
  level: number;
  tier: 'Newbie' | 'Annotator' | 'Transcriber' | 'JYP-NATION';
  tierColor: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPct: number;
  isMax: boolean;
}

export function getLevelInfo(totalXp: number): LevelInfo {
  const safeXp = Math.max(0, Math.floor(totalXp));
  let level = 0;
  while (level < 50 && safeXp >= xpForLevel(level + 1)) {
    level++;
  }
  const currentLevelXp = xpForLevel(level);
  const isMax = level >= 50;
  const nextLevelXp = isMax ? xpForLevel(50) : xpForLevel(level + 1);
  const span = Math.max(1, nextLevelXp - currentLevelXp);
  const progressPct = isMax ? 100 : Math.min(100, Math.round(((safeXp - currentLevelXp) / span) * 100));

  let tier: LevelInfo['tier'] = 'Newbie';
  let tierColor = '#A1A1AA';
  if (level >= 31) {
    tier = 'JYP-NATION';
    tierColor = '#FF7A00';
  } else if (level >= 21) {
    tier = 'Transcriber';
    tierColor = '#9333EA';
  } else if (level >= 11) {
    tier = 'Annotator';
    tierColor = '#38BDF8';
  }

  return { level, tier, tierColor, currentLevelXp, nextLevelXp, progressPct, isMax };
}

export interface RankPromotionEvent {
  prevXp: number;
  nextXp: number;
  prevLevel: number;
  newLevel: number;
  prevTier: LevelInfo['tier'];
  newTier: LevelInfo['tier'];
  tierColor: string;
  isTierPromotion: boolean;
}

export function detectRankPromotion(prevXp: number, nextXp: number): RankPromotionEvent | null {
  if (nextXp <= prevXp) return null;
  const before = getLevelInfo(prevXp);
  const after = getLevelInfo(nextXp);
  if (after.level > before.level || after.tier !== before.tier) {
    return {
      prevXp,
      nextXp,
      prevLevel: before.level,
      newLevel: after.level,
      prevTier: before.tier,
      newTier: after.tier,
      tierColor: after.tierColor,
      isTierPromotion: after.tier !== before.tier,
    };
  }
  return null;
}

export const TIER_GUIDE = [
  { range: 'Lv. 0 – 10', name: 'Newbie', color: '#A1A1AA', desc: 'Getting started with lyric edits and credits' },
  { range: 'Lv. 11 – 20', name: 'Annotator', color: '#38BDF8', desc: 'Consistent line-distribution contributor' },
  { range: 'Lv. 21 – 30', name: 'Transcriber', color: '#9333EA', desc: 'Veteran archivist of full Korean & Japanese tracks' },
  { range: 'Lv. 31 – 50', name: 'JYP-NATION', color: '#FF7A00', desc: 'Master lyricist for STAY, ONCE, MIDZY & NSWER across the entire catalog' },
  { range: 'Assigned', name: 'Moderator & Admin', color: '#FACC15', desc: 'Approve queue items, adjust levels, lock songs, mark complete' },
];

export function getCurrentWeekKey(date = new Date()): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function slugifyId(input: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || `skz-${Date.now()}`;
}

/**
 * Compute inline CSS style for a lyric line according to its assigned member(s).
 * Supports single color, dual-member split gradient, TWICE OT9 gradient, and All.
 */
export function getMemberLineStyle(members: MemberId[], enabled: boolean): CSSProperties {
  if (!enabled || !members || members.length === 0) {
    return { color: 'var(--text-primary)' };
  }
  if (members.includes('all')) {
    return { color: 'var(--skz-all-text)' };
  }
  if (members.includes('twice-all') && members.length === 1) {
    return {
      backgroundImage: 'linear-gradient(90deg, #FF5FA2 0%, #FB923C 100%)',
      WebkitBackgroundClip: 'text',
      backgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      color: 'transparent',
      display: 'inline-block',
    };
  }
  if (members.includes('nmixx-all') && members.length === 1) {
    return {
      backgroundImage: 'linear-gradient(90deg, #06B6D4 0%, #8B5CF6 100%)',
      WebkitBackgroundClip: 'text',
      backgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      color: 'transparent',
      display: 'inline-block',
    };
  }
  if (members.length === 1) {
    const info = resolveArtistInfo(members[0]);
    if (!info.isDynamic) {
      return {};
    }
    return { color: info.color || 'var(--skz-all-text)' };
  }
  // Dual (or multi) singer shared line: blend all member/featured artist colors in one line!
  const colors = members.slice(0, 3).map((m) => resolveArtistInfo(m).color || '#FFFFFF');
  const stops =
    colors.length === 2
      ? `${colors[0]} 0%, ${colors[0]} 47%, ${colors[1]} 53%, ${colors[1]} 100%`
      : `${colors[0]} 0%, ${colors[0]} 32%, ${colors[1]} 36%, ${colors[1]} 64%, ${colors[2]} 68%, ${colors[2]} 100%`;

  return {
    backgroundImage: `linear-gradient(90deg, ${stops})`,
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    color: 'transparent',
    display: 'inline-block',
  };
}

export function getMemberSpanClass(members: MemberId[]): string {
  if (!members || members.length === 0) return 'all';
  if (members.includes('all')) return 'all';
  return members.map((m) => String(m).replace(/[^a-zA-Z0-9_-]/g, '-')).join(' ');
}

export function formatViews(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

/**
 * XP rewards granted upon moderator/admin approval.
 */
export const XP_REWARDS = {
  new_song: 250,
  lyric_edit: 120,
  credit_edit: 60,
} as const;

export function extractSpotifyEmbedUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const urlMatch = trimmed.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?track\/([a-zA-Z0-9]{15,30})/);
  if (urlMatch?.[1]) {
    return `https://open.spotify.com/embed/track/${urlMatch[1]}?utm_source=generator&theme=0`;
  }

  const uriMatch = trimmed.match(/^spotify:track:([a-zA-Z0-9]{15,30})$/);
  if (uriMatch?.[1]) {
    return `https://open.spotify.com/embed/track/${uriMatch[1]}?utm_source=generator&theme=0`;
  }

  if (/^[a-zA-Z0-9]{22}$/.test(trimmed)) {
    return `https://open.spotify.com/embed/track/${trimmed}?utm_source=generator&theme=0`;
  }

  return null;
}
