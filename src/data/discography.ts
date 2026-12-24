import type { Album, ArtistId, Song, SongCredits, SongSubcategory } from '../types';
import { ERA_COVERS } from '../lib/constants';
import { buildPlaceholderSections, FEATURED_LYRICS } from './sampleLyrics';
import {
  EXTRA_FEATURED_LYRICS,
  R3_TWICE_ALBUMS,
  R3_TWICE_RAW_TRACKS,
} from './twiceAnd3racha';
import {
  ITZY_NMIXX_ALBUMS,
  ITZY_NMIXX_FEATURED_LYRICS,
  ITZY_NMIXX_RAW_TRACKS,
} from './itzyAndNmixx';

const BASE_3RACHA_CREDITS: SongCredits = {
  writers: ['Bang Chan (3RACHA)', 'Changbin (3RACHA)', 'HAN (3RACHA)'],
  producers: ['3RACHA', 'Versachoi'],
};

const SELF_PRODUCED: SongCredits = {
  writers: ['Bang Chan (3RACHA)', 'Changbin (3RACHA)', 'HAN (3RACHA)'],
  producers: ['Bang Chan (3RACHA)'],
};

const SKZ_ALBUMS: Album[] = [
  { id: 'hellevator', title: 'Hellevator', releaseDate: 'October 6, 2017', year: 2017, type: 'Digital Single', coverImage: ERA_COVERS.noeasyThunder, accentColor: '#991B1B', accentSecondary: '#27272A', trackCount: 1 },
  { id: 'mixtape', title: 'Mixtape', releaseDate: 'January 8, 2018', year: 2018, type: 'Pre-Debut Mini Album', accentColor: '#52525B', accentSecondary: '#18181B', trackCount: 7 },
  { id: 'i-am-not', title: 'I Am NOT', releaseDate: 'March 25, 2018', year: 2018, type: '1st Mini Album', accentColor: '#38BDF8', accentSecondary: '#0F172A', trackCount: 8 },
  { id: 'i-am-who', title: 'I Am WHO?', releaseDate: 'August 6, 2018', year: 2018, type: '2nd Mini Album', accentColor: '#FACC15', accentSecondary: '#1C1917', trackCount: 8 },
  { id: 'i-am-you', title: 'I Am YOU', releaseDate: 'October 22, 2018', year: 2018, type: '3rd Mini Album', accentColor: '#FB7185', accentSecondary: '#1E1B4B', trackCount: 8 },
  { id: 'cle-1-miroh', title: 'Clé 1 : MIROH', releaseDate: 'March 25, 2019', year: 2019, type: '4th Mini Album', accentColor: '#DC2626', accentSecondary: '#171717', trackCount: 8 },
  { id: 'cle-2-yellow-wood', title: 'Clé 2 : Yellow Wood', releaseDate: 'June 19, 2019', year: 2019, type: 'Special Mini Album', accentColor: '#EAB308', accentSecondary: '#18181B', trackCount: 7 },
  { id: 'double-knot', title: 'Double Knot', releaseDate: 'October 8, 2019', year: 2019, type: 'Digital Single', accentColor: '#B91C1C', accentSecondary: '#09090B', trackCount: 1 },
  { id: 'cle-levanter', title: 'Clé : LEVANTER', releaseDate: 'December 10, 2019', year: 2019, type: '5th Mini Album', accentColor: '#1D4ED8', accentSecondary: '#0F172A', trackCount: 8 },
  { id: 'mixtape-gone-days', title: 'Mixtape: Gone Days', releaseDate: 'December 26, 2019', year: 2019, type: 'Digital Single', accentColor: '#14B8A6', accentSecondary: '#134E4A', trackCount: 1 },
  { id: 'step-out-of-cle', title: 'Step Out of Clé', releaseDate: 'January 24, 2020', year: 2020, type: 'English Digital Single', accentColor: '#EF4444', accentSecondary: '#18181B', trackCount: 2, english: true },
  { id: 'skz2020', title: 'SKZ2020', releaseDate: 'March 18, 2020', year: 2020, type: 'Japanese Repackage Album', accentColor: '#F59E0B', accentSecondary: '#18181B', trackCount: 27, japanese: true },
  { id: 'mixtape-on-track', title: 'Mixtape : On Track', releaseDate: 'March 25, 2020', year: 2020, type: 'Digital Single', accentColor: '#FB923C', accentSecondary: '#431407', trackCount: 1 },
  { id: 'top', title: 'TOP', releaseDate: 'May 13, 2020', year: 2020, type: 'Digital Single', accentColor: '#3B82F6', accentSecondary: '#0A0A0A', trackCount: 3 },
  { id: 'top-jp', title: 'TOP -Japanese ver.-', releaseDate: 'June 3, 2020', year: 2020, type: '1st Japanese Single', accentColor: '#2563EB', accentSecondary: '#0A0A0A', trackCount: 2, japanese: true },
  { id: 'go-live', title: 'GO生', titleKr: 'GO生', releaseDate: 'June 17, 2020', year: 2020, type: '1st Full Album', coverImage: ERA_COVERS.goInLife, accentColor: '#DC2626', accentSecondary: '#18181B', trackCount: 14 },
  { id: 'in-life', title: 'In Life', titleKr: 'IN生', releaseDate: 'September 14, 2020', year: 2020, type: 'Full-Length Repackage', coverImage: ERA_COVERS.goInLife, accentColor: '#EA580C', accentSecondary: '#0C0A09', trackCount: 8 },
  { id: 'all-in', title: 'ALL IN', releaseDate: 'October 27, 2020', year: 2020, type: '1st Japanese Mini Album', accentColor: '#D97706', accentSecondary: '#1C1917', trackCount: 8, japanese: true },
  { id: 'mixtape-oh', title: 'Mixtape : Oh', releaseDate: 'June 25, 2021', year: 2021, type: 'Digital Single', accentColor: '#93C5FD', accentSecondary: '#1E3A8A', trackCount: 1 },
  { id: 'noeasy', title: 'NOEASY', releaseDate: 'August 23, 2021', year: 2021, type: '2nd Full Album', coverImage: ERA_COVERS.noeasyThunder, accentColor: '#1D4ED8', accentSecondary: '#09090B', trackCount: 14 },
  { id: 'scars-thunderous-jp', title: 'Scars / ソリクン (Japanese ver.)', releaseDate: 'October 13, 2021', year: 2021, type: '2nd Japanese Single', accentColor: '#E11D48', accentSecondary: '#18181B', trackCount: 4, japanese: true },
  { id: 'christmas-evel', title: 'Christmas EveL', releaseDate: 'November 29, 2021', year: 2021, type: 'Holiday Special Single', accentColor: '#B91C1C', accentSecondary: '#14532D', trackCount: 4 },
  { id: 'skz2021', title: 'SKZ2021', releaseDate: 'December 23, 2021', year: 2021, type: 'Compilation Album', accentColor: '#E4E4E7', accentSecondary: '#18181B', trackCount: 14 },
  { id: 'oddinary', title: 'ODDINARY', releaseDate: 'March 19, 2022', year: 2022, type: '6th Mini Album', coverImage: ERA_COVERS.oddinaryMaxident, accentColor: '#15803D', accentSecondary: '#09090B', trackCount: 7 },
  { id: 'circus', title: 'CIRCUS', releaseDate: 'June 22, 2022', year: 2022, type: '2nd Japanese Mini Album', accentColor: '#BE123C', accentSecondary: '#450A0A', trackCount: 6, japanese: true },
  { id: 'mixtape-time-out', title: 'Mixtape : Time Out', releaseDate: 'July 31, 2022', year: 2022, type: 'Digital Single', accentColor: '#10B981', accentSecondary: '#064E3B', trackCount: 1 },
  { id: 'maxident', title: 'MAXIDENT', releaseDate: 'October 7, 2022', year: 2022, type: '7th Mini Album', coverImage: ERA_COVERS.oddinaryMaxident, accentColor: '#FF2E93', accentSecondary: '#18181B', trackCount: 8 },
  { id: 'case-143-jp', title: 'CASE 143 (Japanese Ver.)', releaseDate: 'December 15, 2022', year: 2022, type: 'Japanese Digital Single', accentColor: '#FF2E93', accentSecondary: '#18181B', trackCount: 1, japanese: true },
  { id: 'skz-replay', title: 'SKZ-REPLAY', releaseDate: 'December 21, 2022', year: 2022, type: 'Korean Best Album', accentColor: '#C2410C', accentSecondary: '#0C0A09', trackCount: 25 },
  { id: 'there-single', title: 'There', releaseDate: 'February 16, 2023', year: 2023, type: 'Japanese Pre-Release Single', accentColor: '#818CF8', accentSecondary: '#0F172A', trackCount: 2, japanese: true },
  { id: 'the-sound', title: 'THE SOUND', releaseDate: 'February 22, 2023', year: 2023, type: '1st Japanese Full Album', accentColor: '#6366F1', accentSecondary: '#0F172A', trackCount: 10, japanese: true },
  { id: '5-star', title: '★★★★★ (5-STAR)', releaseDate: 'June 2, 2023', year: 2023, type: '3rd Full Album', coverImage: ERA_COVERS.fiveStarRockStar, accentColor: '#A1A1AA', accentSecondary: '#09090B', trackCount: 12 },
  { id: 'partys-not-over', title: "PARTY'S NOT OVER", releaseDate: 'July 31, 2023', year: 2023, type: 'Birthday Release', accentColor: '#9333EA', accentSecondary: '#1E1B4B', trackCount: 1 },
  { id: 'super-bowl-jp-single', title: 'Super Bowl -Japanese ver.-', releaseDate: 'August 10, 2023', year: 2023, type: 'Japanese Pre-Release Single', accentColor: '#71717A', accentSecondary: '#09090B', trackCount: 1, japanese: true },
  { id: 'social-path', title: 'Social Path', releaseDate: 'September 6, 2023', year: 2023, type: '1st Japanese EP', accentColor: '#52525B', accentSecondary: '#09090B', trackCount: 3, japanese: true },
  { id: 'all-my-life-remix', title: 'All My Life (Remix)', releaseDate: 'October 13, 2023', year: 2023, type: 'Remix Single', accentColor: '#F97316', accentSecondary: '#431407', trackCount: 1 },
  { id: 'rock-star', title: '樂-STAR (ROCK-STAR)', titleKr: '樂-STAR', releaseDate: 'November 10, 2023', year: 2023, type: '8th Mini Album', coverImage: ERA_COVERS.fiveStarRockStar, accentColor: '#EC4899', accentSecondary: '#0F172A', trackCount: 8 },
  { id: 'like-magic', title: 'Like Magic', releaseDate: 'February 20, 2024', year: 2024, type: 'Collab Single', accentColor: '#A855F7', accentSecondary: '#1E1B4B', trackCount: 1 },
  { id: 'why-ost', title: 'Why?', releaseDate: 'April 12, 2024', year: 2024, type: 'Japanese OST Single', accentColor: '#EA580C', accentSecondary: '#09090B', trackCount: 1, japanese: true },
  { id: 'lose-my-breath', title: 'Lose My Breath', releaseDate: 'May 10, 2024', year: 2024, type: 'Digital Single', accentColor: '#2563EB', accentSecondary: '#09090B', trackCount: 2, english: true },
  { id: 'ate', title: 'ATE', releaseDate: 'July 19, 2024', year: 2024, type: '9th Mini Album', coverImage: ERA_COVERS.fiveStarRockStar, accentColor: '#A1A1AA', accentSecondary: '#09090B', trackCount: 8 },
  { id: 'slash', title: 'SLASH', releaseDate: 'July 23, 2024', year: 2024, type: 'OST Single', accentColor: '#DC2626', accentSecondary: '#1E1B4B', trackCount: 1 },
  { id: 'night-falling-up', title: 'Falling Up / NIGHT', releaseDate: 'October 7, 2024', year: 2024, type: 'Japanese OST Single', accentColor: '#64748B', accentSecondary: '#09090B', trackCount: 4, japanese: true },
  { id: 'come-play', title: 'Come Play', releaseDate: 'October 16, 2024', year: 2024, type: 'OST Single', accentColor: '#0284C7', accentSecondary: '#082F49', trackCount: 1, english: true },
  { id: 'giant', title: 'GIANT', releaseDate: 'November 13, 2024', year: 2024, type: '2nd Japanese Full Album', accentColor: '#475569', accentSecondary: '#09090B', trackCount: 9, japanese: true },
  { id: 'hop', title: '合 (HOP)', titleKr: '合', releaseDate: 'December 13, 2024', year: 2024, type: 'SKZHOP HIPTAPE', coverImage: ERA_COVERS.karmaHop, accentColor: '#FF7A00', accentSecondary: '#09090B', trackCount: 12 },
  { id: 'mixtape-dominate', title: 'Mixtape : dominATE', releaseDate: 'March 21, 2025', year: 2025, type: 'Digital Mixtape', coverImage: ERA_COVERS.noeasyThunder, accentColor: '#06B6D4', accentSecondary: '#0F172A', trackCount: 5 },
  { id: 'hollow', title: 'Hollow', releaseDate: 'June 11 & June 18, 2025', year: 2025, type: '3rd Japanese Mini Album', accentColor: '#4ADE80', accentSecondary: '#052E16', trackCount: 5, japanese: true },
  { id: 'karma', title: 'KARMA', releaseDate: 'August 22, 2025', year: 2025, type: '4th Full Album', coverImage: ERA_COVERS.karmaHop, accentColor: '#FF7A00', accentSecondary: '#18181B', trackCount: 11 },
  { id: 'do-it', title: 'DO IT', releaseDate: 'November 21, 2025', year: 2025, type: 'SKZ It Tape', accentColor: '#F472B6', accentSecondary: '#18181B', trackCount: 5 },
  { id: 'endless-sun', title: 'Endless Sun', releaseDate: 'March 13, 2026', year: 2026, type: 'Japanese Collab Single', accentColor: '#38BDF8', accentSecondary: '#0C4A6E', trackCount: 1, japanese: true },
  { id: 'stay-2026', title: '별, 빛 (STAY)', titleKr: '별, 빛', releaseDate: 'March 25, 2026', year: 2026, type: 'Anniversary Digital Single', coverImage: ERA_COVERS.fiveStarRockStar, accentColor: '#E4E4E7', accentSecondary: '#09090B', trackCount: 1 },
  { id: 'run-it', title: 'RUN IT', releaseDate: 'June 24, 2026', year: 2026, type: 'Pre-Release Single', accentColor: '#F59E0B', accentSecondary: '#18181B', trackCount: 1 },
  { id: 'skz-replay-2026-pt1', title: 'SKZ-REPLAY 2026 Pt.1', releaseDate: 'August 1, 2026', year: 2026, type: 'Album', coverImage: ERA_COVERS.noeasyThunder, accentColor: '#1D4ED8', accentSecondary: '#09090B', trackCount: 15 },
  { id: 'this-and-that', title: 'THIS & THAT', releaseDate: 'August 7, 2026', year: 2026, type: '10th Mini Album', coverImage: ERA_COVERS.karmaHop, accentColor: '#EA580C', accentSecondary: '#09090B', trackCount: 8 },
  { id: 'november-11th', title: 'November 11th', releaseDate: 'September 10, 2026', year: 2026, type: 'Digital Single', accentColor: '#B91C1C', accentSecondary: '#18181B', trackCount: 1 },
  { id: 'suiatsu', title: 'SUIATSU', releaseDate: 'November 9 & November 25, 2026', year: 2026, type: '4th Japanese Mini Album', accentColor: '#0284C7', accentSecondary: '#020617', trackCount: 7, japanese: true },
  { id: 'skz-replay-2026-pt2', title: 'SKZ-REPLAY 2026 Pt.2', releaseDate: 'November 25, 2026', year: 2026, type: 'Korean Best Album', coverImage: ERA_COVERS.goInLife, accentColor: '#991B1B', accentSecondary: '#09090B', trackCount: 20 },
];

export const ALBUMS: Album[] = [
  ...SKZ_ALBUMS.map((a) => ({
    ...a,
    artistId: (a.artistId || 'stray-kids') as ArtistId,
    category: (a.category ||
      (a.japanese ? 'japanese' : a.english ? 'english' : 'korean')) as SongSubcategory,
  })),
  ...R3_TWICE_ALBUMS,
  ...ITZY_NMIXX_ALBUMS,
];

const ALBUM_MAP = ALBUMS.reduce((acc, a) => {
  acc[a.id] = a;
  return acc;
}, {} as Record<string, Album>);

interface RawTrack {
  id: string;
  albumId: string;
  albumIds?: string[];
  artistId?: ArtistId;
  category?: SongSubcategory;
  titleEn: string;
  titleKr?: string;
  trackNumber: number;
  isTitleTrack?: boolean;
  unit?: string;
  credits?: SongCredits;
  views?: number;
}

const RAW_TRACKS: RawTrack[] = [
  // Hellevator (2017) & Mixtape (2018)
  { id: 'hellevator', albumId: 'hellevator', albumIds: ['hellevator', 'mixtape'], titleEn: 'Hellevator', trackNumber: 1, isTitleTrack: true, credits: { writers: ['Armadillo', 'Bang Chan (3RACHA)', 'Changbin (3RACHA)', 'HAN (3RACHA)'], producers: ['Armadillo', 'Ranga'], lyricists: ['Armadillo', '3RACHA'], composers: ['Armadillo', '3RACHA', 'Ranga'], arrangers: ['Armadillo', 'Bang Chan (3RACHA)'] } },

  // Mixtape (Jan 8, 2018)
  { id: 'beware', albumId: 'mixtape', titleEn: 'BEWARE', titleKr: '총량의 법칙', trackNumber: 2 },
  { id: 'spread-my-wings', albumId: 'mixtape', titleEn: 'Spread My Wings', titleKr: '어린 날개', trackNumber: 3 },
  { id: 'yayaya', albumId: 'mixtape', titleEn: 'YAYAYA', trackNumber: 4 },
  { id: 'glow', albumId: 'mixtape', titleEn: 'Glow', trackNumber: 5 },
  { id: 'school-life', albumId: 'mixtape', titleEn: 'School Life', trackNumber: 6 },
  { id: '4419', albumId: 'mixtape', titleEn: '4419', trackNumber: 7 },

  // I Am NOT (Mar 25, 2018)
  { id: 'not-intro', albumId: 'i-am-not', titleEn: 'NOT!', trackNumber: 1 },
  { id: 'district-9', albumId: 'i-am-not', titleEn: 'District 9', trackNumber: 2, isTitleTrack: true },
  { id: 'mirror', albumId: 'i-am-not', titleEn: 'Mirror', trackNumber: 3 },
  { id: 'awaken', albumId: 'i-am-not', titleEn: 'Awaken', trackNumber: 4 },
  { id: 'rock', albumId: 'i-am-not', titleEn: 'Rock', titleKr: '돌', trackNumber: 5 },
  { id: 'grow-up', albumId: 'i-am-not', titleEn: 'Grow Up', titleKr: '잘 하고 있어', trackNumber: 6 },
  { id: '3rd-eye', albumId: 'i-am-not', titleEn: '3rd Eye', trackNumber: 7 },
  { id: 'mixtape-1', albumId: 'i-am-not', albumIds: ['i-am-not', 'cle-2-yellow-wood'], titleEn: 'Mixtape #1', trackNumber: 8 },

  // I Am WHO? (Aug 6, 2018)
  { id: 'who-intro', albumId: 'i-am-who', titleEn: 'WHO?', trackNumber: 1 },
  { id: 'my-pace', albumId: 'i-am-who', titleEn: 'My Pace', trackNumber: 2, isTitleTrack: true },
  { id: 'voices', albumId: 'i-am-who', titleEn: 'Voices', trackNumber: 3 },
  { id: 'question', albumId: 'i-am-who', titleEn: 'Question', trackNumber: 4 },
  { id: 'insomnia', albumId: 'i-am-who', titleEn: 'Insomnia', titleKr: '불면증', trackNumber: 5 },
  { id: 'mia', albumId: 'i-am-who', titleEn: 'M.I.A.', trackNumber: 6 },
  { id: 'awkward-silence', albumId: 'i-am-who', titleEn: 'Awkward Silence', titleKr: '갑자기 분위기 싸해질 필요 없잖아요', trackNumber: 7 },
  { id: 'mixtape-2', albumId: 'i-am-who', albumIds: ['i-am-who', 'cle-2-yellow-wood'], titleEn: 'Mixtape #2', trackNumber: 8 },

  // I Am YOU (Oct 22, 2018)
  { id: 'you-intro', albumId: 'i-am-you', titleEn: 'YOU.', trackNumber: 1 },
  { id: 'i-am-you', albumId: 'i-am-you', titleEn: 'I Am YOU', trackNumber: 2, isTitleTrack: true },
  { id: 'my-side', albumId: 'i-am-you', titleEn: 'My Side', titleKr: '편', trackNumber: 3 },
  { id: 'heros-soup', albumId: 'i-am-you', titleEn: "Hero's Soup", titleKr: '해장국', trackNumber: 4 },
  { id: 'get-cool', albumId: 'i-am-you', titleEn: 'Get Cool', trackNumber: 5 },
  { id: 'n-s', albumId: 'i-am-you', titleEn: 'N/S', titleKr: '극과 극', trackNumber: 6 },
  { id: '0325', albumId: 'i-am-you', titleEn: '0325', trackNumber: 7 },
  { id: 'mixtape-3', albumId: 'i-am-you', albumIds: ['i-am-you', 'cle-2-yellow-wood'], titleEn: 'Mixtape #3', trackNumber: 8 },

  // Clé 1 : MIROH (Mar 25, 2019)
  { id: 'entrance', albumId: 'cle-1-miroh', titleEn: 'Entrance', trackNumber: 1 },
  { id: 'miroh', albumId: 'cle-1-miroh', titleEn: 'MIROH', trackNumber: 2, isTitleTrack: true },
  { id: 'victory-song', albumId: 'cle-1-miroh', titleEn: 'Victory Song', titleKr: '승전가', trackNumber: 3 },
  { id: 'maze-of-memories', albumId: 'cle-1-miroh', titleEn: 'Maze of Memories', titleKr: '잠깐의 고요', trackNumber: 4 },
  { id: 'boxer', albumId: 'cle-1-miroh', titleEn: 'Boxer', trackNumber: 5 },
  { id: 'chronosaurus', albumId: 'cle-1-miroh', titleEn: 'Chronosaurus', trackNumber: 6 },
  { id: '19', albumId: 'cle-1-miroh', titleEn: '19', trackNumber: 7 },
  { id: 'mixtape-4', albumId: 'cle-1-miroh', albumIds: ['cle-1-miroh', 'cle-2-yellow-wood'], titleEn: 'Mixtape #4', trackNumber: 8 },

  // Clé 2 : Yellow Wood (Jun 19, 2019) — Mixtape #1–#4 are linked via albumIds above
  { id: 'road-not-taken', albumId: 'cle-2-yellow-wood', titleEn: 'Road Not Taken', titleKr: '밟힌 적 없는 길', trackNumber: 1 },
  { id: 'side-effects', albumId: 'cle-2-yellow-wood', titleEn: 'Side Effects', titleKr: '부작용', trackNumber: 2, isTitleTrack: true },
  { id: 'tmt', albumId: 'cle-2-yellow-wood', titleEn: 'TMT', titleKr: '별생각', trackNumber: 3 },

  // Double Knot (Oct 8, 2019) & Clé : LEVANTER (Dec 10, 2019)
  { id: 'double-knot', albumId: 'double-knot', albumIds: ['double-knot', 'cle-levanter'], titleEn: 'Double Knot', trackNumber: 1, isTitleTrack: true },

  // Clé : LEVANTER (Dec 10, 2019)
  { id: 'stop', albumId: 'cle-levanter', titleEn: 'STOP', trackNumber: 1 },
  { id: 'levanter', albumId: 'cle-levanter', titleEn: 'Levanter', titleKr: '바람', trackNumber: 3, isTitleTrack: true },
  { id: 'booster', albumId: 'cle-levanter', titleEn: 'Booster', trackNumber: 4 },
  { id: 'astronaut', albumId: 'cle-levanter', titleEn: 'Astronaut', trackNumber: 5 },
  { id: 'sunshine', albumId: 'cle-levanter', titleEn: 'Sunshine', trackNumber: 6 },
  { id: 'you-can-stay', albumId: 'cle-levanter', titleEn: 'You Can Stay', trackNumber: 7 },
  { id: 'mixtape-5', albumId: 'cle-levanter', titleEn: 'Mixtape #5', trackNumber: 8 },

  // Mixtape: Gone Days (Dec 26, 2019) & GO生 (2020)
  { id: 'gone-days', albumId: 'mixtape-gone-days', albumIds: ['mixtape-gone-days', 'go-live'], titleEn: 'Mixtape: Gone Days', titleKr: '고장난 나침반', trackNumber: 1, isTitleTrack: true },

  // Step Out of Clé (Jan 24, 2020)
  { id: 'double-knot-en', albumId: 'step-out-of-cle', titleEn: 'Double Knot (English Ver.)', trackNumber: 1 },
  { id: 'levanter-en', albumId: 'step-out-of-cle', titleEn: 'Levanter (English Ver.)', trackNumber: 2 },

  // SKZ2020 (Mar 18, 2020 — Complete 27-track official tracklist)
  { id: 'levanter-jp', albumId: 'skz2020', category: 'japanese', titleEn: 'Levanter (Japanese Ver.)', titleKr: '風', trackNumber: 1, isTitleTrack: true },
  { id: 'double-knot-jp', albumId: 'skz2020', category: 'japanese', titleEn: 'Double Knot (Japanese Ver.)', trackNumber: 2 },
  { id: 'my-pace-jp', albumId: 'skz2020', albumIds: ['skz2020', 'scars-thunderous-jp'], category: 'japanese', titleEn: 'My Pace (Japanese Ver.)', trackNumber: 3 },
  { id: 'skz2020-hellevator', albumId: 'skz2020', category: 'korean', titleEn: 'Hellevator (SKZ2020 Ver.)', trackNumber: 4 },
  { id: 'skz2020-beware', albumId: 'skz2020', category: 'korean', titleEn: 'BEWARE (SKZ2020 Ver.)', titleKr: '총량의 법칙', trackNumber: 5 },
  { id: 'skz2020-spread-my-wings', albumId: 'skz2020', category: 'korean', titleEn: 'Spread My Wings (SKZ2020 Ver.)', titleKr: '어린 날개', trackNumber: 6 },
  { id: 'skz2020-yayaya', albumId: 'skz2020', category: 'korean', titleEn: 'YAYAYA (SKZ2020 Ver.)', trackNumber: 7 },
  { id: 'skz2020-district-9', albumId: 'skz2020', category: 'korean', titleEn: 'District 9 (SKZ2020 Ver.)', trackNumber: 8 },
  { id: 'skz2020-mirror', albumId: 'skz2020', category: 'korean', titleEn: 'Mirror (SKZ2020 Ver.)', trackNumber: 9 },
  { id: 'skz2020-grow-up', albumId: 'skz2020', category: 'korean', titleEn: 'Grow Up (SKZ2020 Ver.)', titleKr: '잘 하고 있어', trackNumber: 10 },
  { id: 'skz2020-my-pace', albumId: 'skz2020', category: 'korean', titleEn: 'My Pace (SKZ2020 Ver.)', trackNumber: 11 },
  { id: 'skz2020-voices', albumId: 'skz2020', category: 'korean', titleEn: 'Voices (SKZ2020 Ver.)', trackNumber: 12 },
  { id: 'skz2020-question', albumId: 'skz2020', category: 'korean', titleEn: 'Question (SKZ2020 Ver.)', trackNumber: 13 },
  { id: 'skz2020-mia', albumId: 'skz2020', category: 'korean', titleEn: 'M.I.A. (SKZ2020 Ver.)', trackNumber: 14 },
  { id: 'skz2020-awkward-silence', albumId: 'skz2020', category: 'korean', titleEn: 'Awkward Silence (SKZ2020 Ver.)', titleKr: '갑자기 분위기 싸해질 필요 없잖아요', trackNumber: 15 },
  { id: 'skz2020-i-am-you', albumId: 'skz2020', category: 'korean', titleEn: 'I Am YOU (SKZ2020 Ver.)', trackNumber: 16 },
  { id: 'skz2020-get-cool', albumId: 'skz2020', category: 'korean', titleEn: 'Get Cool (SKZ2020 Ver.)', trackNumber: 17 },
  { id: 'skz2020-miroh', albumId: 'skz2020', category: 'korean', titleEn: 'MIROH (SKZ2020 Ver.)', trackNumber: 18 },
  { id: 'skz2020-victory-song', albumId: 'skz2020', category: 'korean', titleEn: 'Victory Song (SKZ2020 Ver.)', titleKr: '승전가', trackNumber: 19 },
  { id: 'skz2020-boxer', albumId: 'skz2020', category: 'korean', titleEn: 'Boxer (SKZ2020 Ver.)', trackNumber: 20 },
  { id: 'skz2020-chronosaurus', albumId: 'skz2020', category: 'korean', titleEn: 'Chronosaurus (SKZ2020 Ver.)', trackNumber: 21 },
  { id: 'skz2020-19', albumId: 'skz2020', category: 'korean', titleEn: '19 (SKZ2020 Ver.)', trackNumber: 22 },
  { id: 'skz2020-side-effects', albumId: 'skz2020', category: 'korean', titleEn: 'Side Effects (SKZ2020 Ver.)', titleKr: '부작용', trackNumber: 23 },
  { id: 'skz2020-tmt', albumId: 'skz2020', category: 'korean', titleEn: 'TMT (SKZ2020 Ver.)', titleKr: '별생각', trackNumber: 24 },
  { id: 'skz2020-double-knot', albumId: 'skz2020', category: 'korean', titleEn: 'Double Knot (SKZ2020 Ver.)', trackNumber: 25 },
  { id: 'skz2020-levanter', albumId: 'skz2020', category: 'korean', titleEn: 'Levanter (SKZ2020 Ver.)', titleKr: '바람', trackNumber: 26 },
  { id: 'skz2020-astronaut', albumId: 'skz2020', category: 'korean', titleEn: 'Astronaut (SKZ2020 Ver.)', trackNumber: 27 },

  // Mixtape : On Track (Mar 25, 2020) & GO生 (2020)
  { id: 'on-track', albumId: 'mixtape-on-track', albumIds: ['mixtape-on-track', 'go-live'], titleEn: 'Mixtape: On Track', titleKr: '바보라도 알아', trackNumber: 1, isTitleTrack: true },

  // TOP (May 13, 2020) & GO生 (2020)
  { id: 'top-op', albumId: 'top', albumIds: ['top', 'go-live'], titleEn: 'TOP (Tower of God OP)', trackNumber: 1, isTitleTrack: true },
  { id: 'slump-ed', albumId: 'top', albumIds: ['top', 'go-live'], titleEn: 'SLUMP (Tower of God ED)', trackNumber: 2 },
  { id: 'top-en', albumId: 'top', category: 'english', titleEn: 'TOP (English Ver.)', trackNumber: 3 },

  // TOP -Japanese ver.- (Jun 3, 2020) & ALL IN (2020)
  { id: 'top-jp', albumId: 'top-jp', albumIds: ['top-jp', 'all-in'], category: 'japanese', titleEn: 'TOP (Japanese Ver.)', trackNumber: 1, isTitleTrack: true },
  { id: 'slump-jp', albumId: 'top-jp', albumIds: ['top-jp', 'all-in'], category: 'japanese', titleEn: 'SLUMP (Japanese Ver.)', trackNumber: 2 },

  // GO生 (Jun 17, 2020) — TOP, SLUMP, Gone Days, On Track linked via albumIds above
  { id: 'go-live-intro', albumId: 'go-live', titleEn: 'GO生', trackNumber: 1 },
  { id: 'gods-menu', albumId: 'go-live', titleEn: "God's Menu", titleKr: '神메뉴', trackNumber: 2, isTitleTrack: true, credits: { writers: ['Bang Chan (3RACHA)', 'Changbin (3RACHA)', 'HAN (3RACHA)'], producers: ['3RACHA', 'Versachoi'], lyricists: ['Bang Chan', 'Changbin', 'HAN'], composers: ['3RACHA', 'Versachoi'], arrangers: ['Versachoi'] } },
  { id: 'easy', albumId: 'go-live', titleEn: 'Easy', trackNumber: 3 },
  { id: 'pacemaker', albumId: 'go-live', titleEn: 'Pacemaker', trackNumber: 4 },
  { id: 'airplane', albumId: 'go-live', titleEn: 'Airplane', titleKr: '비행기', trackNumber: 5 },
  { id: 'another-day', albumId: 'go-live', titleEn: 'Another Day', titleKr: '또 다른 밤', trackNumber: 6 },
  { id: 'phobia', albumId: 'go-live', titleEn: 'Phobia', trackNumber: 7 },
  { id: 'blueprint', albumId: 'go-live', titleEn: 'Blueprint', titleKr: '청사진', trackNumber: 8 },
  { id: 'ta', albumId: 'go-live', titleEn: 'TA', titleKr: '타', trackNumber: 9 },
  { id: 'haven', albumId: 'go-live', titleEn: 'Haven', trackNumber: 10 },

  // In Life (Sep 14, 2020)
  { id: 'hare-tortoise', albumId: 'in-life', titleEn: 'The Hare and the Tortoise', titleKr: '토끼와 거북이', trackNumber: 1 },
  { id: 'back-door', albumId: 'in-life', titleEn: 'Back Door', trackNumber: 2, isTitleTrack: true },
  { id: 'b-me', albumId: 'in-life', titleEn: 'B Me', trackNumber: 3 },
  { id: 'any', albumId: 'in-life', titleEn: 'Any', titleKr: '아니', trackNumber: 4 },
  { id: 'ex', albumId: 'in-life', titleEn: 'Ex', titleKr: '미친 놈', trackNumber: 5 },
  { id: 'we-go', albumId: 'in-life', albumIds: ['in-life', 'r3-specials'], titleEn: 'We Go', trackNumber: 6, unit: '3RACHA' },
  { id: 'wow', albumId: 'in-life', titleEn: 'Wow', trackNumber: 7, unit: 'Lee Know, Hyunjin, Felix' },
  { id: 'my-universe', albumId: 'in-life', titleEn: 'My Universe', trackNumber: 8, unit: 'Seungmin, I.N feat. Changbin' },

  // ALL IN (Oct 27, 2020) — TOP & SLUMP Japanese Ver. linked via albumIds above
  { id: 'all-in', albumId: 'all-in', titleEn: 'ALL IN', trackNumber: 1, isTitleTrack: true },
  { id: 'fam-jp', albumId: 'all-in', titleEn: 'FAM', trackNumber: 2 },
  { id: 'one-day', albumId: 'all-in', titleEn: 'One Day', trackNumber: 3 },
  { id: 'gods-menu-jp', albumId: 'all-in', titleEn: "God's Menu (Japanese Ver.)", trackNumber: 4 },
  { id: 'back-door-jp', albumId: 'all-in', titleEn: 'Back Door (Japanese Ver.)', trackNumber: 5 },
  { id: 'all-in-kr', albumId: 'all-in', category: 'korean', titleEn: 'ALL IN (Korean Ver.)', trackNumber: 8 },

  // Mixtape : Oh (Jun 25, 2021) & NOEASY (2021)
  { id: 'mixtape-oh', albumId: 'mixtape-oh', albumIds: ['mixtape-oh', 'noeasy'], titleEn: 'Oh', titleKr: '애', trackNumber: 1, isTitleTrack: true },

  // NOEASY (Aug 23, 2021) — Mixtape: Oh linked via albumIds above
  { id: 'cheese', albumId: 'noeasy', titleEn: 'CHEESE', trackNumber: 1 },
  { id: 'thunderous', albumId: 'noeasy', titleEn: 'THUNDEROUS', titleKr: '소리꾼', trackNumber: 2, isTitleTrack: true, credits: { writers: ['Bang Chan (3RACHA)', 'Changbin (3RACHA)', 'HAN (3RACHA)'], producers: ['HotSauce', '3RACHA'], lyricists: ['3RACHA'], composers: ['3RACHA', 'HotSauce'], arrangers: ['HotSauce', 'Bang Chan'] } },
  { id: 'domino', albumId: 'noeasy', titleEn: 'DOMINO', trackNumber: 3 },
  { id: 'ssick', albumId: 'noeasy', titleEn: 'SSICK', titleKr: '씩', trackNumber: 4 },
  { id: 'the-view', albumId: 'noeasy', titleEn: 'The View', trackNumber: 5 },
  { id: 'sorry-i-love-you', albumId: 'noeasy', titleEn: 'Sorry, I Love You', titleKr: '좋아해서 미안', trackNumber: 6 },
  { id: 'silent-cry', albumId: 'noeasy', titleEn: 'Silent Cry', trackNumber: 7 },
  { id: 'secret-secret', albumId: 'noeasy', titleEn: 'Secret Secret', titleKr: '말할 수 없는 비밀', trackNumber: 8 },
  { id: 'star-lost', albumId: 'noeasy', titleEn: 'Star Lost', trackNumber: 9 },
  { id: 'red-lights', albumId: 'noeasy', titleEn: 'Red Lights', titleKr: '강박', trackNumber: 10, unit: 'Bang Chan, Hyunjin' },
  { id: 'surfin', albumId: 'noeasy', titleEn: "Surfin'", trackNumber: 11, unit: 'Lee Know, Changbin, Felix' },
  { id: 'gone-away', albumId: 'noeasy', titleEn: 'Gone Away', trackNumber: 12, unit: 'Han, Seungmin, I.N' },
  { id: 'wolfgang', albumId: 'noeasy', titleEn: 'WOLFGANG', trackNumber: 13 },

  // Scars / ソリクン (Oct 13, 2021) — My Pace (Japanese Ver.) linked via albumIds above
  { id: 'scars-jp', albumId: 'scars-thunderous-jp', albumIds: ['scars-thunderous-jp', 'the-sound'], titleEn: 'Scars', trackNumber: 1, isTitleTrack: true },
  { id: 'thunderous-jp', albumId: 'scars-thunderous-jp', albumIds: ['scars-thunderous-jp', 'the-sound'], titleEn: 'Thunderous (Japanese Ver.)', titleKr: 'ソリクン -Japanese ver.-', trackNumber: 2 },
  { id: 'call', albumId: 'scars-thunderous-jp', titleEn: 'CALL', trackNumber: 3 },

  // Christmas EveL (Nov 29, 2021)
  { id: 'christmas-evel', albumId: 'christmas-evel', titleEn: 'Christmas EveL', trackNumber: 1, isTitleTrack: true },
  { id: '24-to-25', albumId: 'christmas-evel', titleEn: '24 to 25', trackNumber: 2 },
  { id: 'winter-falls', albumId: 'christmas-evel', titleEn: 'Winter Falls', trackNumber: 3, isTitleTrack: true },
  { id: 'domino-en', albumId: 'christmas-evel', titleEn: 'DOMINO (English Ver.)', trackNumber: 4 },

  // SKZ2021 (Dec 23, 2021 — Complete 14-track official tracklist)
  { id: 'scars-kr', albumId: 'skz2021', titleEn: 'Scars (Korean Ver.)', trackNumber: 1, isTitleTrack: true },
  { id: 'skz2021-awaken', albumId: 'skz2021', titleEn: 'Awaken (SKZ2021 Ver.)', trackNumber: 2 },
  { id: 'skz2021-rock', albumId: 'skz2021', titleEn: 'Rock (SKZ2021 Ver.)', titleKr: '돌', trackNumber: 3 },
  { id: 'skz2021-3rd-eye', albumId: 'skz2021', titleEn: '3rd Eye (SKZ2021 Ver.)', trackNumber: 4 },
  { id: 'placebo', albumId: 'skz2021', titleEn: 'Placebo', trackNumber: 5 },
  { id: 'skz2021-insomnia', albumId: 'skz2021', titleEn: 'Insomnia (SKZ2021 Ver.)', titleKr: '불면증', trackNumber: 6 },
  { id: 'behind-the-light', albumId: 'skz2021', titleEn: 'Behind The Light', titleKr: '그림자도 빛이 있어야 존재', trackNumber: 7 },
  { id: 'skz2021-my-side', albumId: 'skz2021', titleEn: 'My Side (SKZ2021 Ver.)', titleKr: '편', trackNumber: 8 },
  { id: 'skz2021-ns', albumId: 'skz2021', titleEn: 'N/S (SKZ2021 Ver.)', titleKr: '극과 극', trackNumber: 9 },
  { id: 'skz2021-0325', albumId: 'skz2021', titleEn: '0325 (SKZ2021 Ver.)', trackNumber: 10 },
  { id: 'for-you', albumId: 'skz2021', titleEn: 'For You', trackNumber: 11 },
  { id: 'skz2021-maze', albumId: 'skz2021', titleEn: 'Maze of Memories (SKZ2021 Ver.)', titleKr: '잠깐의 고요', trackNumber: 12 },
  { id: 'broken-compass', albumId: 'skz2021', titleEn: 'Broken Compass', titleKr: '고장난 나침반', trackNumber: 13 },
  { id: 'hoodie-season', albumId: 'skz2021', titleEn: 'Hoodie Season', trackNumber: 14 },

  // ODDINARY (Mar 19, 2022)
  { id: 'venom', albumId: 'oddinary', titleEn: 'VENOM', titleKr: '거미줄', trackNumber: 1 },
  { id: 'maniac', albumId: 'oddinary', titleEn: 'MANIAC', trackNumber: 2, isTitleTrack: true, credits: { writers: ['Bang Chan (3RACHA)', 'Changbin (3RACHA)', 'HAN (3RACHA)'], producers: ['3RACHA', 'Versachoi'], lyricists: ['3RACHA'], composers: ['3RACHA', 'Versachoi'], arrangers: ['Versachoi', 'Bang Chan'] } },
  { id: 'charmer', albumId: 'oddinary', titleEn: 'Charmer', trackNumber: 3 },
  { id: 'freeze', albumId: 'oddinary', titleEn: 'FREEZE', titleKr: '땡', trackNumber: 4 },
  { id: 'lonely-st', albumId: 'oddinary', titleEn: 'Lonely St.', trackNumber: 5 },
  { id: 'waiting-for-us', albumId: 'oddinary', titleEn: 'Waiting For Us', titleKr: '피어난다', trackNumber: 6, unit: 'Bang Chan, Lee Know, Seungmin, I.N' },
  { id: 'muddy-water', albumId: 'oddinary', titleEn: 'Muddy Water', trackNumber: 7, unit: 'Changbin, Hyunjin, Han, Felix' },

  // CIRCUS (Jun 22, 2022)
  { id: 'circus', albumId: 'circus', titleEn: 'CIRCUS', trackNumber: 1, isTitleTrack: true },
  { id: 'fairytail', albumId: 'circus', titleEn: 'Fairytail', trackNumber: 2 },
  { id: 'venom-jp', albumId: 'circus', titleEn: 'VENOM (Japanese Ver.)', trackNumber: 3 },
  { id: 'maniac-jp', albumId: 'circus', titleEn: 'MANIAC (Japanese Ver.)', trackNumber: 4 },
  { id: 'silent-cry-jp', albumId: 'circus', titleEn: 'Silent Cry (Japanese Ver.)', trackNumber: 5 },
  { id: 'your-eyes', albumId: 'circus', titleEn: 'Your Eyes', trackNumber: 6 },

  // Mixtape : Time Out (Jul 31, 2022) & 5-STAR (2023)
  { id: 'time-out', albumId: 'mixtape-time-out', albumIds: ['mixtape-time-out', '5-star'], titleEn: 'Time Out', titleKr: '비바람', trackNumber: 1, isTitleTrack: true },

  // MAXIDENT (Oct 7, 2022)
  { id: 'case-143', albumId: 'maxident', titleEn: 'CASE 143', trackNumber: 1, isTitleTrack: true },
  { id: 'chill', albumId: 'maxident', titleEn: 'Chill', titleKr: '식혀', trackNumber: 2 },
  { id: 'give-me-your-tmi', albumId: 'maxident', titleEn: 'Give Me Your TMI', trackNumber: 3 },
  { id: 'super-board', albumId: 'maxident', titleEn: 'SUPER BOARD', trackNumber: 4 },
  { id: '3racha-song', albumId: 'maxident', albumIds: ['maxident', 'r3-specials'], titleEn: '3RACHA', trackNumber: 5, unit: '3RACHA' },
  { id: 'taste', albumId: 'maxident', titleEn: 'TASTE', trackNumber: 6, unit: 'Lee Know, Hyunjin, Felix' },
  { id: 'cant-stop', albumId: 'maxident', titleEn: "Can't Stop", titleKr: '나 너 좋아하나봐', trackNumber: 7, unit: 'Seungmin, I.N' },
  { id: 'circus-kr', albumId: 'maxident', titleEn: 'CIRCUS (Korean Ver.)', trackNumber: 8 },

  // CASE 143 (Japanese Ver.) (Dec 15, 2022) & THE SOUND (2023)
  { id: 'case-143-jp', albumId: 'case-143-jp', albumIds: ['case-143-jp', 'the-sound'], titleEn: 'CASE 143 (Japanese Ver.)', trackNumber: 1, isTitleTrack: true },

  // SKZ-REPLAY (Dec 21, 2022)
  { id: 'fam-kr', albumId: 'skz-replay', titleEn: 'FAM (Korean Ver.)', trackNumber: 1 },
  { id: 'connected', albumId: 'skz-replay', titleEn: 'Connected', trackNumber: 2, unit: 'Bang Chan' },
  { id: 'limbo', albumId: 'skz-replay', titleEn: 'Limbo', titleKr: '나지막이', trackNumber: 3, unit: 'Lee Know' },
  { id: 'doodle', albumId: 'skz-replay', titleEn: 'DOODLE', trackNumber: 4, unit: 'Changbin' },
  { id: 'love-untold', albumId: 'skz-replay', titleEn: 'Love Untold', titleKr: '사랑스러워', trackNumber: 5, unit: 'Hyunjin' },
  { id: 'run-han', albumId: 'skz-replay', titleEn: 'RUN', trackNumber: 6, unit: 'Han' },
  { id: 'deep-end', albumId: 'skz-replay', titleEn: 'Deep End', titleKr: '깊은 끝', trackNumber: 7, unit: 'Felix' },
  { id: 'stars-and-raindrops', albumId: 'skz-replay', titleEn: 'Stars and Raindrops', titleKr: '내려요', trackNumber: 8, unit: 'Seungmin' },
  { id: 'hug-me', albumId: 'skz-replay', titleEn: 'Hug Me', titleKr: '안아줄게요', trackNumber: 9, unit: 'I.N' },
  { id: 'lovestay', albumId: 'skz-replay', titleEn: '#LoveSTAY', trackNumber: 10 },
  { id: 'zone', albumId: 'skz-replay', albumIds: ['skz-replay', 'r3-specials'], titleEn: 'ZONE', trackNumber: 11, unit: '3RACHA' },
  { id: 'close', albumId: 'skz-replay', titleEn: 'Close', trackNumber: 12, unit: 'Han' },
  { id: 'streetlight', albumId: 'skz-replay', titleEn: 'Streetlight', trackNumber: 13, unit: 'Changbin feat. Bang Chan' },
  { id: 'i-hate-to-admit', albumId: 'skz-replay', titleEn: 'I Hate to Admit', trackNumber: 14, unit: 'Bang Chan' },
  { id: 'i-got-it', albumId: 'skz-replay', titleEn: 'I GOT IT', trackNumber: 15, unit: 'Han' },
  { id: 'miss-you', albumId: 'skz-replay', titleEn: 'Miss You', titleKr: '꼬마별', trackNumber: 16, unit: 'Hyunjin' },
  { id: 'maknae-on-top', albumId: 'skz-replay', titleEn: 'Maknae on Top', titleKr: '막내온탑', trackNumber: 17, unit: 'I.N feat. Bang Chan, Changbin' },
  { id: 'alien', albumId: 'skz-replay', titleEn: 'Alien', titleKr: '외계인', trackNumber: 18, unit: 'Han' },
  { id: 'because', albumId: 'skz-replay', titleEn: 'Because', titleKr: '좋으니까', trackNumber: 19, unit: 'Changbin, Felix' },
  { id: 'piece-of-a-puzzle', albumId: 'skz-replay', titleEn: 'Piece of a Puzzle', titleKr: '조각', trackNumber: 20, unit: 'Changbin, Seungmin' },
  { id: 'wish-you-back', albumId: 'skz-replay', titleEn: 'Wish You Back', titleKr: '바래', trackNumber: 21, unit: 'Han' },
  { id: 'happy', albumId: 'skz-replay', titleEn: 'HaPpY', titleKr: '행복', trackNumber: 22, unit: 'Han' },
  { id: 'up-all-night', albumId: 'skz-replay', titleEn: 'Up All Night', titleKr: '오늘 밤 나는 불을 켜', trackNumber: 23, unit: 'Bang Chan, Changbin, Felix, Seungmin' },
  { id: 'drive', albumId: 'skz-replay', titleEn: 'Drive', trackNumber: 24, unit: 'Bang Chan, Lee Know' },
  { id: 'ice-cream', albumId: 'skz-replay', titleEn: 'ice.cream', trackNumber: 25, unit: 'Hyunjin' },

  // There (Feb 16, 2023) & THE SOUND (Feb 22, 2023) — CASE 143, Scars, ソリクン linked via albumIds above
  { id: 'the-sound', albumId: 'the-sound', albumIds: ['the-sound', 'there-single'], titleEn: 'THE SOUND', trackNumber: 1, isTitleTrack: true },
  { id: 'battle-ground', albumId: 'the-sound', titleEn: 'Battle Ground', trackNumber: 2 },
  { id: 'lost-me', albumId: 'the-sound', titleEn: 'Lost Me', trackNumber: 3 },
  { id: 'dlmlu', albumId: 'the-sound', titleEn: 'DLMLU', trackNumber: 4 },
  { id: 'novel', albumId: 'the-sound', titleEn: 'Novel', trackNumber: 5 },
  { id: 'chill-jp', albumId: 'the-sound', titleEn: 'Chill (Japanese Ver.)', trackNumber: 7 },
  { id: 'there', albumId: 'there-single', albumIds: ['there-single', 'the-sound'], titleEn: 'There', trackNumber: 2, isTitleTrack: true },

  // 5-STAR (Jun 2, 2023) — Mixtape: Time Out linked via albumIds above
  { id: 'hall-of-fame', albumId: '5-star', titleEn: 'Hall of Fame', titleKr: '위인전', trackNumber: 1 },
  { id: 's-class', albumId: '5-star', titleEn: 'S-Class', titleKr: '특', trackNumber: 2, isTitleTrack: true, credits: { writers: ['Bang Chan (3RACHA)', 'Changbin (3RACHA)', 'HAN (3RACHA)'], producers: ['3RACHA', 'Chae Kang-hae', 'RESTART'], lyricists: ['3RACHA'], composers: ['3RACHA', 'Chae Kang-hae', 'RESTART'], arrangers: ['Chae Kang-hae', 'RESTART'] } },
  { id: 'item', albumId: '5-star', titleEn: 'ITEM', trackNumber: 3 },
  { id: 'super-bowl', albumId: '5-star', titleEn: 'Super Bowl', trackNumber: 4 },
  { id: 'topline', albumId: '5-star', titleEn: 'TOPLINE (feat. Tiger JK)', trackNumber: 5 },
  { id: 'dlc', albumId: '5-star', titleEn: 'DLC', trackNumber: 6 },
  { id: 'get-lit', albumId: '5-star', titleEn: 'GET LIT', titleKr: '죽어보다', trackNumber: 7 },
  { id: 'collision', albumId: '5-star', titleEn: 'Collision', titleKr: '충돌', trackNumber: 8 },
  { id: 'fnf', albumId: '5-star', titleEn: 'FNF', trackNumber: 9 },
  { id: 'youtiful', albumId: '5-star', titleEn: 'Youtiful', trackNumber: 10 },
  { id: 'the-sound-kr', albumId: '5-star', titleEn: 'THE SOUND (Korean Ver.)', trackNumber: 11 },

  // PARTY'S NOT OVER (Jul 31, 2023)
  { id: 'partys-not-over', albumId: 'partys-not-over', titleEn: "PARTY'S NOT OVER", trackNumber: 1, isTitleTrack: true },

  // Super Bowl -Japanese ver.- (Aug 10, 2023) & Social Path (Sep 6, 2023)
  { id: 'super-bowl-jp', albumId: 'super-bowl-jp-single', albumIds: ['super-bowl-jp-single', 'social-path'], titleEn: 'Super Bowl -Japanese ver.-', trackNumber: 1, isTitleTrack: true },
  { id: 'social-path', albumId: 'social-path', titleEn: 'Social Path (feat. LiSA)', trackNumber: 1, isTitleTrack: true },
  { id: 'butterflies', albumId: 'social-path', titleEn: 'Butterflies', trackNumber: 3 },

  // All My Life (Remix) (Oct 13, 2023)
  { id: 'all-my-life-remix', albumId: 'all-my-life-remix', albumIds: ['all-my-life-remix', 'r3-specials'], titleEn: 'All My Life (Remix) (Lil Durk x Stray Kids)', trackNumber: 1 },

  // 樂-STAR (ROCK-STAR) (Nov 10, 2023)
  { id: 'megaverse', albumId: 'rock-star', titleEn: 'MEGAVERSE', trackNumber: 1 },
  { id: 'lalalala', albumId: 'rock-star', titleEn: 'LALALALA', titleKr: '락 (樂)', trackNumber: 2, isTitleTrack: true },
  { id: 'blind-spot', albumId: 'rock-star', titleEn: 'BLIND SPOT', titleKr: '사각지대', trackNumber: 3 },
  { id: 'comflex', albumId: 'rock-star', titleEn: 'COMFLEX', trackNumber: 4 },
  { id: 'cover-me', albumId: 'rock-star', titleEn: 'Cover Me', titleKr: '가려줘', trackNumber: 5 },
  { id: 'leave', albumId: 'rock-star', titleEn: 'Leave', trackNumber: 6 },
  { id: 'social-path-kr', albumId: 'rock-star', titleEn: 'Social Path (feat. LiSA) (Korean Ver.)', trackNumber: 7 },
  { id: 'lalalala-rock', albumId: 'rock-star', titleEn: 'LALALALA (Rock ver.)', titleKr: '락 (樂)', trackNumber: 8 },

  // 2024 Singles & OSTs
  { id: 'like-magic', albumId: 'like-magic', titleEn: 'Like Magic', trackNumber: 1 },
  { id: 'why-ost', albumId: 'why-ost', albumIds: ['why-ost', 'giant'], titleEn: 'Why?', trackNumber: 1, isTitleTrack: true },
  { id: 'lose-my-breath', albumId: 'lose-my-breath', titleEn: 'Lose My Breath (feat. Charlie Puth)', trackNumber: 1, isTitleTrack: true },
  { id: 'lose-my-breath-skz', albumId: 'lose-my-breath', titleEn: 'Lose My Breath (Stray Kids Ver.)', trackNumber: 2 },

  // ATE (Jul 19, 2024)
  { id: 'mountains', albumId: 'ate', titleEn: 'MOUNTAINS', trackNumber: 1 },
  { id: 'chk-chk-boom', albumId: 'ate', titleEn: 'Chk Chk Boom', trackNumber: 2, isTitleTrack: true },
  { id: 'jjam', albumId: 'ate', titleEn: 'JJAM', trackNumber: 3 },
  { id: 'i-like-it', albumId: 'ate', titleEn: 'I Like It', trackNumber: 4 },
  { id: 'runners', albumId: 'ate', titleEn: 'Runners', trackNumber: 5 },
  { id: 'twilight', albumId: 'ate', titleEn: 'twilight', titleKr: '또 다시 밤', trackNumber: 6 },
  { id: 'stray-kids-song', albumId: 'ate', titleEn: 'Stray Kids', trackNumber: 7 },
  { id: 'chk-chk-boom-festival', albumId: 'ate', titleEn: 'Chk Chk Boom (Festival Ver.)', trackNumber: 8 },

  // SLASH / Falling Up / NIGHT / Come Play (2024)
  { id: 'slash', albumId: 'slash', titleEn: 'SLASH', trackNumber: 1, isTitleTrack: true },
  { id: 'falling-up', albumId: 'night-falling-up', albumIds: ['night-falling-up', 'giant'], category: 'japanese', titleEn: 'Falling Up', trackNumber: 1, isTitleTrack: true },
  { id: 'night', albumId: 'night-falling-up', albumIds: ['night-falling-up', 'giant'], category: 'japanese', titleEn: 'NIGHT', trackNumber: 2, isTitleTrack: true },
  { id: 'night-kr', albumId: 'night-falling-up', category: 'korean', titleEn: 'NIGHT (Korean ver.)', trackNumber: 3 },
  { id: 'falling-up-en', albumId: 'night-falling-up', albumIds: ['night-falling-up', 'giant'], category: 'english', titleEn: 'Falling Up (English ver.)', trackNumber: 4 },
  { id: 'come-play', albumId: 'come-play', titleEn: 'Come Play', trackNumber: 1, isTitleTrack: true },

  // GIANT (Nov 13, 2024) — NIGHT, Falling Up, Why? linked via albumIds above
  { id: 'giant', albumId: 'giant', titleEn: 'GIANT', trackNumber: 1, isTitleTrack: true },
  { id: 'chk-chk-boom-jp', albumId: 'giant', titleEn: 'Chk Chk Boom (Japanese ver.)', trackNumber: 2 },
  { id: 'saiyan', albumId: 'giant', titleEn: 'Saiyan', trackNumber: 6 },
  { id: 'ai-wo-kureta', albumId: 'giant', titleEn: 'Why did you give me love?', titleKr: '愛をくれたのに、なぜ', trackNumber: 7 },
  { id: 'christmas-love', albumId: 'giant', titleEn: 'Christmas Love', trackNumber: 8 },

  // 合 (HOP) (Dec 13, 2024)
  { id: 'walkin-on-water', albumId: 'hop', titleEn: 'Walkin On Water', trackNumber: 1, isTitleTrack: true },
  { id: 'bounce-back', albumId: 'hop', titleEn: 'Bounce Back', trackNumber: 2 },
  { id: 'u-tablo', albumId: 'hop', titleEn: 'U (feat. TABLO)', trackNumber: 3 },
  { id: 'walkin-on-water-hip', albumId: 'hop', titleEn: 'Walkin On Water (HIP ver.)', trackNumber: 4 },
  { id: 'railway', albumId: 'hop', titleEn: 'Railway', trackNumber: 5, unit: 'Bang Chan' },
  { id: 'unfair', albumId: 'hop', titleEn: 'Unfair', trackNumber: 6, unit: 'Felix' },
  { id: 'hallucination', albumId: 'hop', titleEn: 'HALLUCINATION', trackNumber: 7, unit: 'I.N' },
  { id: 'youth', albumId: 'hop', titleEn: 'Youth', trackNumber: 8, unit: 'Lee Know' },
  { id: 'so-good', albumId: 'hop', titleEn: 'So Good', trackNumber: 9, unit: 'Hyunjin' },
  { id: 'ultra', albumId: 'hop', titleEn: 'ULTRA', trackNumber: 10, unit: 'Changbin' },
  { id: 'hold-my-hand', albumId: 'hop', titleEn: 'Hold my hand', trackNumber: 11, unit: 'Han' },
  { id: 'as-we-are', albumId: 'hop', titleEn: 'As we are', titleKr: '그렇게, 천천히, 우리', trackNumber: 12, unit: 'Seungmin' },

  // Mixtape : dominATE (Mar 21, 2025)
  { id: 'giant-kr', albumId: 'mixtape-dominate', titleEn: 'GIANT (Korean ver.)', trackNumber: 1 },
  { id: 'burnin-tires', albumId: 'mixtape-dominate', titleEn: "Burnin' Tires", trackNumber: 2, unit: 'Changbin, I.N' },
  { id: 'truman', albumId: 'mixtape-dominate', titleEn: 'Truman', trackNumber: 3, unit: 'Han, Felix' },
  { id: 'escape', albumId: 'mixtape-dominate', titleEn: 'ESCAPE', trackNumber: 4, unit: 'Bang Chan, Hyunjin' },
  { id: 'cinema', albumId: 'mixtape-dominate', titleEn: 'CINEMA', trackNumber: 5, unit: 'Lee Know, Seungmin' },

  // Hollow (Jun 18, 2025)
  { id: 'hollow', albumId: 'hollow', titleEn: 'Hollow', trackNumber: 1, isTitleTrack: true },
  { id: 'parade', albumId: 'hollow', titleEn: 'Parade', trackNumber: 2 },
  { id: 'never-alone', albumId: 'hollow', titleEn: 'Never Alone', trackNumber: 3 },
  { id: 'just-a-little', albumId: 'hollow', titleEn: 'just a little', trackNumber: 4 },
  { id: 'fate-hollow', albumId: 'hollow', titleEn: 'FATE', titleKr: '宿命', trackNumber: 5 },

  // KARMA (Aug 22, 2025)
  { id: 'bleep', albumId: 'karma', titleEn: 'BLEEP', titleKr: '삐처리', trackNumber: 1 },
  { id: 'ceremony', albumId: 'karma', titleEn: 'CEREMONY', trackNumber: 2, isTitleTrack: true },
  { id: 'creed', albumId: 'karma', titleEn: 'CREED', trackNumber: 3 },
  { id: 'mess', albumId: 'karma', titleEn: 'MESS', titleKr: '엉망', trackNumber: 4 },
  { id: 'in-my-head', albumId: 'karma', titleEn: 'In My Head', trackNumber: 5 },
  { id: 'half-time', albumId: 'karma', titleEn: 'HALF TIME', titleKr: '반전', trackNumber: 6 },
  { id: 'phoenix', albumId: 'karma', titleEn: 'Phoenix', trackNumber: 7 },
  { id: 'ghost', albumId: 'karma', titleEn: 'Ghost', trackNumber: 8 },
  { id: '0801', albumId: 'karma', titleEn: '0801', trackNumber: 9 },
  { id: 'ceremony-festival', albumId: 'karma', titleEn: 'CEREMONY (Festival ver.)', trackNumber: 10 },
  { id: 'ceremony-en', albumId: 'karma', titleEn: 'CEREMONY (English ver.)', trackNumber: 11 },

  // DO IT (Nov 21, 2025)
  { id: 'do-it', albumId: 'do-it', titleEn: 'Do It', trackNumber: 1, isTitleTrack: true },
  { id: 'divine', albumId: 'do-it', titleEn: 'DIVINE', titleKr: '신선놀음', trackNumber: 2 },
  { id: 'holiday', albumId: 'do-it', titleEn: 'Holiday', trackNumber: 3 },
  { id: 'photobook', albumId: 'do-it', titleEn: 'Photobook', trackNumber: 4 },
  { id: 'do-it-festival', albumId: 'do-it', titleEn: 'Do It (Festival ver.)', trackNumber: 5 },

  // 2026 Releases
  { id: 'endless-sun', albumId: 'endless-sun', titleEn: 'Endless Sun', trackNumber: 1, isTitleTrack: true },
  { id: 'stay-2026-song', albumId: 'stay-2026', titleEn: 'STAY', titleKr: '별, 빛', trackNumber: 1, isTitleTrack: true },
  { id: 'run-it', albumId: 'run-it', albumIds: ['run-it', 'this-and-that'], titleEn: 'RUN IT', trackNumber: 1, isTitleTrack: true },

  // SKZ-REPLAY 2026 Pt.1 (Aug 1, 2026)
  { id: 'battle-ground-kr', albumId: 'skz-replay-2026-pt1', titleEn: 'Battle Ground (Korean ver.)', trackNumber: 1 },
  { id: 'roman-empire', albumId: 'skz-replay-2026-pt1', titleEn: 'Roman Empire', trackNumber: 2 },
  { id: 'raining-stars', albumId: 'skz-replay-2026-pt1', titleEn: 'Raining stars', titleKr: '유성우', trackNumber: 4, unit: 'Han' },
  { id: 'the-little-things', albumId: 'skz-replay-2026-pt1', titleEn: 'The Little Things', titleKr: '행복 뭐 별거 없네요', trackNumber: 5, unit: 'I.N' },
  { id: 'goodbye', albumId: 'skz-replay-2026-pt1', titleEn: 'Goodbye', trackNumber: 6 },
  { id: 'still-here', albumId: 'skz-replay-2026-pt1', titleEn: 'Still Here', titleKr: '제자리걸음', trackNumber: 7, unit: 'Seungmin' },
  { id: 'into-the-current', albumId: 'skz-replay-2026-pt1', titleEn: 'Into The Current', titleKr: '급류', trackNumber: 8, unit: 'Seungmin' },
  { id: 'mic-and-brush', albumId: 'skz-replay-2026-pt1', titleEn: 'MIC&BRUSH', trackNumber: 9 },
  { id: 'perfume', albumId: 'skz-replay-2026-pt1', titleEn: 'PERFUME', trackNumber: 10 },
  { id: 'baby', albumId: 'skz-replay-2026-pt1', titleEn: 'BABY', trackNumber: 11 },
  { id: 'dont-say', albumId: 'skz-replay-2026-pt1', titleEn: "Don't Say", trackNumber: 12 },
  { id: 'my-name', albumId: 'skz-replay-2026-pt1', titleEn: 'My Name', titleKr: '명', trackNumber: 13, unit: 'Changbin' },
  { id: 'rev-it-up', albumId: 'skz-replay-2026-pt1', titleEn: 'REV IT UP', trackNumber: 14 },
  { id: 'limbo-live', albumId: 'skz-replay-2026-pt1', titleEn: 'LIMBO (LIVE ver.)', titleKr: '나지막이', trackNumber: 15, unit: 'Lee Know' },
  { id: 'hug-me-live', albumId: 'skz-replay-2026-pt1', titleEn: 'Hug Me (LIVE ver.)', titleKr: '안아줄게요', trackNumber: 16, unit: 'I.N' },

  // THIS & THAT (Aug 7, 2026) — RUN IT linked via albumIds above
  { id: 'this-and-that', albumId: 'this-and-that', titleEn: 'This & That', trackNumber: 2, isTitleTrack: true },
  { id: 'after-you', albumId: 'this-and-that', titleEn: 'After You', trackNumber: 3 },
  { id: 'farming', albumId: 'this-and-that', titleEn: 'FARMING', trackNumber: 4 },
  { id: 'i-do', albumId: 'this-and-that', titleEn: 'I DO', trackNumber: 5 },
  { id: 'way-out', albumId: 'this-and-that', titleEn: 'Way Out', trackNumber: 6 },
  { id: 'back-then', albumId: 'this-and-that', titleEn: 'Back Then', titleKr: '그 날', trackNumber: 7 },
  { id: 'this-and-that-festival', albumId: 'this-and-that', titleEn: 'This & That (Festival ver.)', trackNumber: 8 },

  // November 11th (Sep 10, 2026)
  { id: 'november-11th', albumId: 'november-11th', titleEn: 'November 11th', trackNumber: 1, isTitleTrack: true },

  // SUIATSU (Nov 9, 2026)
  { id: 'suiatsu', albumId: 'suiatsu', titleEn: 'SUIATSU', trackNumber: 1, isTitleTrack: true },
  { id: 'temple', albumId: 'suiatsu', titleEn: 'TEMPLE', trackNumber: 2 },
  { id: 'lonely-night', albumId: 'suiatsu', titleEn: 'Lonely Night', trackNumber: 3 },
  { id: 'last-take', albumId: 'suiatsu', titleEn: 'LAST TAKE', trackNumber: 4 },
  { id: 'christmas-love-party', albumId: 'suiatsu', titleEn: 'Christmas Love (Party ver.)', trackNumber: 5 },
  { id: 'suiatsu-deep', albumId: 'suiatsu', titleEn: 'SUIATSU (Deep ver.)', trackNumber: 6 },
  { id: 'suiatsu-boost', albumId: 'suiatsu', titleEn: 'SUIATSU (Boost ver.)', trackNumber: 7 },

  // SKZ-REPLAY 2026 Pt.2 (Nov 25, 2026)
  { id: 'irreplaceable', albumId: 'skz-replay-2026-pt2', titleEn: 'Irreplaceable', trackNumber: 1, isTitleTrack: true },
  { id: 'christmas-love-kr', albumId: 'skz-replay-2026-pt2', titleEn: 'Christmas Love (Korean Ver.)', trackNumber: 2 },
  { id: 'volcano', albumId: 'skz-replay-2026-pt2', titleEn: 'Volcano', trackNumber: 3, unit: 'Han' },
  { id: 'snain', albumId: 'skz-replay-2026-pt2', titleEn: 'Snain', trackNumber: 4, unit: 'Changbin, Felix, Seungmin' },
  { id: 'hold-on', albumId: 'skz-replay-2026-pt2', titleEn: 'Hold On', trackNumber: 5, unit: 'Seungmin' },
  { id: 'contradicting', albumId: 'skz-replay-2026-pt2', titleEn: 'Contradicting', titleKr: '그럴 수밖에', trackNumber: 6, unit: 'Hyunjin' },
  { id: 'miserable', albumId: 'skz-replay-2026-pt2', titleEn: 'Miserable (You & Me)', trackNumber: 7, unit: 'Han' },
  { id: 'want-so-bad', albumId: 'skz-replay-2026-pt2', titleEn: 'Want So Bad', trackNumber: 8, unit: 'Lee Know, Han' },
  { id: 'untitled-hyunjin-in', albumId: 'skz-replay-2026-pt2', titleEn: 'Untitled', trackNumber: 9, unit: 'Hyunjin, I.N' },
  { id: 'black-hole', albumId: 'skz-replay-2026-pt2', titleEn: 'Black Hole', trackNumber: 10, unit: 'Bang Chan, I.N' },
  { id: 'eternity', albumId: 'skz-replay-2026-pt2', titleEn: 'Eternity', trackNumber: 11, unit: 'Bang Chan' },
  { id: '13-han', albumId: 'skz-replay-2026-pt2', titleEn: '13', titleKr: '열셋', trackNumber: 12, unit: 'Han' },
  { id: 'long-for-you', albumId: 'skz-replay-2026-pt2', titleEn: 'Long for You', trackNumber: 13, unit: 'Hyunjin' },
  { id: 'hey-you', albumId: 'skz-replay-2026-pt2', titleEn: 'Hey You', trackNumber: 14, unit: 'Hyunjin' },
  { id: '12345-han', albumId: 'skz-replay-2026-pt2', titleEn: '1, 2, 3, 4, 5 (feat. Bae of NMIXX)', trackNumber: 15, unit: 'Han' },
  { id: 'respirator', albumId: 'skz-replay-2026-pt2', titleEn: 'Respirator', titleKr: '인공호흡', trackNumber: 16, unit: 'Han, Seungmin' },
  { id: 'maybe-han', albumId: 'skz-replay-2026-pt2', titleEn: 'Maybe', titleKr: '아마도', trackNumber: 17, unit: 'Han' },
  { id: 'human-han', albumId: 'skz-replay-2026-pt2', titleEn: 'Human', titleKr: '사람', trackNumber: 18, unit: 'Han' },
  { id: 'quill-pen', albumId: 'skz-replay-2026-pt2', titleEn: 'Quill Pen', titleKr: '깃펜', trackNumber: 19, unit: 'Hyunjin' },
  { id: 'side-effects-festival', albumId: 'skz-replay-2026-pt2', titleEn: 'Side Effects (Festival ver.)', titleKr: '부작용', trackNumber: 20 },
];

const MERGED_FEATURED_LYRICS = {
  ...FEATURED_LYRICS,
  ...EXTRA_FEATURED_LYRICS,
  ...ITZY_NMIXX_FEATURED_LYRICS,
};

const ALL_RAW_TRACKS: RawTrack[] = [
  ...RAW_TRACKS,
  ...R3_TWICE_RAW_TRACKS,
  ...ITZY_NMIXX_RAW_TRACKS,
];

export const INITIAL_SONGS: Song[] = ALL_RAW_TRACKS.map((t) => {
  const album = ALBUM_MAP[t.albumId];
  const artistId: ArtistId = t.artistId || album?.artistId || 'stray-kids';
  const category: SongSubcategory =
    t.category ||
    album?.category ||
    (album?.japanese ? 'japanese' : album?.english ? 'english' : 'korean');
  const featured = MERGED_FEATURED_LYRICS[t.id];
  const albumIds = t.albumIds && t.albumIds.length > 0 ? t.albumIds : [t.albumId];
  return {
    id: t.id,
    artistId,
    category,
    titleEn: t.titleEn,
    titleKr: t.titleKr,
    albumId: t.albumId,
    albumIds,
    albumTitle: album ? album.title : t.albumId,
    releaseDate: album ? album.releaseDate : '2024',
    year: album ? album.year : 2024,
    trackNumber: t.trackNumber,
    isTitleTrack: Boolean(t.isTitleTrack),
    unit: t.unit,
    credits: t.credits || (t.unit ? SELF_PRODUCED : BASE_3RACHA_CREDITS),
    sections: featured || buildPlaceholderSections(t.titleEn, t.titleKr, t.unit, artistId),
    viewCount: 0,
    locked: false,
    completed: Boolean(featured),
    coverImage: album?.coverImage,
    hasFullLyrics: Boolean(featured),
  };
});

export function getAlbumById(id: string): Album | undefined {
  return ALBUM_MAP[id];
}

export function resolveSongArtistId(song: Pick<Song, 'artistId' | 'albumId' | 'albumIds' | 'unit'>): ArtistId {
  if (song.artistId) return song.artistId;
  if (song.albumId === 'custom-twice' || song.albumId === 'custom-misamo') return 'twice';
  if (song.albumId === 'custom-3racha') return '3racha';
  if (song.albumId === 'custom-itzy') return 'itzy';
  if (song.albumId === 'custom-nmixx') return 'nmixx';
  const album = ALBUM_MAP[song.albumId];
  if (album?.artistId) return album.artistId;
  const u = (song.unit || '').toLowerCase();
  if (/\b(yeji|lia|ryujin|chaeryeong|yuna|itzy)\b/.test(u)) return 'itzy';
  if (/\b(lily|haewon|sullyoon|jinni|bae|jiwoo|kyujin|nmixx)\b/.test(u)) return 'nmixx';
  if (/\b(nayeon|jeongyeon|momo|sana|jihyo|mina|dahyun|chaeyoung|tzuyu|misamo|twice)\b/.test(u)) {
    return 'twice';
  }
  return 'stray-kids';
}

export function songBelongsToArtist(
  song: Pick<Song, 'id' | 'titleEn' | 'artistId' | 'albumId' | 'albumIds' | 'unit'>,
  target: 'all' | ArtistId
): boolean {
  if (target === 'all') return true;
  const primary = resolveSongArtistId(song);
  if (primary === target) return true;
  if (song.id === 'like-magic' && (target === 'stray-kids' || target === 'itzy' || target === 'nmixx')) {
    return true;
  }
  if (song.id === '12345-han' && target === 'nmixx') {
    return true;
  }
  if (target === '3racha') {
    if ((song.unit || '').toLowerCase().includes('3racha')) return true;
    const ids = [song.albumId, ...(song.albumIds || [])];
    return ids.some((id) => ALBUM_MAP[id]?.artistId === '3racha');
  }
  return false;
}
