import type { LyricSection, MemberId } from '../types';

function line(
  id: string,
  hangul: string,
  romanization: string,
  english: string,
  members: MemberId[]
) {
  return { id, hangul, romanization, english, members };
}

/**
 * Rich multi-member color-coded starter transcriptions showcasing:
 * - All 8 current members in their exact colors
 * - Woojin (former member, dark red #991B1B) on pre-2020 songs like Hellevator
 * - Dual-singer shared lines (2 colors in one line!)
 * - All singing (white #FFFFFF)
 * - Short excerpts + ready-to-transcribe slots for collaborative fan editing
 */
export const FEATURED_LYRICS: Record<string, LyricSection[]> = {
  'gods-menu': [
    {
      id: 'gm-intro',
      label: '[Intro]',
      lines: [
        line('gm-1', '네 손님, 어서 오십시오', 'Ne sonnim, eoseo osipsio', 'Welcome, honored guest', ['felix']),
        line('gm-2', '이게 우리 탕, 탕, 탕탕탕', 'Ige uri tang, tang, tangtangtang', 'This is our shot, tang, tang, tangtangtang', ['changbin', 'han']),
      ],
    },
    {
      id: 'gm-verse1',
      label: '[Verse 1]',
      lines: [
        line('gm-3', '원하는 건 뭐든 다 골라봐', 'Wonhaneun geon mwodeun da gollabwa', 'Pick whatever it is you crave', ['changbin']),
        line('gm-4', '우리만의 레시피로 완성해', 'Urimanui resipiro wanseonghae', 'Finished with our signature recipe', ['chan']),
        line('gm-5', '매운맛, 단맛, 전부 섞어봐', 'Maeunmat, danmat, jeonbu seokkeobwa', 'Mix the spice and the sweet all together', ['hyunjin']),
        line('gm-6', '입안에 퍼지는 강렬한 풍미', 'Ibane peojineun gangnyeolhan pungmi', 'Bold flavor spreading instantly', ['han']),
      ],
    },
    {
      id: 'gm-pre',
      label: '[Pre-Chorus]',
      lines: [
        line('gm-7', '불을 지펴봐, 지금 이 순간', 'Bureul jipyeobwa, jigeum i sungan', 'Light up the flame in this very moment', ['leeknow']),
        line('gm-8', '멈출 수 없는 뜨거운 열기', 'Meomchul su eomneun tteugeoun yeolgi', 'Unstoppable heat rising higher', ['seungmin']),
        line('gm-9', 'Cooking like a chef, I’m a five-star Michelin', 'Cooking like a chef, I’m a five-star Michelin', 'Cooking like a chef, I’m a five-star Michelin', ['felix']),
        line('gm-10', '준비된 메뉴가 펼쳐지는 밤', 'Junbidoen menyuga pyeolchyeojineun bam', 'Tonight our signature menu unfolds', ['in', 'chan']),
      ],
    },
    {
      id: 'gm-chorus',
      label: '[Chorus]',
      lines: [
        line('gm-11', 'DU DU DU DU DU DU', 'DU DU DU DU DU DU', 'DU DU DU DU DU DU', ['all']),
        line('gm-12', '이게 바로 神메뉴야', 'Ige baro sinmenyuya', 'This right here is God’s Menu', ['chan', 'changbin']),
        line('gm-13', '원하는 대로 다 차려줄게', 'Wonhaneun daero da charyeojulge', 'We serve it up however you want it', ['leeknow', 'hyunjin']),
        line('gm-14', '끝없는 에너지로 가득 채워', 'Kkeuteomneun eneojiro gadeuk chaewo', 'Filling the room with endless energy', ['all']),
      ],
    },
  ],
  'hellevator': [
    {
      id: 'hv-intro',
      label: '[Intro]',
      lines: [
        line('hv-1', '내 삶은 밑바닥 낭떠러지', 'Nae salmeun mitbadak nangtteoreoji', 'My life feels like the edge of a deep cliff', ['changbin']),
        line('hv-2', '어두운 터널 속을 홀로 걸어', 'Eoduun teoneol sogeul hollo georeo', 'Walking alone through the dark tunnel', ['han']),
      ],
    },
    {
      id: 'hv-verse1',
      label: '[Verse 1]',
      lines: [
        line('hv-3', '누군가 내 손을 잡아주기를', 'Nugunga nae soneul jabajugireul', 'Hoping someone reaches out to hold my hand', ['woojin']),
        line('hv-4', '위로 올라갈 빛을 찾아 헤매', 'Wiro ollagal bicheul chaja hemae', 'Searching for a light that leads upward', ['seungmin']),
        line('hv-5', '멈추지 않는 빗소리를 뚫고', 'Meomchuji anneun bitsorireul ttulkko', 'Breaking through the endless rain', ['chan', 'woojin']),
      ],
    },
    {
      id: 'hv-chorus',
      label: '[Chorus]',
      lines: [
        line('hv-6', 'I’m on a Hellevator', 'I’m on a Hellevator', 'I’m on a Hellevator', ['all']),
        line('hv-7', '어둠을 뚫고 올라가 위로', 'Eodumeul ttulkko ollaga wiro', 'Rising up straight through the dark', ['chan']),
        line('hv-8', '버티며 쌓아온 시간들 위로', 'Beotimyeo ssaaon sigandeul wiro', 'Standing atop every hard-fought hour', ['leeknow', 'in']),
        line('hv-9', '우리의 길을 직접 만들어', 'Uriui gireul jikjeop mandeureo', 'Carving out our very own path', ['all']),
      ],
    },
    {
      id: 'hv-bridge',
      label: '[Bridge]',
      lines: [
        line('hv-10', '마지막 문이 열릴 때까지', 'Majimak muni yeollil ttaekkaji', 'Until the final door swings open', ['woojin', 'seungmin']),
        line('hv-11', '절대 멈추지 않아, 우리는', 'Jeoldae meomchuji ana, urineun', 'We will never stop climbing', ['felix', 'hyunjin']),
      ],
    },
  ],
  'thunderous': [
    {
      id: 'th-intro',
      label: '[Intro]',
      lines: [
        line('th-1', 'Man, I’m not sorry, I’m dirty', 'Man, I’m not sorry, I’m dirty', 'Man, I’m not sorry, I’m dirty', ['changbin']),
        line('th-2', '오늘도 하늘에 천둥이 울려', 'Oneuldo haneure cheondungi ullyeo', 'Thunder rolls across the sky again today', ['felix']),
      ],
    },
    {
      id: 'th-verse1',
      label: '[Verse 1]',
      lines: [
        line('th-3', '웅웅웅 소리꾼들이 모였어', 'Ung-ung-ung sorikkundeuri moyeosseo', 'The thunderous voices have gathered', ['hyunjin']),
        line('th-4', '잔소리 따윈 가볍게 넘겨버려', 'Jansori ttawin gabyeopge neomgyeobeoryeo', 'Brushing off all the empty noise', ['han']),
        line('th-5', '우리의 깃발을 높이 휘둘러', 'Uriui gitbareul nopi hwidulleo', 'Waving our banner high above', ['leeknow', 'chan']),
      ],
    },
    {
      id: 'th-chorus',
      label: '[Chorus]',
      lines: [
        line('th-6', '퉤 퉤 퉤 소리꾼', 'Twae twae twae sorikkun', 'We are the thunderous crew', ['all']),
        line('th-7', '시끄럽게 울려 퍼지는 북소리', 'Sikkeureopge ullyeo peojineun buksori', 'The booming drums echo loud and wide', ['changbin', 'felix']),
        line('th-8', '흔들리지 않는 우리의 리듬', 'Heundeulliji anneun uriui rideum', 'Our rhythm stands unshaken', ['seungmin', 'in']),
        line('th-9', '소리쳐라 끝까지, Stray Kids', 'Sorichyeora kkeutkkaji, Stray Kids', 'Shout it till the very end, Stray Kids', ['all']),
      ],
    },
  ],
  'maniac': [
    {
      id: 'mn-intro',
      label: '[Intro]',
      lines: [
        line('mn-1', 'Maniac', 'Maniac', 'Maniac', ['felix']),
        line('mn-2', '정상인 척하는 거짓된 가면', 'Jeongsangin cheokaneun geojitdoen gamyeon', 'A false mask pretending to be normal', ['chan']),
      ],
    },
    {
      id: 'mn-verse1',
      label: '[Verse 1]',
      lines: [
        line('mn-3', '나사가 풀린 듯 돌아가는 하루', 'Nasaga pullin deut doraganeun haru', 'A day spinning like a loosened screw', ['han']),
        line('mn-4', '숨겨둔 본능이 깨어나는 밤', 'Sumgyeodun bonneungi kkaeeonaneun bam', 'The night when hidden instincts wake', ['hyunjin']),
        line('mn-5', '정해진 틀 따윈 부숴버려', 'Jeonghaejin teul ttawin buswobeoryeo', 'Shatter the rigid frame they built', ['changbin']),
      ],
    },
    {
      id: 'mn-chorus',
      label: '[Chorus]',
      lines: [
        line('mn-6', 'Maniac, 나사 빠진 것처럼', 'Maniac, nasa ppajin geotcheoreom', 'Maniac, like the gears came loose', ['all']),
        line('mn-7', '핑핑 돌아가는 네 머릿속을 봐', 'Pingping doraganeun ne meoritsogeul bwa', 'Look at the spark spinning in your head', ['leeknow', 'seungmin']),
        line('mn-8', '이상함 속의 진짜 우리 모습', 'Isangham sogui jinjja uri moseup', 'Inside the oddity lives our true self', ['in', 'felix']),
      ],
    },
  ],
  's-class': [
    {
      id: 'sc-intro',
      label: '[Intro]',
      lines: [
        line('sc-1', '여긴 서울특별시, 별빛이 쏟아지는 곳', 'Yeogin seoulteukbyeolsi, byeolbichi ssodajineun got', 'This is Seoul City where the starlight pours', ['felix']),
        line('sc-2', '특별한 녀석들의 무대가 시작돼', 'Teukbyeolhan nyeoseokdeurui mudaega sijakdwae', 'The stage for the extraordinary begins', ['chan']),
      ],
    },
    {
      id: 'sc-verse1',
      label: '[Verse 1]',
      lines: [
        line('sc-3', '별난 놈들 중에서도 가장 특', 'Byeollan nomdeul jungeseodo gajang teuk', 'The standout even among the standouts', ['changbin']),
        line('sc-4', '빛나는 별을 향해 손을 뻗어', 'Binnaneun byeoreul hyanghae soneul ppeodeo', 'Reaching straight up for the brightest star', ['hyunjin']),
        line('sc-5', '이 도시의 밤을 환하게 밝혀', 'I dosiui bameul hwanhage balkyeo', 'Lighting up the city skyline bright', ['han']),
      ],
    },
    {
      id: 'sc-chorus',
      label: '[Chorus]',
      lines: [
        line('sc-6', '별의 별의 별의 별의 특', 'Byeorui byeorui byeorui byeorui teuk', 'S-Class, shining brighter than the rest', ['all']),
        line('sc-7', '반짝이는 밤하늘의 주인공', 'Banjjagineun bamhaneurui juingong', 'Leading the gleaming midnight sky', ['seungmin', 'leeknow']),
        line('sc-8', '세상에 하나뿐인 우리의 색', 'Sesange hanappunin uriui saek', 'Our one-of-a-kind color across the world', ['in', 'chan']),
      ],
    },
  ],
  'lalalala': [
    {
      id: 'll-intro',
      label: '[Intro]',
      lines: [
        line('ll-1', '오늘도 흔들리는 세상 속에서', 'Oneuldo heundeullineun sesang sogeseo', 'Even inside a shaking world today', ['chan']),
        line('ll-2', '음악이 울리면 우린 하나가 돼', 'Eumagi ullimyeon urin hanaga dwae', 'When the music drops, we become one', ['felix']),
      ],
    },
    {
      id: 'll-chorus',
      label: '[Chorus]',
      lines: [
        line('ll-3', '락 (樂), 느껴봐 이 전율을', 'Rak, neukkyeobwa i jeonyureul', 'Feel the thrill of pure joy, rock it', ['all']),
        line('ll-4', 'La-la-la-la, 멈추지 않는 노래', 'La-la-la-la, meomchuji anneun norae', 'La-la-la-la, a song that never stops', ['changbin', 'han']),
        line('ll-5', '밤새도록 뛰는 심장 소리', 'Bamsaedorok ttwineun simjang sori', 'Heartbeats racing all through the night', ['hyunjin', 'leeknow']),
        line('ll-6', '우리가 만든 즐거움의 파도', 'Uriga mandeun jeulgeoumui pado', 'Riding the wave of joy we created', ['seungmin', 'in']),
      ],
    },
  ],
  'chk-chk-boom': [
    {
      id: 'ccb-intro',
      label: '[Intro]',
      lines: [
        line('ccb-1', 'Boom, 과녁을 정조준해', 'Boom, gwanyeogeul jeongjojunhae', 'Boom, lock straight onto the target', ['felix']),
        line('ccb-2', '빗나가지 않아, 언제나 완벽해', 'Bitnagaji ana, eonjena wanbyeokhae', 'Never miss a beat, locked in clean', ['chan']),
      ],
    },
    {
      id: 'ccb-chorus',
      label: '[Chorus]',
      lines: [
        line('ccb-3', 'Chk Chk Boom, 전 세계를 울려', 'Chk Chk Boom, jeon segyereul ullyeo', 'Chk Chk Boom, echoing across the globe', ['all']),
        line('ccb-4', '멈출 수 없는 우리의 행진', 'Meomchul su eomneun uriui haengjin', 'Our march keeps pushing forward', ['changbin', 'hyunjin']),
        line('ccb-5', '내일의 무대도 모두 삼켜버려', 'Naeirui mudaedo modu samkyeobeoryeo', 'Ready to take on tomorrow’s stage', ['han', 'leeknow']),
        line('ccb-6', '흔들림 없이 끝까지 가보자', 'Heundeullim eopsi kkeutkkaji gaboja', 'Steady and fearless until the end', ['seungmin', 'in']),
      ],
    },
  ],
  'red-lights': [
    {
      id: 'rl-verse',
      label: '[Verse 1]',
      lines: [
        line('rl-1', '숨이 막히는 붉은빛 조명 아래', 'Sumi makineun bulgeunbit jomyeong arae', 'Beneath the breathless crimson lights', ['chan']),
        line('rl-2', '벗어날 수 없는 강박의 그림자', 'Beoseonal su eomneun gangbagui geurimja', 'Shadows of obsession pulling close', ['hyunjin']),
        line('rl-3', '밤이 깊어질수록 선명해지는 소리', 'Bami gipeojilsurok seonmyeonghaejineun sori', 'The deeper the night, the clearer the call', ['chan', 'hyunjin']),
      ],
    },
  ],
  'ceremony': [
    {
      id: 'cr-chorus',
      label: '[Chorus]',
      lines: [
        line('cr-1', '화려한 축포가 터지는 밤', 'Hwaryeohan chukpoga teojineun bam', 'A night lit by grand fireworks', ['all']),
        line('cr-2', '우리의 땀과 열정의 세리머니', 'Uriui ttamgwa yeoljeongui serimeoni', 'A ceremony for our sweat and passion', ['chan', 'changbin']),
        line('cr-3', '높이 든 트로피 위로 빛나는 이름', 'Nopi deun teuropi wiro binnaneun ireum', 'Names shining high above the stage', ['han', 'felix']),
        line('cr-4', '함께 걸어온 모든 발걸음에 박수를', 'Hamkke georeoon modeun balgeoreume baksureul', 'Applause for every step we walked together', ['seungmin', 'in']),
      ],
    },
  ],
};

import type { ArtistId } from '../types';

/**
 * Generates clean starter sections for tracks awaiting full fan transcription.
 */
export function buildPlaceholderSections(
  titleEn: string,
  titleKr?: string,
  unit?: string,
  artistId?: ArtistId
): LyricSection[] {
  const defaultGroupId: MemberId =
    artistId === 'twice'
      ? 'twice-all'
      : artistId === 'itzy'
      ? 'itzy-all'
      : artistId === 'nmixx'
      ? 'nmixx-all'
      : 'all';
  const displayMembers: MemberId[] = unit
    ? inferMembersFromUnit(unit, artistId)
    : [defaultGroupId];
  const defaultDuos: MemberId[] =
    artistId === 'twice'
      ? ['nayeon', 'jihyo']
      : artistId === 'itzy'
      ? ['yeji', 'ryujin']
      : artistId === 'nmixx'
      ? ['lily', 'haewon']
      : ['chan', 'han'];
  const titleLabel = titleKr ? `${titleKr} (${titleEn})` : titleEn;
  const memberHint =
    artistId === 'twice'
      ? 'Assign any of the 9 TWICE members, OT9, or dual/featured vocalists on a single line.'
      : artistId === 'itzy'
      ? 'Assign Yeji, Lia, Ryujin, Chaeryeong, Yuna, OT5, or dual/featured vocalists on a single line.'
      : artistId === 'nmixx'
      ? 'Assign Lily, Haewon, Sullyoon, Bae, Jiwoo, Kyujin (plus Jinni on 2022 OT7 tracks), or dual/featured vocalists.'
      : artistId === '3racha'
      ? 'Assign CB97, SPEARB, J.ONE, All (3RACHA), or toggle back to Bang Chan / Changbin / Han anytime.'
      : 'Assign any of the 8 members, Woojin (former), All (white), or two members on one dual-color line.';

  return [
    {
      id: 'tmpl-1',
      label: '[Verse 1]',
      lines: [
        line(
          'tmpl-l1',
          `${titleKr || titleEn} — 가사 전사가 아직 비어 있습니다`,
          `${titleEn} — romanization awaiting community submission`,
          `No full transcript for "${titleLabel}" yet. Click "Propose Edit" to add lines and earn XP.`,
          displayMembers
        ),
      ],
    },
    {
      id: 'tmpl-2',
      label: '[Chorus]',
      lines: [
        line(
          'tmpl-l2',
          '각 줄마다 멤버 색상을 지정하거나 듀엣 라인을 추가할 수 있습니다',
          'Gak julmada membeo saeksangeul jijeonghageona dyuet raineul chugahal su isseumnida',
          memberHint,
          displayMembers.length >= 2 ? displayMembers.slice(0, 2) : defaultDuos
        ),
      ],
    },
  ];
}

export function inferMembersFromUnit(unit: string, artistId?: ArtistId): MemberId[] {
  const u = unit.toLowerCase();
  const out: MemberId[] = [];
  // Stray Kids & 3RACHA
  if (u.includes('bang chan') || u.includes('cb97') || u.includes('3racha')) out.push('chan');
  if (u.includes('lee know')) out.push('leeknow');
  if (u.includes('changbin') || u.includes('spearb') || u.includes('3racha')) out.push('changbin');
  if (u.includes('hyunjin')) out.push('hyunjin');
  if (/\bhan\b/i.test(u) || u.includes('j.one') || u.includes('3racha')) out.push('han');
  if (u.includes('felix')) out.push('felix');
  if (u.includes('seungmin')) out.push('seungmin');
  if (u.includes('i.n')) out.push('in');
  if (u.includes('woojin')) out.push('woojin');
  // TWICE & MISAMO
  if (u.includes('nayeon')) out.push('nayeon');
  if (u.includes('jeongyeon')) out.push('jeongyeon');
  if (u.includes('momo') || u.includes('misamo')) out.push('momo');
  if (u.includes('sana') || u.includes('misamo')) out.push('sana');
  if (u.includes('jihyo')) out.push('jihyo');
  if (u.includes('mina') || u.includes('misamo')) out.push('mina');
  if (u.includes('dahyun')) out.push('dahyun');
  if (u.includes('chaeyoung')) out.push('chaeyoung');
  if (u.includes('tzuyu')) out.push('tzuyu');
  // ITZY
  if (u.includes('yeji')) out.push('yeji');
  if (/\blia\b/i.test(u)) out.push('lia');
  if (u.includes('ryujin')) out.push('ryujin');
  if (u.includes('chaeryeong')) out.push('chaeryeong');
  if (u.includes('yuna')) out.push('yuna');
  // NMIXX
  if (u.includes('lily')) out.push('lily');
  if (u.includes('haewon')) out.push('haewon');
  if (u.includes('sullyoon')) out.push('sullyoon');
  if (u.includes('jinni')) out.push('jinni');
  if (/\bbae\b/i.test(u)) out.push('bae');
  if (u.includes('jiwoo')) out.push('jiwoo');
  if (u.includes('kyujin')) out.push('kyujin');

  if (out.length > 0) return Array.from(new Set(out));
  if (artistId === 'twice') return ['twice-all'];
  if (artistId === 'itzy') return ['itzy-all'];
  if (artistId === 'nmixx') return ['nmixx-all'];
  return ['all'];
}
