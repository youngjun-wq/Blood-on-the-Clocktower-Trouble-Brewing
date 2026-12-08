import { RoleDefinition, RoleTeam } from '../types/game';

export const TROUBLE_BREWING_ROLES: RoleDefinition[] = [
  // [마을주민 - 선량 (Good)]
  {
    id: 'washerwoman',
    name: '세탁부',
    englishName: 'Washerwoman',
    team: 'townsfolk',
    teamLabel: '마을주민',
    alignment: 'good',
    ability: '당신은 스토리텔러가 지정한 2명 중, 1명이 어떤 직업을 가진 마을주민인지 알고 시작합니다.',
    firstNightOrder: 5,
    otherNightsOrder: null,
    iconKey: 'shirt',
  },
  {
    id: 'librarian',
    name: '사서',
    englishName: 'Librarian',
    team: 'townsfolk',
    teamLabel: '마을주민',
    alignment: 'good',
    ability: '당신은 스토리텔러가 지정한 2명 중, 1명이 어떤 직업을 가진 이방인인지 알고 시작합니다.',
    firstNightOrder: 6,
    otherNightsOrder: null,
    iconKey: 'book',
  },
  {
    id: 'investigator',
    name: '조사관',
    englishName: 'Investigator',
    team: 'townsfolk',
    teamLabel: '마을주민',
    alignment: 'good',
    ability: '당신은 스토리텔러가 지정한 2명 중, 1명이 어떤 직업을 가진 하수인인지 알고 시작합니다.',
    firstNightOrder: 7,
    otherNightsOrder: null,
    iconKey: 'search',
  },
  {
    id: 'chef',
    name: '요리사',
    englishName: 'Chef',
    team: 'townsfolk',
    teamLabel: '마을주민',
    alignment: 'good',
    ability: '당신은 사악한 참가자가 몇 쌍으로 앉아있는지 알고 시작합니다.',
    firstNightOrder: 8,
    otherNightsOrder: null,
    iconKey: 'utensils',
  },
  {
    id: 'empath',
    name: '공감능력자',
    englishName: 'Empath',
    team: 'townsfolk',
    teamLabel: '마을주민',
    alignment: 'good',
    ability: '매일 밤, 당신의 살아있는 두 이웃 중 얼마나 많은 사람이 사악한지 알게 됩니다.',
    firstNightOrder: 9,
    otherNightsOrder: 8,
    iconKey: 'heart-handshake',
  },
  {
    id: 'soldier',
    name: '군인',
    englishName: 'Soldier',
    team: 'townsfolk',
    teamLabel: '마을주민',
    alignment: 'good',
    ability: '당신은 악마의 공격으로부터 안전합니다.',
    firstNightOrder: null,
    otherNightsOrder: null,
    iconKey: 'shield',
  },
  {
    id: 'undertaker',
    name: '장의사',
    englishName: 'Undertaker',
    team: 'townsfolk',
    teamLabel: '마을주민',
    alignment: 'good',
    ability: '매일 밤*, 오늘 처형된 참가자의 직업을 알게 됩니다. (*첫날밤 제외)',
    firstNightOrder: null,
    otherNightsOrder: 7,
    iconKey: 'scroll',
  },
  {
    id: 'monk',
    name: '수도승',
    englishName: 'Monk',
    team: 'townsfolk',
    teamLabel: '마을주민',
    alignment: 'good',
    ability: '매일 밤*, 당신을 제외한 참가자 1명을 선택합니다. 그들은 오늘 밤 악마로부터 안전합니다. (*첫날밤 제외)',
    firstNightOrder: null,
    otherNightsOrder: 2,
    iconKey: 'cross',
  },
  {
    id: 'ravenkeeper',
    name: '레이븐키퍼',
    englishName: 'Ravenkeeper',
    team: 'townsfolk',
    teamLabel: '마을주민',
    alignment: 'good',
    ability: '만약 당신이 밤에 죽는다면, 깨어나 참가자 1명을 선택합니다. 그 참가자의 직업을 알게 됩니다.',
    firstNightOrder: null,
    otherNightsOrder: 6,
    iconKey: 'feather',
  },
  {
    id: 'virgin',
    name: '처녀',
    englishName: 'Virgin',
    team: 'townsfolk',
    teamLabel: '마을주민',
    alignment: 'good',
    ability: '게임 중, 당신을 처음 재판에 지명한 사람이 마을주민이라면, 그 참가자는 처녀 대신 즉시 처형됩니다.',
    firstNightOrder: null,
    otherNightsOrder: null,
    iconKey: 'sparkles',
  },
  {
    id: 'slayer',
    name: '슬레이어',
    englishName: 'Slayer',
    team: 'townsfolk',
    teamLabel: '마을주민',
    alignment: 'good',
    ability: '게임 중 한 번, 낮에 공개적으로 참가자 1명을 지목합니다. 만약 악마를 지목했다면, 그 악마가 사망합니다.',
    firstNightOrder: null,
    otherNightsOrder: null,
    iconKey: 'crosshair',
  },
  {
    id: 'fortuneteller',
    name: '점쟁이',
    englishName: 'Fortune Teller',
    team: 'townsfolk',
    teamLabel: '마을주민',
    alignment: 'good',
    ability: '매일 밤, 당신이 선택한 2명의 참가자 중에 악마가 있는지 알게 됩니다. 참고로 실제로는 선량하지만 당신에게는 악마로 보이는 사람이 1명 있습니다.',
    firstNightOrder: 10,
    otherNightsOrder: 9,
    iconKey: 'eye',
  },
  {
    id: 'mayor',
    name: '시장',
    englishName: 'Mayor',
    team: 'townsfolk',
    teamLabel: '마을주민',
    alignment: 'good',
    ability: '3명의 참가자만 살아남았고, 그날 아무도 처형되지 않는다면 당신의 팀이 승리합니다. 만약 당신이 밤에 죽는다면 다른 참가자가 대신 희생될 수도 있습니다.',
    firstNightOrder: null,
    otherNightsOrder: null,
    iconKey: 'landmark',
  },

  // [이방인 - 선량 (Good)]
  {
    id: 'drunk',
    name: '주정뱅이',
    englishName: 'Drunk',
    team: 'outsider',
    teamLabel: '이방인',
    alignment: 'good',
    ability: '당신은 취했다는 사실을 모릅니다. 당신은 자신이 마을주민 캐릭터라고 생각하지만 사실 아닙니다.',
    firstNightOrder: null,
    otherNightsOrder: null,
    iconKey: 'wine',
  },
  {
    id: 'saint',
    name: '성자',
    englishName: 'Saint',
    team: 'outsider',
    teamLabel: '이방인',
    alignment: 'good',
    ability: '당신이 재판을 통해 처형된다면 당신의 팀은 패배합니다.',
    firstNightOrder: null,
    otherNightsOrder: null,
    iconKey: 'sun',
  },
  {
    id: 'butler',
    name: '집사',
    englishName: 'Butler',
    team: 'outsider',
    teamLabel: '이방인',
    alignment: 'good',
    ability: '매일 밤, 당신은 다른 참가자 1명을 선택합니다. 그날은 당신이 선택한 참가자가 투표할 때만 투표할 수 있습니다.',
    firstNightOrder: 11,
    otherNightsOrder: 10,
    iconKey: 'bell',
  },
  {
    id: 'recluse',
    name: '은둔자',
    englishName: 'Recluse',
    team: 'outsider',
    teamLabel: '이방인',
    alignment: 'good',
    ability: '당신은 실제로 선량하지만 다른 사람들에게 사악하게 보일 수 있으며, 당신이 죽은 상태에서도 다른 사람들에게 사악하게 보일 수 있습니다.',
    firstNightOrder: null,
    otherNightsOrder: null,
    iconKey: 'moon',
  },

  // [하수인 - 사악 (Evil)]
  {
    id: 'poisoner',
    name: '독살범',
    englishName: 'Poisoner',
    team: 'minion',
    teamLabel: '하수인',
    alignment: 'evil',
    ability: '매일 밤, 참가자 1명을 지목합니다. 그 참가자는 오늘 밤부터 내일 해 질 녘까지 중독됩니다.',
    firstNightOrder: 3,
    otherNightsOrder: 1,
    iconKey: 'flask',
  },
  {
    id: 'scarletwoman',
    name: '부정한 여자',
    englishName: 'Scarlet Woman',
    team: 'minion',
    teamLabel: '하수인',
    alignment: 'evil',
    ability: '5명 이상의 참가자가 살아있는 상태에서 악마가 죽는다면 당신이 악마가 됩니다.',
    firstNightOrder: null,
    otherNightsOrder: 4,
    iconKey: 'flame',
  },
  {
    id: 'baron',
    name: '남작',
    englishName: 'Baron',
    team: 'minion',
    teamLabel: '하수인',
    alignment: 'evil',
    ability: '게임을 시작할 때, 마을주민 캐릭터 2명을 이방인 캐릭터로 교체합니다.',
    firstNightOrder: null,
    otherNightsOrder: null,
    iconKey: 'crown',
  },
  {
    id: 'spy',
    name: '스파이',
    englishName: 'Spy',
    team: 'minion',
    teamLabel: '하수인',
    alignment: 'evil',
    ability: '매일 밤, 당신은 스토리텔러의 그리모어를 볼 수 있습니다. 당신은 실제로 사악하지만 다른 사람들에게 선량하게 보일 수 있으며, 당신이 죽은 상태에서도 다른 사람들에게 선량하게 보일 수 있습니다.',
    firstNightOrder: 4,
    otherNightsOrder: 3,
    iconKey: 'glasses',
  },

  // [악마 - 사악 (Evil)]
  {
    id: 'imp',
    name: '임프',
    englishName: 'Imp',
    team: 'demon',
    teamLabel: '악마',
    alignment: 'evil',
    ability: '매일 밤*, 지목한 참가자를 살해합니다. 만약 스스로를 지목했다면 하수인 중 1명을 선택해 임프로 만듭니다. (*첫날밤 제외)',
    firstNightOrder: null,
    otherNightsOrder: 5,
    iconKey: 'skull',
  },
];

export const ROLE_BY_ID: Record<string, RoleDefinition> = Object.fromEntries(
  TROUBLE_BREWING_ROLES.map((r) => [r.id, r])
);

export const TEAM_META: Record<
  RoleTeam,
  {
    label: string;
    english: string;
    alignmentLabel: string;
    colorHex: string;
    textColorClass: string;
    bgSoftClass: string;
    borderClass: string;
  }
> = {
  townsfolk: {
    label: '마을주민',
    english: 'Townsfolk',
    alignmentLabel: '선량',
    colorHex: '#2563eb',
    textColorClass: 'text-sky-300',
    bgSoftClass: 'bg-sky-950/50',
    borderClass: 'border-sky-700/50',
  },
  outsider: {
    label: '이방인',
    english: 'Outsider',
    alignmentLabel: '선량',
    colorHex: '#0d9488',
    textColorClass: 'text-teal-300',
    bgSoftClass: 'bg-teal-950/50',
    borderClass: 'border-teal-700/50',
  },
  minion: {
    label: '하수인',
    english: 'Minion',
    alignmentLabel: '사악',
    colorHex: '#ea580c',
    textColorClass: 'text-amber-400',
    bgSoftClass: 'bg-amber-950/45',
    borderClass: 'border-amber-700/50',
  },
  demon: {
    label: '악마',
    english: 'Demon',
    alignmentLabel: '사악',
    colorHex: '#dc2626',
    textColorClass: 'text-red-400',
    bgSoftClass: 'bg-red-950/55',
    borderClass: 'border-red-700/60',
  },
};

export interface TeamDistribution {
  townsfolk: number;
  outsider: number;
  minion: number;
  demon: number;
  isOfficial: boolean;
}

// 5~15인은 공식 인원 배분, 16~20인은 하우스 룰 기본 가이드 제공
export function getRecommendedDistribution(playerCount: number): TeamDistribution {
  const clamped = Math.max(5, Math.min(20, playerCount));
  const official: Record<number, Omit<TeamDistribution, 'isOfficial'>> = {
    5: { townsfolk: 3, outsider: 0, minion: 1, demon: 1 },
    6: { townsfolk: 3, outsider: 1, minion: 1, demon: 1 },
    7: { townsfolk: 5, outsider: 0, minion: 1, demon: 1 },
    8: { townsfolk: 5, outsider: 1, minion: 1, demon: 1 },
    9: { townsfolk: 5, outsider: 2, minion: 1, demon: 1 },
    10: { townsfolk: 7, outsider: 0, minion: 2, demon: 1 },
    11: { townsfolk: 7, outsider: 1, minion: 2, demon: 1 },
    12: { townsfolk: 7, outsider: 2, minion: 2, demon: 1 },
    13: { townsfolk: 9, outsider: 0, minion: 3, demon: 1 },
    14: { townsfolk: 9, outsider: 1, minion: 3, demon: 1 },
    15: { townsfolk: 9, outsider: 2, minion: 3, demon: 1 },
  };
  if (official[clamped]) {
    return { ...official[clamped], isOfficial: true };
  }
  // 16~20인 확장 가이드 (기본 3하수인 + 1악마, 나머지 마을주민/이방인 자유 커스텀)
  const extra = clamped - 15;
  const outsider = extra >= 3 ? 2 : extra === 2 ? 1 : 0;
  const minion = 3;
  const demon = 1;
  const townsfolk = clamped - outsider - minion - demon;
  return { townsfolk, outsider, minion, demon, isOfficial: false };
}

export const REMINDER_TOKENS: string[] = [
  '중독됨(독살범)',
  '보호됨(수도승)',
  '붉은 청어(점쟁이)',
  '주인(집사)',
  '처녀 능력 사용됨',
  '슬레이어 능력 사용됨',
  '오늘 처형됨',
  '세탁부/사서/조사관 대상',
];

export interface NightOrderStep {
  key: string;
  order: number;
  title: string;
  roleId: string | null;
  instruction: string;
  conditionNote?: string;
}

export const FIRST_NIGHT_ORDER: NightOrderStep[] = [
  {
    key: 'fn_minion_info',
    order: 1,
    title: '하수인 정보 공유',
    roleId: null,
    instruction: '7인 이상인 경우, 하수인들을 깨워 서로와 악마가 누구인지 알려줍니다.',
    conditionNote: '7인 이상 진행 시',
  },
  {
    key: 'fn_demon_info',
    order: 2,
    title: '악마 정보 공유 (블러프 3개)',
    roleId: null,
    instruction: '7인 이상인 경우, 악마를 깨워 하수인들과 게임에 없는 선량한 직업 블러프 3개를 알려줍니다.',
  },
  {
    key: 'fn_poisoner',
    order: 3,
    title: '독살범',
    roleId: 'poisoner',
    instruction: '참가자 1명을 지목하게 합니다. 해당 참가자에게 [중독됨(독살범)] 토큰을 부착합니다.',
  },
  {
    key: 'fn_spy',
    order: 4,
    title: '스파이',
    roleId: 'spy',
    instruction: '스파이에게 현재 그리모어(전체 직업/토큰 배치)를 보여줍니다.',
  },
  {
    key: 'fn_washerwoman',
    order: 5,
    title: '세탁부',
    roleId: 'washerwoman',
    instruction: '2명의 참가자를 가리키고, 그중 1명이 가진 마을주민 직업을 보여줍니다.',
  },
  {
    key: 'fn_librarian',
    order: 6,
    title: '사서',
    roleId: 'librarian',
    instruction: '2명의 참가자를 가리키고, 그중 1명이 가진 이방인 직업을 보여줍니다. (이방인이 없으면 0 손동작)',
  },
  {
    key: 'fn_investigator',
    order: 7,
    title: '조사관',
    roleId: 'investigator',
    instruction: '2명의 참가자를 가리키고, 그중 1명이 가진 하수인 직업을 보여줍니다.',
  },
  {
    key: 'fn_chef',
    order: 8,
    title: '요리사',
    roleId: 'chef',
    instruction: '서로 인접해 앉은 사악한 참가자 쌍의 수를 손가락으로 알려줍니다.',
  },
  {
    key: 'fn_empath',
    order: 9,
    title: '공감능력자',
    roleId: 'empath',
    instruction: '양옆의 살아있는 두 이웃 중 사악한 참가자의 수(0, 1, 2)를 알려줍니다.',
  },
  {
    key: 'fn_fortuneteller',
    order: 10,
    title: '점쟁이',
    roleId: 'fortuneteller',
    instruction: '2명을 지목하게 하고, 악마 또는 [붉은 청어] 포함 여부를 알려줍니다.',
  },
  {
    key: 'fn_butler',
    order: 11,
    title: '집사',
    roleId: 'butler',
    instruction: '본인 외 다른 참가자 1명을 선택하게 하여 [주인(집사)] 토큰을 부착합니다.',
  },
];

export const OTHER_NIGHTS_ORDER: NightOrderStep[] = [
  {
    key: 'on_poisoner',
    order: 1,
    title: '독살범',
    roleId: 'poisoner',
    instruction: '이전 중독 토큰을 회수하고, 새로 지목한 1명에게 [중독됨(독살범)] 토큰을 부착합니다.',
  },
  {
    key: 'on_monk',
    order: 2,
    title: '수도승',
    roleId: 'monk',
    instruction: '본인 제외 1명을 지목하게 하여 [보호됨(수도승)] 토큰을 부착합니다.',
  },
  {
    key: 'on_spy',
    order: 3,
    title: '스파이',
    roleId: 'spy',
    instruction: '스파이에게 최신 그리모어를 보여줍니다.',
  },
  {
    key: 'on_scarletwoman',
    order: 4,
    title: '부정한 여자 (조건 충족 시)',
    roleId: 'scarletwoman',
    instruction: '5명 이상 생존 상태에서 악마가 사망했다면 깨워 새로운 악마가 되었음을 알립니다.',
    conditionNote: '악마 사망 & 생존자 5명 이상일 때만',
  },
  {
    key: 'on_imp',
    order: 5,
    title: '임프',
    roleId: 'imp',
    instruction: '살해할 1명을 지목하게 합니다. 스스로를 지목했다면 살아있는 하수인 1명을 새 임프로 지정합니다.',
  },
  {
    key: 'on_ravenkeeper',
    order: 6,
    title: '레이븐키퍼 (밤에 사망 시)',
    roleId: 'ravenkeeper',
    instruction: '오늘 밤 사망했다면 깨워 참가자 1명을 지목하게 하고 그 직업을 알려줍니다.',
    conditionNote: '오늘 밤 사망했을 때만',
  },
  {
    key: 'on_undertaker',
    order: 7,
    title: '장의사 (낮에 처형자 발생 시)',
    roleId: 'undertaker',
    instruction: '오늘 낮에 처형된 참가자가 있다면 그 참가자의 직업을 알려줍니다.',
    conditionNote: '오늘 낮 처형자가 있을 때만',
  },
  {
    key: 'on_empath',
    order: 8,
    title: '공감능력자',
    roleId: 'empath',
    instruction: '양옆의 살아있는 두 이웃 중 사악한 참가자의 수(0, 1, 2)를 알려줍니다.',
  },
  {
    key: 'on_fortuneteller',
    order: 9,
    title: '점쟁이',
    roleId: 'fortuneteller',
    instruction: '2명을 지목하게 하고, 악마 또는 [붉은 청어] 포함 여부를 알려줍니다.',
  },
  {
    key: 'on_butler',
    order: 10,
    title: '집사',
    roleId: 'butler',
    instruction: '본인 제외 다른 참가자 1명을 선택하게 하여 [주인(집사)] 토큰을 갱신합니다.',
  },
];

export const INVITATION_PARAGRAPHS = [
  '친애하는 주민 여러분, 평화롭던 우리 마을, 레이븐스우드 블러프에 다시금 어두운 그림자가 드리웠습니다. 시계탑의 종소리가 울릴 때마다, 무고한 이들의 비명소리가 밤공기를 가릅니다. 우리 중에 숨어든 사악한 존재, \'악마\'가 깨어났음이 분명합니다.',
  '낮에는 이웃의 탈을 쓰고 함께 웃고 떠들지만, 밤이 되면 날카로운 발톱을 드러내는 자가 누구입니까? 당신의 옆에 앉은 제빵사는 진실을 말하고 있습니까? 광장 건너편의 사서는 정말로 아무것도 보지 못했을까요?',
  '당신을 이 비극과 심판의 현장으로 초대합니다. 진실을 밝혀 마을을 구하시겠습니까? 아니면 거짓으로 혼란을 가중시키시겠습니까?',
];
