import { getRecommendedDistribution, TROUBLE_BREWING_ROLES } from '../data/troubleBrewing';
import { GameState, Player } from '../types/game';
import { pickUnusedDemonBluffs, pickUnusedTownsfolkRole } from './gameLogic';

export const STORAGE_KEY = 'botc_trouble_brewing_state_v1';
export const BROADCAST_CHANNEL_NAME = 'botc_trouble_brewing_sync_v1';

export function buildDefaultPlayers(count: number, existing: Player[] = []): Player[] {
  const result: Player[] = [];
  for (let i = 1; i <= count; i++) {
    const prev = existing.find((p) => p.id === i);
    if (prev) {
      result.push(prev);
    } else {
      result.push({
        id: i,
        name: `플레이어 ${i}`,
        roleId: null,
        drunkBelievedRoleId: null,
        alive: true,
        ghostVoteUsed: false,
        tokens: [],
        memo: '',
      });
    }
  }
  return result;
}

export function buildDefaultPool(count: number): string[] {
  const dist = getRecommendedDistribution(count);
  const townsfolk = TROUBLE_BREWING_ROLES.filter((r) => r.team === 'townsfolk').slice(0, dist.townsfolk);
  const outsider = TROUBLE_BREWING_ROLES.filter((r) => r.team === 'outsider').slice(0, dist.outsider);
  const minion = TROUBLE_BREWING_ROLES.filter((r) => r.team === 'minion').slice(0, dist.minion);
  const demon = TROUBLE_BREWING_ROLES.filter((r) => r.team === 'demon').slice(0, dist.demon);
  return [...townsfolk, ...outsider, ...minion, ...demon].map((r) => r.id);
}

export function createInitialGameState(playerCount = 7): GameState {
  const defaultPool = buildDefaultPool(playerCount);
  const poolSet = new Set(defaultPool);
  const poolDrunkFakeRoleId = poolSet.has('drunk')
    ? pickUnusedTownsfolkRole(poolSet)
    : null;
  if (poolDrunkFakeRoleId) poolSet.add(poolDrunkFakeRoleId);
  const demonBluffRoleIds = pickUnusedDemonBluffs(poolSet, 3);

  return {
    playerCount,
    players: buildDefaultPlayers(playerCount),
    selectedPoolRoleIds: defaultPool,
    poolDrunkFakeRoleId,
    demonBluffRoleIds,
    showAllRolesInCodex: false,
    displayMode: 'invitation',
    roleReveal: {
      playerId: 1,
      hidden: true,
      includeEvilInfo: true,
    },
    nightCue: {
      visible: false,
      title: '',
      headline: '',
      detail: '',
      roleId: null,
      playerIds: [],
      bluffRoleIds: [],
    },
    pendingNightDeathIds: [],
    spotlightRoleId: null,
    dayNumber: 1,
    nightNumber: 1,
    nightTab: 'first',
    nightChecklistDone: {},
    nomination: {
      active: false,
      nominatorId: null,
      nomineeId: null,
      votes: 0,
      executedPlayerId: null,
      executionTimestamp: null,
    },
    morningAnnouncement: {
      visible: false,
      deadPlayerIds: [],
      timestamp: 0,
    },
    timer: {
      durationSeconds: 300,
      remainingSeconds: 300,
      running: false,
      lastTickAt: null,
    },
    gameOver: {
      winner: null,
      revealRoles: false,
      reason: '',
    },
    muted: false,
    lastSoundEvent: null,
    updatedAt: Date.now(),
  };
}

export function loadStoredGameState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialGameState(7);
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const base = createInitialGameState(parsed.playerCount || 7);
    return {
      ...base,
      ...parsed,
      players: buildDefaultPlayers(parsed.playerCount || 7, parsed.players || []),
      poolDrunkFakeRoleId: parsed.poolDrunkFakeRoleId ?? null,
      roleReveal: { ...base.roleReveal, ...(parsed.roleReveal || {}) },
      nightCue: { ...base.nightCue, ...(parsed.nightCue || {}) },
      pendingNightDeathIds: Array.isArray(parsed.pendingNightDeathIds)
        ? parsed.pendingNightDeathIds
        : [],
      nomination: { ...base.nomination, ...(parsed.nomination || {}) },
      morningAnnouncement: { ...base.morningAnnouncement, ...(parsed.morningAnnouncement || {}) },
      timer: { ...base.timer, ...(parsed.timer || {}) },
      gameOver: { ...base.gameOver, ...(parsed.gameOver || {}) },
    };
  } catch {
    return createInitialGameState(7);
  }
}

export function saveGameState(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}
