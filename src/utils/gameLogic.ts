import { ROLE_BY_ID } from '../data/troubleBrewing';
import { Player, TimerState } from '../types/game';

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
