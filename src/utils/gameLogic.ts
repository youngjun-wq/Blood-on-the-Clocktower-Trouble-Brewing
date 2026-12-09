import { ROLE_BY_ID, TROUBLE_BREWING_ROLES } from '../data/troubleBrewing';
import { GameState, Player, TimerState } from '../types/game';

/**
 * 처형에 필요한 과반수 표 수: 생존자 수의 절반 올림 (Blood on the Clocktower 공식 규칙)
 */
export function getRequiredVotesForExecution(players: Player[]): number {
  const aliveCount = players.filter((p) => p.alive).length;
  return Math.max(1, Math.ceil(aliveCount / 2));
}

export function getEffectiveTimerSeconds(timer: TimerState, nowMs = Date.now()): number {
  if (!timer.running || !timer.lastTickAt) {
    return Math.max(0, timer.remainingSeconds);
  }
  const elapsed = Math.floor((nowMs - timer.lastTickAt) / 1000);
  return Math.max(0, timer.remainingSeconds - elapsed);
}

export function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * 제외된 직업 ID 집합을 피해 주정뱅이에게 줄 미사용 마을주민 직업 1개를 자동 선택
 */
export function pickUnusedTownsfolkRole(excludedRoleIds: Set<string>): string | null {
  const candidates = TROUBLE_BREWING_ROLES.filter(
    (r) => r.team === 'townsfolk' && !excludedRoleIds.has(r.id)
  );
  if (candidates.length === 0) {
    const fallback = TROUBLE_BREWING_ROLES.filter((r) => r.team === 'townsfolk');
    return fallback[Math.floor(Math.random() * fallback.length)]?.id ?? null;
  }
  const shuffled = shuffleArray(candidates);
  return shuffled[0]?.id ?? null;
}

/**
 * 플레이어에게 배치되지 않은 선량한 직업(주정뱅이 제외) 3개를 악마 블러프로 자동 선택
 */
export function pickUnusedDemonBluffs(
  excludedRoleIds: Set<string>,
  count = 3
): (string | null)[] {
  const candidates = TROUBLE_BREWING_ROLES.filter(
    (r) =>
      r.alignment === 'good' &&
      r.id !== 'drunk' &&
      !excludedRoleIds.has(r.id)
  );
  const shuffled = shuffleArray(candidates);
  const result: (string | null)[] = [];
  for (let i = 0; i < count; i++) {
    result.push(shuffled[i]?.id ?? null);
  }
  return result;
}

/**
 * 현재 플레이어 배치 상태 기준 유효한(미배정) 악마 블러프 3개 계산
 * - 기존 지정 블러프 중 플레이어에게 배정되지 않은 것은 유지하고, 부족하거나 충돌하는 슬롯은 미배정 선량 직업으로 자동 보충
 */
export function resolveEffectiveDemonBluffs(state: GameState): string[] {
  const assignedOrFake = new Set<string>();
  state.players.forEach((p) => {
    if (p.roleId) assignedOrFake.add(p.roleId);
    if (p.roleId === 'drunk' && p.drunkBelievedRoleId) {
      assignedOrFake.add(p.drunkBelievedRoleId);
    }
  });

  const validExisting = state.demonBluffRoleIds.filter(
    (id): id is string =>
      Boolean(id) &&
      id !== 'drunk' &&
      !assignedOrFake.has(id!) &&
      ROLE_BY_ID[id!]?.alignment === 'good'
  );

  const uniqueExisting = Array.from(new Set(validExisting)).slice(0, 3);
  if (uniqueExisting.length === 3) return uniqueExisting;

  const excludeAll = new Set<string>([...assignedOrFake, ...uniqueExisting]);
  const extras = pickUnusedDemonBluffs(excludeAll, 3 - uniqueExisting.length).filter(
    (id): id is string => Boolean(id)
  );
  return [...uniqueExisting, ...extras];
}

/**
 * 이번 판에 실제로 연관된 전체 직업 ID 집합 계산
 * - 실제 배정된 직업(전원 미배정 시 선택 풀 포함) + 주정뱅이 본인 & 가짜 직업 + 악마 블러프 3개
 */
export function resolveActiveScriptRoleIds(state: GameState): Set<string> {
  const ids = new Set<string>();
  const allPlayersAssigned =
    state.players.length > 0 && state.players.every((p) => Boolean(p.roleId));

  state.players.forEach((p) => {
    if (p.roleId) ids.add(p.roleId);
    if (p.roleId === 'drunk' && p.drunkBelievedRoleId) {
      ids.add(p.drunkBelievedRoleId);
    }
  });

  if (!allPlayersAssigned) {
    state.selectedPoolRoleIds.forEach((id) => ids.add(id));
  }

  const hasDrunkInGame =
    state.players.some((p) => p.roleId === 'drunk') ||
    (!allPlayersAssigned && state.selectedPoolRoleIds.includes('drunk'));
  if (hasDrunkInGame && state.poolDrunkFakeRoleId) {
    ids.add(state.poolDrunkFakeRoleId);
  }

  resolveEffectiveDemonBluffs(state).forEach((id) => ids.add(id));
  return ids;
}

/**
 * 요리사(Chef) 도우미: 현재 좌석 배치상 사악한 참가자 인접 쌍 수 계산 (은둔자/스파이 참고 안내 포함)
 */
export function calculateChefSummary(players: Player[]): {
  strictPairs: number;
  hasRecluseOrSpy: boolean;
} {
  const n = players.length;
  if (n < 2) return { strictPairs: 0, hasRecluseOrSpy: false };
  const isStrictEvil = (p: Player) => {
    if (!p.roleId) return false;
    const role = ROLE_BY_ID[p.roleId];
    return role?.alignment === 'evil';
  };
  let strictPairs = 0;
  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n;
    if (isStrictEvil(players[i]) && isStrictEvil(players[next])) {
      strictPairs += 1;
    }
  }
  const hasRecluseOrSpy = players.some(
    (p) => p.roleId === 'recluse' || p.roleId === 'spy'
  );
  return { strictPairs, hasRecluseOrSpy };
}

/**
 * 공감능력자(Empath) 도우미: 살아있는 양옆 이웃과 실제 사악한 이웃 수 계산
 */
export function calculateEmpathNeighbors(players: Player[], empathIndex: number): {
  leftNeighbor: Player | null;
  rightNeighbor: Player | null;
  evilCount: number;
} {
  const n = players.length;
  if (n < 2) return { leftNeighbor: null, rightNeighbor: null, evilCount: 0 };

  let leftNeighbor: Player | null = null;
  for (let offset = 1; offset < n; offset++) {
    const candidate = players[(empathIndex - offset + n) % n];
    if (candidate.alive) {
      leftNeighbor = candidate;
      break;
    }
  }

  let rightNeighbor: Player | null = null;
  for (let offset = 1; offset < n; offset++) {
    const candidate = players[(empathIndex + offset) % n];
    if (candidate.alive && candidate.id !== leftNeighbor?.id) {
      rightNeighbor = candidate;
      break;
    }
  }

  const isEvil = (p: Player | null) => {
    if (!p || !p.roleId) return false;
    return ROLE_BY_ID[p.roleId]?.alignment === 'evil';
  };

  const evilCount = (isEvil(leftNeighbor) ? 1 : 0) + (isEvil(rightNeighbor) ? 1 : 0);
  return { leftNeighbor, rightNeighbor, evilCount };
}
