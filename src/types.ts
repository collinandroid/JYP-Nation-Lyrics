export type ArtistId = 'stray-kids' | '3racha' | 'twice' | 'itzy' | 'nmixx';

export type SongSubcategory =
  | 'korean'
  | 'japanese'
  | 'english'
  | 'chinese'
  | 'spanish'
  | 'misamo'
  | '3racha'
  | 'solo'
  | 'unit'
  | 'ost'
  | 'collab';

export type BaseMemberId =
  | 'chan'
  | 'leeknow'
  | 'changbin'
  | 'hyunjin'
  | 'han'
  | 'felix'
  | 'seungmin'
  | 'in'
  | 'woojin'
  | 'nayeon'
  | 'jeongyeon'
  | 'momo'
  | 'sana'
  | 'jihyo'
  | 'mina'
  | 'dahyun'
  | 'chaeyoung'
  | 'tzuyu'
  | 'twice-all'
  | 'yeji'
  | 'lia'
  | 'ryujin'
  | 'chaeryeong'
  | 'yuna'
  | 'itzy-all'
  | 'lily'
  | 'haewon'
  | 'sullyoon'
  | 'jinni'
  | 'bae'
  | 'jiwoo'
  | 'kyujin'
  | 'nmixx-all'
  | 'all';

/**
 * Supports Stray Kids (8 + Woojin), 3RACHA personas, TWICE (OT9), ITZY (OT5), NMIXX (OT7/OT6),
 * preset featured artists (e.g. 'feat-tiger-jk', 'feat-kid-milli'), and dynamic featured artists ('feat:Name').
 */
export type MemberId = BaseMemberId | (string & {});

export interface MemberInfo {
  id: MemberId;
  name: string;
  koreanName: string;
  stageName?: string;
  color: string;
  label: string;
  artist?: ArtistId;
  former?: boolean;
  isFeatured?: boolean;
  group?: string;
  isDynamic?: boolean;
}

export interface FeaturedArtistPreset {
  id: MemberId;
  name: string;
  color: string;
  group?: string;
  aliases: string[];
}

export interface LyricLine {
  id: string;
  hangul: string;
  romanization: string;
  english: string;
  /** Additional synced translations keyed by locale code (e.g., { "zh-CN": "...", "es": "..." }) */
  translations?: Record<string, string>;
  /** One member ID for solo, two+ for shared/dual lines (rendered with both colors), or ['all'] / ['twice-all']. */
  members: MemberId[];
}

export interface LyricSection {
  id: string;
  label: string; // e.g., "[Intro]", "[Verse 1]", "[Chorus]"
  lines: LyricLine[];
}

export interface SongCredits {
  writers: string[];
  producers: string[];
  lyricists?: string[];
  composers?: string[];
  arrangers?: string[];
}

export interface Album {
  id: string;
  artistId?: ArtistId;
  category?: SongSubcategory;
  title: string;
  titleKr?: string;
  releaseDate: string; // e.g., "June 17, 2020"
  year: number;
  type: string; // e.g., "1st Full Album", "Mini Album", "Digital Single"
  coverImage?: string;
  accentColor: string;
  accentSecondary: string;
  trackCount: number;
  japanese?: boolean;
  english?: boolean;
  subunit?: string;
  soloMember?: string;
}

export interface Song {
  id: string;
  artistId?: ArtistId;
  category?: SongSubcategory;
  titleEn: string;
  titleKr?: string;
  albumId: string;
  /** All album IDs this recording belongs to (supports repeated tracks across multiple releases) */
  albumIds?: string[];
  albumTitle: string;
  releaseDate: string;
  year: number;
  trackNumber?: number;
  isTitleTrack?: boolean;
  unit?: string; // e.g., "Bang Chan, Hyunjin" or "MISAMO" or "Nayeon"
  credits: SongCredits;
  sections: LyricSection[];
  viewCount: number;
  /** Raw Firestore override view count */
  dbViewCount?: number;
  locked: boolean;
  completed: boolean;
  isCustom?: boolean;
  hidden?: boolean;
  coverImage?: string;
  spotifyUrl?: string;
  submittedByName?: string;
  submittedByUid?: string;
  hasFullLyrics?: boolean;
}

export interface SiteConfig {
  siteName: string;
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  announcement: string;
  featuredSongId: string;
  footerText: string;
}

export type UserRole = 'user' | 'moderator' | 'admin';

export interface UserProfile {
  uid: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  xp: number;
  weeklyXp: number;
  weekKey: string;
  approvedEdits: number;
  songsSubmitted: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ProposalType = 'lyric_edit' | 'new_song' | 'credit_edit';
export type ProposalStatus = 'pending' | 'approved' | 'rejected';

export interface EditProposal {
  proposalId: string;
  type: ProposalType;
  songId: string;
  songTitle: string;
  songTitleKr?: string;
  albumId?: string;
  albumIds?: string[];
  albumTitle?: string;
  releaseDate?: string;
  unit?: string;
  summary: string;
  proposedSections?: LyricSection[];
  proposedCredits?: SongCredits;
  status: ProposalStatus;
  authorUid: string;
  authorName: string;
  reviewerUid?: string;
  reviewerName?: string;
  reviewNote?: string;
  xpAwarded: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type LyricTab = string; // 'hangul' | 'romanization' | 'english' | any extra language code
export type AppView = 'home' | 'song' | 'queue' | 'submit' | 'admin' | 'leaderboard';
