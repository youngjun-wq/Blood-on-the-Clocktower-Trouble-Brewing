export type RoleTeam = 'townsfolk' | 'outsider' | 'minion' | 'demon';
export type Alignment = 'good' | 'evil';
export type DisplayMode =
  | 'invitation'
  | 'role_reveal'
  | 'day'
  | 'night'
  | 'roles'
  | 'gameover';

export interface RoleDefinition {
  id: string;
  name: string;
  englishName: string;
  team: RoleTeam;
  teamLabel: string;
  alignment: Alignment;
  ability: string;
  firstNightOrder: number | null;
  otherNightsOrder: number | null;
  iconKey: string;
}

export interface Player {
  id: number;
  name: string;
  roleId: string | null;
  drunkBelievedRoleId: string | null;
  alive: boolean;
  ghostVoteUsed: boolean;
  tokens: string[];
  memo: string;
}

export interface NominationState {
  active: boolean;
  nominatorId: number | null;
  nomineeId: number | null;
  votes: number;
  executedPlayerId: number | null;
  executionTimestamp: number | null;
}

export interface MorningAnnouncement {
  visible: boolean;
  deadPlayerIds: number[];
  timestamp: number;
}

export interface TimerState {
  durationSeconds: number;
  remainingSeconds: number;
  running: boolean;
  lastTickAt: number | null;
}

export interface GameOverState {
  winner: 'good' | 'evil' | null;
  revealRoles: boolean;
  reason: string;
}

export interface RoleRevealState {
  playerId: number | null;
  hidden: boolean; // true = "모두 눈을 감아주세요 / 대기 화면"
  includeEvilInfo: boolean; // 악마/하수인일 때 동료·블러프 안내 포함 여부
}

export interface NightGrimoireEntry {
  id: number;
  name: string;
  roleName: string;
  team: RoleTeam | null;
  alive: boolean;
  tokens: string[];
}

export interface NightCueState {
  visible: boolean;
  title: string;
  headline: string; // 큰 숫자, 예/아니오, 또는 주요 결과 텍스트
  detail: string; // 부가 설명 (예: 선택한 직업 능력, 플레이어 목록 등)
  roleId: string | null; // 특정 직업을 보여줄 때 아이콘/배지 표시용
  playerIds: number[]; // 특정 플레이어들을 강조할 때
  bluffRoleIds: string[]; // 악마에게 블러프 3개 보여줄 때
  grimoireEntries?: NightGrimoireEntry[]; // 스파이에게 그리모어 보여줄 때
}

export type SoundCueType = 'night' | 'day' | 'execution';

export interface SoundEvent {
  type: SoundCueType;
  timestamp: number;
}

export interface GameState {
  playerCount: number;
  players: Player[];
  selectedPoolRoleIds: string[];
  poolDrunkFakeRoleId: string | null;
  demonBluffRoleIds: (string | null)[];
  showAllRolesInCodex: boolean; // false(기본): 선택한 풀 + 악마 블러프만 표시, true: 22개 전체 표시
  displayMode: DisplayMode;
  roleReveal: RoleRevealState;
  nightCue: NightCueState;
  pendingNightDeathIds: number[]; // 밤 사이 사망 예정자 (임프 지목 등)
  spotlightRoleId: string | null;
  dayNumber: number;
  nightNumber: number;
  nightTab: 'first' | 'other';
  nightChecklistDone: Record<string, boolean>;
  nomination: NominationState;
  morningAnnouncement: MorningAnnouncement;
  timer: TimerState;
  gameOver: GameOverState;
  muted: boolean;
  lastSoundEvent: SoundEvent | null;
  updatedAt: number;
}
