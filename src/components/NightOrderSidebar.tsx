import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Crown,
  Eraser,
  Eye,
  Moon,
  RotateCcw,
  Send,
  Skull,
  Sparkles,
  Sun,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import {
  FIRST_NIGHT_ORDER,
  NightOrderStep,
  OTHER_NIGHTS_ORDER,
  ROLE_BY_ID,
  TEAM_META,
  TROUBLE_BREWING_ROLES,
} from '../data/troubleBrewing';
import { GameState, NightCueState, RoleTeam } from '../types/game';
import {
  calculateChefSummary,
  calculateEmpathNeighbors,
  resolveActiveScriptRoleIds,
  resolveEffectiveDemonBluffs,
  resolveNightDeaths,
} from '../utils/gameLogic';
import { RoleIcon } from './RoleIcon';

interface NightOrderSidebarProps {
  state: GameState;
  onChangeNightTab: (tab: 'first' | 'other') => void;
  onToggleStep: (key: string, forceValue?: boolean) => void;
  onResetChecklist: () => void;
  onAssignExclusiveToken: (playerId: number, token: string) => void;
  onPromoteToImp: (playerId: number) => void;
  onTogglePendingNightDeath: (playerId: number) => void;
  onClearPendingNightDeaths: () => void;
  onPublishMorningFromPending: () => void;
  onUpdateNightCue: (patch: Partial<NightCueState>) => void;
  onClearNightCue: () => void;
  onEnsureNightDisplay: () => void;
}

export const NightOrderSidebar: React.FC<NightOrderSidebarProps> = ({
  state,
  onChangeNightTab,
  onToggleStep,
  onResetChecklist,
  onAssignExclusiveToken,
  onPromoteToImp,
  onTogglePendingNightDeath,
  onClearPendingNightDeaths,
  onPublishMorningFromPending,
  onUpdateNightCue,
  onClearNightCue,
  onEnsureNightDisplay,
}) => {
  const allSteps =
    state.nightTab === 'first' ? FIRST_NIGHT_ORDER : OTHER_NIGHTS_ORDER;

  const [onlyActiveRoles, setOnlyActiveRoles] = useState<boolean>(true);
  const [selectedStepKey, setSelectedStepKey] = useState<string>(allSteps[0].key);

  // Local helper states for multi-pick roles (Washerwoman / Librarian / Investigator / FortuneTeller / Ravenkeeper / Undertaker / Custom)
  const [pickedTwoPlayers, setPickedTwoPlayers] = useState<number[]>([]);
  const [pickedRoleId, setPickedRoleId] = useState<string>('');
  const [ftPickedPlayers, setFtPickedPlayers] = useState<number[]>([]);
  const [customText, setCustomText] = useState<string>('');

  const aliveCount = state.players.filter((p) => p.alive).length;
  const chefInfo = calculateChefSummary(state.players);
  const redHerringPlayer = state.players.find((p) =>
    p.tokens.includes('붉은 청어(점쟁이)')
  );
  const executedTodayPlayer = state.players.find((p) =>
    p.tokens.includes('오늘 처형됨')
  );

  const getRoleMatch = (roleId: string | null) => {
    if (!roleId) return null;
    const realHolders = state.players.filter((p) => p.roleId === roleId);
    const drunkImposters = state.players.filter(
      (p) => p.roleId === 'drunk' && p.drunkBelievedRoleId === roleId
    );
    return { realHolders, drunkImposters };
  };

  const effectiveBluffs = useMemo(
    () => resolveEffectiveDemonBluffs(state),
    [state]
  );
  const effectiveBluffSet = useMemo(
    () => new Set(effectiveBluffs),
    [effectiveBluffs]
  );

  const relatedRoleIds = useMemo(
    () => resolveActiveScriptRoleIds(state),
    [state]
  );

  const isStepInGame = (step: NightOrderStep): boolean => {
    if (step.roleId === null) {
      if (step.key === 'fn_minion_info' || step.key === 'fn_demon_info') {
        return state.playerCount >= 7;
      }
      return true;
    }
    return relatedRoleIds.has(step.roleId);
  };

  const nightDeathResolution = useMemo(
    () => resolveNightDeaths(state.players, state.pendingNightDeathIds),
    [state.players, state.pendingNightDeathIds]
  );

  const isStepRelevant = (step: NightOrderStep): boolean => {
    if (step.roleId === null) {
      if (step.key === 'fn_minion_info' || step.key === 'fn_demon_info') {
        return state.playerCount >= 7;
      }
      return true;
    }
    const match = getRoleMatch(step.roleId);
    const hasRealAlive = Boolean(match?.realHolders.some((p) => p.alive));
    const hasDrunkAlive = Boolean(match?.drunkImposters.some((p) => p.alive));
    if (step.roleId === 'ravenkeeper') {
      const diedTonight = match?.realHolders.some((p) =>
        nightDeathResolution.effectiveDeathIds.includes(p.id)
      );
      return Boolean(diedTonight || hasRealAlive);
    }
    if (step.roleId === 'undertaker') {
      return Boolean((hasRealAlive || hasDrunkAlive) && executedTodayPlayer);
    }
    return hasRealAlive || hasDrunkAlive;
  };

  const visibleSteps = useMemo(() => {
    return allSteps.filter(onlyActiveRoles ? isStepRelevant : isStepInGame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    allSteps,
    onlyActiveRoles,
    relatedRoleIds,
    state.players,
    state.playerCount,
    state.pendingNightDeathIds,
    executedTodayPlayer,
  ]);

  // Keep selectedStepKey valid when switching First/Other night or filter
  useEffect(() => {
    if (!visibleSteps.some((s) => s.key === selectedStepKey)) {
      setSelectedStepKey(visibleSteps[0]?.key ?? allSteps[0].key);
    }
  }, [visibleSteps, selectedStepKey, allSteps]);

  // Reset local picker helpers when changing step
  useEffect(() => {
    setPickedTwoPlayers([]);
    setPickedRoleId('');
    setFtPickedPlayers([]);
    setCustomText('');
  }, [selectedStepKey]);

  const activeStepIndex = Math.max(
    0,
    visibleSteps.findIndex((s) => s.key === selectedStepKey)
  );
  const activeStep = visibleSteps[activeStepIndex] || visibleSteps[0];

  const castToNightScreen = (payload: Partial<NightCueState>) => {
    onEnsureNightDisplay();
    onUpdateNightCue({
      visible: true,
      title: payload.title ?? activeStep.title,
      headline: payload.headline ?? '',
      detail: payload.detail ?? '',
      roleId: payload.roleId ?? null,
      playerIds: payload.playerIds ?? [],
      bluffRoleIds: payload.bluffRoleIds ?? [],
      grimoireEntries: payload.grimoireEntries,
    });
  };

  const handleCompleteAndNext = () => {
    onToggleStep(activeStep.key, true);
    onClearNightCue();
    if (activeStepIndex < visibleSteps.length - 1) {
      setSelectedStepKey(visibleSteps[activeStepIndex + 1].key);
    }
  };

  const handlePrevStep = () => {
    onClearNightCue();
    if (activeStepIndex > 0) {
      setSelectedStepKey(visibleSteps[activeStepIndex - 1].key);
    }
  };

  const toggleTwoPlayerPick = (id: number) => {
    setPickedTwoPlayers((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const toggleFtPlayerPick = (id: number) => {
    setFtPickedPlayers((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  // Render tailored 1-click controls for the active step
  const renderStepControls = (step: NightOrderStep) => {
    const match = getRoleMatch(step.roleId);
    const activeHolder =
      match?.realHolders.find((p) => p.alive) ||
      match?.drunkImposters.find((p) => p.alive) ||
      match?.realHolders[0];

    const isHolderDrunk = Boolean(
      activeHolder && activeHolder.roleId === 'drunk'
    );
    const isHolderPoisoned = Boolean(
      activeHolder && activeHolder.tokens.includes('중독됨(독살범)')
    );

    // Common Drunk / Poisoned reminder banner
    const impairmentWarning =
      isHolderDrunk || isHolderPoisoned ? (
        <div className="p-2 rounded bg-[#2a1518] border border-amber-500/60 text-[11px] text-amber-200 flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>
            {isHolderDrunk && '주정뱅이입니다! '}
            {isHolderPoisoned && '중독됨 상태입니다! '}
            원하는 거짓/혼선 정보를 선택해 보여주세요.
          </span>
        </div>
      ) : null;

    // 1. Minion Info
    if (step.key === 'fn_minion_info') {
      const minions = state.players.filter(
        (p) => p.roleId && ROLE_BY_ID[p.roleId]?.team === 'minion'
      );
      const demon = state.players.find(
        (p) => p.roleId && ROLE_BY_ID[p.roleId]?.team === 'demon'
      );
      return (
        <div className="space-y-2">
          <div className="p-2.5 rounded bg-[#120b0d] border border-[#321f24] text-xs space-y-1">
            <div>
              <span className="text-[#a89885]">하수인: </span>
              <span className="font-bold text-amber-300">
                {minions.length > 0
                  ? minions.map((m) => `#${m.id} ${m.name}`).join(', ')
                  : '미배정'}
              </span>
            </div>
            <div>
              <span className="text-[#a89885]">악마: </span>
              <span className="font-bold text-red-400">
                {demon ? `#${demon.id} ${demon.name}` : '미배정'}
              </span>
            </div>
          </div>
          <button
            type="button"
            disabled={!demon}
            onClick={() =>
              castToNightScreen({
                title: '하수인 정보 안내',
                headline: demon
                  ? `악마는 ${demon.id}번 ${demon.name} 입니다`
                  : '악마 미지정',
                detail:
                  minions.length > 1
                    ? `동료 하수인: ${minions
                        .map((m) => `${m.id}번 ${m.name}`)
                        .join(', ')}`
                    : '',
                playerIds: demon ? [demon.id] : [],
              })
            }
            className="w-full py-2 px-3 text-xs font-bold rounded-lg bg-[#8b1e24] hover:bg-[#a3242b] disabled:opacity-40 text-white transition-colors flex items-center justify-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5" />
            앞 화면에 악마 알려주기
          </button>
        </div>
      );
    }

    // 2. Demon Info
    if (step.key === 'fn_demon_info') {
      const minions = state.players.filter(
        (p) => p.roleId && ROLE_BY_ID[p.roleId]?.team === 'minion'
      );
      const bluffIds = resolveEffectiveDemonBluffs(state);
      return (
        <div className="space-y-2">
          <div className="p-2.5 rounded bg-[#120b0d] border border-[#321f24] text-xs space-y-1">
            <div>
              <span className="text-[#a89885]">하수인: </span>
              <span className="font-bold text-amber-300">
                {minions.length > 0
                  ? minions.map((m) => `#${m.id} ${m.name}`).join(', ')
                  : '없음/미배정'}
              </span>
            </div>
            <div>
              <span className="text-[#a89885]">블러프 (미배정 3개): </span>
              <span className="font-bold text-[#f3d4a4]">
                {bluffIds.map((id) => ROLE_BY_ID[id]?.name).join(' · ')}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              castToNightScreen({
                title: '악마 정보 & 블러프 3개',
                headline:
                  minions.length > 0
                    ? `하수인: ${minions
                        .map((m) => `${m.id}번 ${m.name}`)
                        .join(', ')}`
                    : '당신이 악마입니다',
                detail: '아래 3개 직업을 블러프로 활용하세요',
                playerIds: minions.map((m) => m.id),
                bluffRoleIds: bluffIds,
              })
            }
            className="w-full py-2 px-3 text-xs font-bold rounded-lg bg-[#8b1e24] hover:bg-[#a3242b] text-white transition-colors flex items-center justify-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5" />
            앞 화면에 하수인 & 블러프 3개 띄우기
          </button>
        </div>
      );
    }

    // 3. Poisoner / Monk / Butler (Exclusive token picker)
    if (
      step.roleId === 'poisoner' ||
      step.roleId === 'monk' ||
      step.roleId === 'butler'
    ) {
      const tokenName =
        step.roleId === 'poisoner'
          ? '중독됨(독살범)'
          : step.roleId === 'monk'
            ? '보호됨(수도승)'
            : '주인(집사)';
      const currentTarget = state.players.find((p) =>
        p.tokens.includes(tokenName)
      );
      const excludeSelf = step.roleId === 'monk' || step.roleId === 'butler';
      return (
        <div className="space-y-2">
          <div className="text-[11px] text-[#cbbba6]">
            클릭 즉시 <strong className="text-[#f8f1e5]">[{tokenName}]</strong>{' '}
            토큰이 이동합니다:
          </div>
          <div className="flex flex-wrap gap-1">
            {state.players
              .filter((p) => !(excludeSelf && activeHolder?.id === p.id))
              .map((p) => {
                const selected = currentTarget?.id === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onAssignExclusiveToken(p.id, tokenName)}
                    className={`px-2 py-1 text-[11px] rounded border transition-colors ${
                      selected
                        ? 'bg-[#7f1d1d] border-[#d4af7a] text-white font-bold'
                        : 'bg-[#120b0d] border-[#362226] text-[#cbbba6] hover:border-[#8b5e34]'
                    }`}
                  >
                    #{p.id} {p.name}
                    {!p.alive && '(사망)'}
                  </button>
                );
              })}
          </div>
        </div>
      );
    }

    // 4. Spy (Show Grimoire on Night screen)
    if (step.roleId === 'spy') {
      return (
        <div className="space-y-2">
          {impairmentWarning}
          <button
            type="button"
            onClick={() =>
              castToNightScreen({
                title: '스파이 · 그리모어 열람',
                headline: '',
                detail: '',
                grimoireEntries: state.players.map((p) => {
                  const r = p.roleId ? ROLE_BY_ID[p.roleId] : null;
                  return {
                    id: p.id,
                    name: p.name,
                    roleName:
                      p.roleId === 'drunk' && p.drunkBelievedRoleId
                        ? `주정뱅이(${ROLE_BY_ID[p.drunkBelievedRoleId]?.name ?? ''})`
                        : r?.name ?? '미배정',
                    team: r?.team ?? null,
                    alive: p.alive,
                    tokens: p.tokens,
                  };
                }),
              })
            }
            className="w-full py-2 px-3 text-xs font-bold rounded-lg bg-[#8b1e24] hover:bg-[#a3242b] text-white transition-colors flex items-center justify-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5" />
            앞 화면에 전체 그리모어 띄우기 (스파이 전용)
          </button>
        </div>
      );
    }

    // 5. Washerwoman / Librarian / Investigator
    if (
      step.roleId === 'washerwoman' ||
      step.roleId === 'librarian' ||
      step.roleId === 'investigator'
    ) {
      const targetTeam: RoleTeam =
        step.roleId === 'washerwoman'
          ? 'townsfolk'
          : step.roleId === 'librarian'
            ? 'outsider'
            : 'minion';
      const teamLabel = TEAM_META[targetTeam].label;
      const matchingPlayers = state.players.filter(
        (p) => p.roleId && ROLE_BY_ID[p.roleId]?.team === targetTeam
      );
      const teamRoles = TROUBLE_BREWING_ROLES.filter(
        (r) => r.team === targetTeam
      );

      return (
        <div className="space-y-2">
          {impairmentWarning}
          <div className="text-[11px] text-[#cbbba6]">
            현재 {teamLabel} 보유:{' '}
            <strong className="text-[#f8f1e5]">
              {matchingPlayers.length > 0
                ? matchingPlayers
                    .map(
                      (p) =>
                        `#${p.id} ${p.name}(${
                          ROLE_BY_ID[p.roleId!]?.name ?? ''
                        })`
                    )
                    .join(', ')
                : '없음'}
            </strong>
          </div>

          {step.roleId === 'librarian' && (
            <button
              type="button"
              onClick={() =>
                castToNightScreen({
                  title: '사서 정보 안내',
                  headline: '이방인이 없습니다 (0)',
                  detail: '게임에 이방인 캐릭터가 포함되지 않았습니다.',
                })
              }
              className="w-full py-1.5 px-3 text-xs font-bold rounded-lg bg-[#14302c] hover:bg-[#19403a] border border-teal-600/60 text-teal-100"
            >
              "이방인 없음 (0)" 바로 띄우기
            </button>
          )}

          <div className="space-y-1">
            <span className="block text-[11px] text-[#a89885]">
              1) 가리킬 참가자 2명 선택 ({pickedTwoPlayers.length}/2):
            </span>
            <div className="flex flex-wrap gap-1">
              {state.players
                .filter((p) => p.id !== activeHolder?.id)
                .map((p) => {
                  const picked = pickedTwoPlayers.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => toggleTwoPlayerPick(p.id)}
                      className={`px-2 py-0.5 text-[11px] rounded border ${
                        picked
                          ? 'bg-[#7f1d1d] border-[#d4af7a] text-white font-bold'
                          : 'bg-[#120b0d] border-[#362226] text-[#cbbba6]'
                      }`}
                    >
                      #{p.id} {p.name}
                    </button>
                  );
                })}
            </div>
          </div>

          <div className="space-y-1">
            <span className="block text-[11px] text-[#a89885]">
              2) 알려줄 {teamLabel} 직업 선택:
            </span>
            <select
              value={pickedRoleId}
              onChange={(e) => setPickedRoleId(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs rounded bg-[#120b0d] border border-[#3d262b] text-[#f3ece0]"
            >
              <option value="">-- {teamLabel} 직업 선택 --</option>
              {teamRoles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            disabled={pickedTwoPlayers.length < 2 || !pickedRoleId}
            onClick={() => {
              const chosenRole = ROLE_BY_ID[pickedRoleId];
              castToNightScreen({
                title: `${step.title} 정보 안내`,
                headline: `두 사람 중 1명은 [${chosenRole?.name ?? ''}] 입니다`,
                playerIds: pickedTwoPlayers,
                roleId: pickedRoleId,
              });
            }}
            className="w-full py-2 px-3 text-xs font-bold rounded-lg bg-[#8b1e24] hover:bg-[#a3242b] disabled:opacity-40 text-white transition-colors flex items-center justify-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5" />
            앞 화면에 {step.title} 정보 띄우기
          </button>
        </div>
      );
    }

    // 6. Chef
    if (step.roleId === 'chef') {
      return (
        <div className="space-y-2">
          {impairmentWarning}
          <div className="p-2 rounded bg-[#120b0d] border border-[#5c4028]/60 text-[11px] text-[#e7cba3]">
            자동 계산: 사악한 인접 쌍{' '}
            <strong className="text-white">{chefInfo.strictPairs}쌍</strong>
            {chefInfo.hasRecluseOrSpy && ' (은둔자/스파이 판정 참고)'}
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {['0', '1', '2', '3'].map((val) => {
              const isRec = Number(val) === chefInfo.strictPairs;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() =>
                    castToNightScreen({
                      title: '요리사 결과 (서로 인접한 사악한 쌍)',
                      headline: val,
                      detail: '서로 옆자리에 앉은 사악한 참가자 쌍의 수',
                    })
                  }
                  className={`py-2 text-base font-mono-num font-extrabold rounded-lg border transition-colors ${
                    isRec
                      ? 'bg-[#7f1d1d] border-[#d4af7a] text-white'
                      : 'bg-[#120b0d] hover:bg-[#2a171c] border-[#4a2e35] text-[#f3ece0]'
                  }`}
                >
                  {val}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    // 7. Empath
    if (step.roleId === 'empath') {
      let calcCount: number | null = null;
      let neighborSummary = '';
      if (activeHolder) {
        const idx = state.players.findIndex((p) => p.id === activeHolder.id);
        const res = calculateEmpathNeighbors(state.players, idx);
        calcCount = res.evilCount;
        neighborSummary = `살아있는 이웃: #${res.leftNeighbor?.id ?? '?'} ${
          res.leftNeighbor?.name ?? ''
        } · #${res.rightNeighbor?.id ?? '?'} ${res.rightNeighbor?.name ?? ''}`;
      }
      return (
        <div className="space-y-2">
          {impairmentWarning}
          {neighborSummary && (
            <div className="p-2 rounded bg-[#120b0d] border border-[#5c4028]/60 text-[11px] text-[#e7cba3]">
              {neighborSummary} → <strong className="text-white">{calcCount}명</strong>
            </div>
          )}
          <div className="grid grid-cols-3 gap-1.5">
            {['0', '1', '2'].map((val) => {
              const isRec = calcCount !== null && Number(val) === calcCount;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() =>
                    castToNightScreen({
                      title: '공감능력자 결과',
                      headline: val,
                      detail: '살아있는 양옆 이웃 중 사악한 참가자 수',
                    })
                  }
                  className={`py-2 text-base font-mono-num font-extrabold rounded-lg border transition-colors ${
                    isRec
                      ? 'bg-[#7f1d1d] border-[#d4af7a] text-white'
                      : 'bg-[#120b0d] hover:bg-[#2a171c] border-[#4a2e35] text-[#f3ece0]'
                  }`}
                >
                  {val}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    // 8. Fortune Teller
    if (step.roleId === 'fortuneteller') {
      const pickedCheck = ftPickedPlayers.map((id) =>
        state.players.find((p) => p.id === id)
      );
      const detected = pickedCheck.some(
        (p) =>
          p &&
          (p.roleId === 'imp' || p.tokens.includes('붉은 청어(점쟁이)'))
      );

      return (
        <div className="space-y-2">
          {impairmentWarning}
          <div className="text-[11px] text-[#e7cba3]">
            붉은 청어:{' '}
            <strong className="text-white">
              {redHerringPlayer
                ? `#${redHerringPlayer.id} ${redHerringPlayer.name}`
                : '미지정 (그리모어에서 지정 권장)'}
            </strong>
          </div>

          <div className="space-y-1">
            <span className="block text-[11px] text-[#a89885]">
              점쟁이가 지목한 2명 클릭 시 자동 판정 ({ftPickedPlayers.length}/2):
            </span>
            <div className="flex flex-wrap gap-1">
              {state.players.map((p) => {
                const picked = ftPickedPlayers.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => toggleFtPlayerPick(p.id)}
                    className={`px-2 py-0.5 text-[11px] rounded border ${
                      picked
                        ? 'bg-[#7f1d1d] border-[#d4af7a] text-white font-bold'
                        : 'bg-[#120b0d] border-[#362226] text-[#cbbba6]'
                    }`}
                  >
                    #{p.id} {p.name}
                  </button>
                );
              })}
            </div>
            {ftPickedPlayers.length === 2 && (
              <div className="text-[11px] font-bold text-[#fef08a]">
                자동 판정: {detected ? '악마 또는 붉은 청어 포함 → 예!' : '미포함 → 아니오!'}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() =>
                castToNightScreen({
                  title: '점쟁이 점괘 결과',
                  headline: '예 (악마 있음)',
                  playerIds: ftPickedPlayers,
                })
              }
              className="py-2 px-2 text-xs font-bold rounded-lg bg-[#7f1d1d] hover:bg-[#991b1b] border border-red-400/60 text-white"
            >
              예 (악마 있음) 띄우기
            </button>
            <button
              type="button"
              onClick={() =>
                castToNightScreen({
                  title: '점쟁이 점괘 결과',
                  headline: '아니오 (악마 없음)',
                  playerIds: ftPickedPlayers,
                })
              }
              className="py-2 px-2 text-xs font-bold rounded-lg bg-[#142a38] hover:bg-[#1c3b4f] border border-sky-500/60 text-sky-100"
            >
              아니오 (없음) 띄우기
            </button>
          </div>
        </div>
      );
    }

    // 9. Scarlet Woman
    if (step.roleId === 'scarletwoman') {
      return (
        <div className="space-y-2">
          <div className="p-2 rounded bg-[#120b0d] border border-[#321f24] text-[11px] text-[#e7cba3]">
            현재 생존자 {aliveCount}명 (
            {aliveCount >= 5 ? '5명 이상 조건 충족' : '5명 미만으로 승계 불가'})
          </div>
          {activeHolder && (
            <button
              type="button"
              onClick={() => {
                onPromoteToImp(activeHolder.id);
                castToNightScreen({
                  title: '부정한 여자 능력 발동',
                  headline: '당신이 새로운 악마(임프)입니다',
                  roleId: 'imp',
                });
              }}
              className="w-full py-2 px-3 text-xs font-bold rounded-lg bg-[#8b1e24] hover:bg-[#a3242b] text-white flex items-center justify-center gap-1.5"
            >
              <Crown className="w-3.5 h-3.5" />
              #{activeHolder.id} {activeHolder.name} 새 임프로 승계 + 화면 안내
            </button>
          )}
        </div>
      );
    }

    // 10. Imp
    if (step.roleId === 'imp') {
      const livingMinions = state.players.filter(
        (p) =>
          p.alive && p.roleId && ROLE_BY_ID[p.roleId]?.team === 'minion'
      );
      return (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-red-300 flex items-center gap-1">
              <Skull className="w-3.5 h-3.5" />
              임프가 지목한 사망 예정자 선택:
            </span>
            {state.pendingNightDeathIds.length > 0 && (
              <button
                type="button"
                onClick={onClearPendingNightDeaths}
                className="text-[11px] text-[#a89885] hover:text-white underline"
              >
                선택 해제
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1">
            {state.players
              .filter((p) => p.alive)
              .map((p) => {
                const marked = state.pendingNightDeathIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onTogglePendingNightDeath(p.id)}
                    className={`px-2 py-1 text-[11px] rounded border transition-colors ${
                      marked
                        ? 'bg-[#991b1b] border-[#fca5a5] text-white font-bold'
                        : 'bg-[#120b0d] border-[#362226] text-[#cbbba6] hover:border-red-700'
                    }`}
                  >
                    #{p.id} {p.name}
                  </button>
                );
              })}
          </div>

          {state.pendingNightDeathIds.map((pid) => {
            const target = state.players.find((p) => p.id === pid);
            if (!target) return null;
            const blocked = nightDeathResolution.blockedTargets.find(
              (b) => b.playerId === pid
            );
            const warnings: string[] = [];
            if (
              target.tokens.includes('보호됨(수도승)') &&
              !nightDeathResolution.monkProtectionEffective
            ) {
              warnings.push('수도승이 중독/사망/주정뱅이 상태 → 보호 무효, 사망 처리됨');
            }
            if (
              target.roleId === 'soldier' &&
              target.tokens.includes('중독됨(독살범)')
            ) {
              warnings.push('군인이지만 중독 상태 → 면역 무효, 사망 처리됨');
            }
            if (target.roleId === 'mayor' && !blocked) {
              warnings.push('시장: 다른 참가자 대신 희생 가능');
            }
            if (target.roleId === 'ravenkeeper' && !blocked) {
              warnings.push('레이븐키퍼: 다음 순서에서 1명 직업 확인');
            }
            if (target.roleId === 'imp' && !blocked) {
              warnings.push('임프 자살! 아래에서 하수인을 새 임프로 승계하세요');
            }
            return (
              <div key={pid} className="space-y-1">
                {blocked && (
                  <div className="p-2 rounded bg-[#102924] border border-emerald-500/60 text-[11px] text-emerald-200 flex items-start gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-400" />
                    <span>
                      #{target.id} {target.name}: {blocked.reason}
                    </span>
                  </div>
                )}
                {warnings.length > 0 && (
                  <div className="p-2 rounded bg-[#2a190d] border border-amber-600/60 text-[11px] text-amber-200 flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-400" />
                    <span>
                      #{target.id} {target.name}: {warnings.join(' / ')}
                    </span>
                  </div>
                )}
              </div>
            );
          })}

          {nightDeathResolution.effectiveDeathIds.some(
            (pid) => state.players.find((p) => p.id === pid)?.roleId === 'imp'
          ) &&
            livingMinions.length > 0 && (
              <div className="p-2 rounded bg-[#1c0f14] border border-red-700/60 space-y-1.5">
                <span className="block text-[11px] font-bold text-red-200">
                  자살 승계할 하수인 선택:
                </span>
                <div className="flex flex-wrap gap-1">
                  {livingMinions.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        onPromoteToImp(m.id);
                        castToNightScreen({
                          title: '임프 승계 안내',
                          headline: '당신이 새로운 임프가 되었습니다',
                          roleId: 'imp',
                        });
                      }}
                      className="px-2.5 py-1 text-[11px] font-bold rounded bg-[#7f1d1d] hover:bg-[#991b1b] text-white"
                    >
                      #{m.id} {m.name} 승계
                    </button>
                  ))}
                </div>
              </div>
            )}
        </div>
      );
    }

    // 11. Ravenkeeper
    if (step.roleId === 'ravenkeeper') {
      return (
        <div className="space-y-2">
          {impairmentWarning}
          <span className="block text-[11px] text-[#a89885]">
            레이븐키퍼가 지목한 참가자를 클릭하면 해당 직업이 앞 화면에 표시됩니다:
          </span>
          <div className="flex flex-wrap gap-1">
            {state.players.map((p) => {
              const r = p.roleId ? ROLE_BY_ID[p.roleId] : null;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={!r}
                  onClick={() => {
                    if (!r) return;
                    castToNightScreen({
                      title: `레이븐키퍼 조사 (#${p.id} ${p.name})`,
                      headline: r.name,
                      roleId: r.id,
                      playerIds: [p.id],
                    });
                  }}
                  className="px-2 py-1 text-[11px] rounded bg-[#120b0d] hover:bg-[#7f1d1d] border border-[#362226] text-[#f3ece0] disabled:opacity-40"
                >
                  #{p.id} {p.name} ({r ? r.name : '미배정'})
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    // 12. Undertaker
    if (step.roleId === 'undertaker') {
      const exRole = executedTodayPlayer?.roleId
        ? ROLE_BY_ID[executedTodayPlayer.roleId]
        : null;
      return (
        <div className="space-y-2">
          {impairmentWarning}
          {executedTodayPlayer ? (
            <div className="space-y-2">
              <div className="p-2 rounded bg-[#120b0d] border border-[#321f24] text-xs text-[#e7cba3]">
                오늘 처형된 참가자:{' '}
                <strong className="text-white">
                  #{executedTodayPlayer.id} {executedTodayPlayer.name} (
                  {exRole?.name ?? '미배정'})
                </strong>
              </div>
              {exRole && (
                <button
                  type="button"
                  onClick={() =>
                    castToNightScreen({
                      title: `장의사 결과 (#${executedTodayPlayer.id} ${executedTodayPlayer.name})`,
                      headline: exRole.name,
                      roleId: exRole.id,
                      playerIds: [executedTodayPlayer.id],
                    })
                  }
                  className="w-full py-2 px-3 text-xs font-bold rounded-lg bg-[#8b1e24] hover:bg-[#a3242b] text-white flex items-center justify-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  오늘 처형된 직업 ({exRole.name}) 앞 화면 띄우기
                </button>
              )}
            </div>
          ) : (
            <div className="text-xs text-[#a89885]">
              오늘 낮에 처형된 참가자가 없습니다. (건너뛰기 가능)
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <aside className="flex flex-col bg-[#1a1013] border border-[#3d262b] rounded-xl overflow-hidden h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[#3d262b] bg-[#211317] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Moon className="w-4 h-4 text-[#d4af7a]" />
          <h2 className="font-serif-display text-base font-bold text-[#f3ece0] whitespace-nowrap">
            밤 순서별 진행 가이드
          </h2>
        </div>
        <button
          type="button"
          onClick={onResetChecklist}
          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-[#cbbba6] hover:text-[#f3ece0] bg-[#2b1a1f] hover:bg-[#382127] border border-[#4a2e35] rounded-md transition-colors whitespace-nowrap"
        >
          <RotateCcw className="w-3 h-3" />
          초기화
        </button>
      </div>

      {/* Night Tab + Active Filter */}
      <div className="p-2.5 border-b border-[#3d262b] bg-[#160d10] space-y-2">
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#0e080a] rounded-lg border border-[#2f1d22]">
          <button
            type="button"
            onClick={() => onChangeNightTab('first')}
            className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              state.nightTab === 'first'
                ? 'bg-[#7f1d1d] text-[#fdf8f0]'
                : 'text-[#a89885] hover:text-[#f3ece0]'
            }`}
          >
            첫날 밤
          </button>
          <button
            type="button"
            onClick={() => onChangeNightTab('other')}
            className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              state.nightTab === 'other'
                ? 'bg-[#7f1d1d] text-[#fdf8f0]'
                : 'text-[#a89885] hover:text-[#f3ece0]'
            }`}
          >
            둘째 날 이후
          </button>
        </div>

        <label className="flex items-center justify-between px-1 text-[11px] text-[#cbbba6] cursor-pointer">
          <span>이번 판에 살아있는 역할만 순서대로 보기</span>
          <input
            type="checkbox"
            checked={onlyActiveRoles}
            onChange={(e) => setOnlyActiveRoles(e.target.checked)}
            className="rounded border-[#4a2e35]"
          />
        </label>
        {!onlyActiveRoles && (
          <p className="px-1 text-[10px] text-[#9b8a78]">
            체크 해제됨: 실제 배정·주정뱅이 가짜·블러프 등 이번 판 연관 역할만 표시
          </p>
        )}
      </div>

      {/* Guided Active Step Wizard Card */}
      {activeStep ? (
        <div className="p-3 border-b border-[#3d262b] bg-[#221318] space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[11px] font-mono-num text-[#d4af7a] font-bold">
                단계 {activeStepIndex + 1} / {visibleSteps.length}
                {state.nightCue.visible && (
                  <span className="ml-2 text-emerald-300">· 앞 화면 송출 중</span>
                )}
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                {activeStep.roleId && ROLE_BY_ID[activeStep.roleId] && (
                  <RoleIcon
                    iconKey={ROLE_BY_ID[activeStep.roleId].iconKey}
                    className={`w-4 h-4 shrink-0 ${
                      TEAM_META[ROLE_BY_ID[activeStep.roleId].team].textColorClass
                    }`}
                  />
                )}
                <h3 className="font-serif-display text-base font-extrabold text-[#f8f1e5] truncate">
                  {activeStep.title}
                </h3>
              </div>
            </div>

            {/* Active role holder tag */}
            {(() => {
              const m = getRoleMatch(activeStep.roleId);
              if (!m) return null;
              if (m.realHolders.length > 0) {
                return (
                  <span className="text-xs font-bold text-[#f3d4a4] whitespace-nowrap shrink-0">
                    {m.realHolders
                      .map((p) => `#${p.id} ${p.name}${!p.alive ? '(사망)' : ''}`)
                      .join(', ')}
                  </span>
                );
              }
              if (m.drunkImposters.length > 0) {
                return (
                  <span className="text-xs font-bold text-teal-300 whitespace-nowrap shrink-0">
                    {m.drunkImposters
                      .map(
                        (p) =>
                          `#${p.id} ${p.name}(주정뱅이${!p.alive ? '·사망' : ''})`
                      )
                      .join(', ')}
                  </span>
                );
              }
              if (activeStep.roleId && effectiveBluffSet.has(activeStep.roleId)) {
                return (
                  <span className="text-xs font-bold text-amber-300/90 whitespace-nowrap shrink-0">
                    악마 블러프
                  </span>
                );
              }
              if (
                activeStep.roleId &&
                activeStep.roleId === state.poolDrunkFakeRoleId
              ) {
                return (
                  <span className="text-xs font-bold text-teal-300/90 whitespace-nowrap shrink-0">
                    주정뱅이 가짜
                  </span>
                );
              }
              return null;
            })()}
          </div>

          <p className="text-xs leading-relaxed text-[#d9cbb8]">
            {activeStep.instruction}
          </p>

          {/* Role-specific 1-click action panel */}
          {renderStepControls(activeStep)}

          {/* Quick custom text fallback */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!customText.trim()) return;
              castToNightScreen({
                title: activeStep.title,
                headline: customText.trim(),
              });
            }}
            className="flex items-center gap-1.5 pt-1"
          >
            <input
              type="text"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="직접 문구 입력 후 Enter (선택)"
              className="flex-1 min-w-0 px-2.5 py-1.5 text-[11px] rounded bg-[#120b0d] border border-[#362226] text-[#f3ece0] focus:outline-none focus:border-[#d4af7a]"
            />
            <button
              type="submit"
              className="p-1.5 rounded bg-[#2e1a20] hover:bg-[#44262f] border border-[#5b3b42] text-[#f3ece0]"
              aria-label="문구 전송"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Wizard Navigation Controls */}
          <div className="flex items-center gap-1.5 pt-1">
            <button
              type="button"
              disabled={activeStepIndex === 0}
              onClick={handlePrevStep}
              className="px-2.5 py-2 text-xs font-semibold rounded-lg bg-[#140c0e] hover:bg-[#241519] disabled:opacity-35 border border-[#3d262b] text-[#cbbba6] flex items-center gap-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              이전
            </button>

            {state.nightCue.visible && (
              <button
                type="button"
                onClick={onClearNightCue}
                className="px-2.5 py-2 text-xs font-semibold rounded-lg bg-[#2b1518] hover:bg-[#3d1d22] border border-red-700/60 text-red-200 flex items-center gap-1"
              >
                <Eraser className="w-3.5 h-3.5" />
                화면 지우기
              </button>
            )}

            <button
              type="button"
              onClick={handleCompleteAndNext}
              className="flex-1 py-2 px-3 text-xs font-bold rounded-lg bg-[#165b3e] hover:bg-[#1b704c] text-white flex items-center justify-center gap-1 transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              {activeStepIndex < visibleSteps.length - 1
                ? '완료 & 화면 지우고 다음'
                : '완료 & 화면 지우기'}
              {activeStepIndex < visibleSteps.length - 1 && (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      ) : (
        <div className="p-4 border-b border-[#3d262b] bg-[#221318] text-center space-y-1">
          <p className="text-xs font-bold text-[#f3ece0]">
            이번 밤에 진행할 연관 역할이 없습니다.
          </p>
          <p className="text-[11px] text-[#9b8a78]">
            아래 버튼으로 바로 아침으로 전환할 수 있습니다.
          </p>
        </div>
      )}

      {/* Compact Scrollable Step Jump List */}
      <div className="flex-1 overflow-y-auto grimoire-scroll p-2.5 space-y-1">
        {visibleSteps.map((step, idx) => {
          const checked = Boolean(state.nightChecklistDone[step.key]);
          const isCurrent = step.key === activeStep?.key;
          const match = getRoleMatch(step.roleId);
          const holdersLabel =
            match && match.realHolders.length > 0
              ? match.realHolders
                  .map((p) => `#${p.id}${!p.alive ? '(사망)' : ''}`)
                  .join(',')
              : match && match.drunkImposters.length > 0
                ? match.drunkImposters
                    .map((p) => `#${p.id}*${!p.alive ? '(사망)' : ''}`)
                    .join(',')
                : step.roleId && effectiveBluffSet.has(step.roleId)
                  ? '블러프'
                  : step.roleId && step.roleId === state.poolDrunkFakeRoleId
                    ? '가짜'
                    : null;

          return (
            <div
              key={step.key}
              className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs transition-colors ${
                isCurrent
                  ? 'bg-[#2c171d] border-[#d4af7a] text-[#fdf8f0] font-bold'
                  : checked
                    ? 'bg-[#120b0d] border-[#26171b] text-[#7c6b60] line-through'
                    : 'bg-[#150d10] border-[#2b1a1f] text-[#cbbba6] hover:border-[#5b3b42]'
              }`}
            >
              <button
                type="button"
                onClick={() => onToggleStep(step.key)}
                className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                  checked
                    ? 'bg-[#7f1d1d] border-[#b91c1c] text-white'
                    : 'border-[#5b3b42] bg-[#120b0d]'
                }`}
                aria-label={`${step.title} 완료 토글`}
              >
                {checked && <Check className="w-3 h-3" />}
              </button>

              <button
                type="button"
                onClick={() => setSelectedStepKey(step.key)}
                className="flex-1 flex items-center justify-between gap-2 text-left min-w-0"
              >
                <span className="truncate">
                  <span className="font-mono-num mr-1.5 text-[11px] opacity-70">
                    {idx + 1}.
                  </span>
                  {step.title}
                </span>
                {holdersLabel && (
                  <span className="text-[11px] font-mono-num text-[#d4af7a] shrink-0">
                    {holdersLabel}
                  </span>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Footer 1-Click Morning Transition */}
      <div className="p-3 border-t border-[#3d262b] bg-[#211317] space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-[#cbbba6]">
          <span>오늘 밤 실제 사망:</span>
          <span className="font-bold text-[#f8f1e5]">
            {nightDeathResolution.effectiveDeathIds.length === 0
              ? nightDeathResolution.blockedTargets.length > 0
                ? '없음 (보호/면역으로 생존)'
                : '없음 (평화로운 밤)'
              : nightDeathResolution.effectiveDeathIds
                  .map((id) => {
                    const p = state.players.find((pl) => pl.id === id);
                    return `#${id} ${p?.name ?? ''}`;
                  })
                  .join(', ')}
          </span>
        </div>
        <button
          type="button"
          onClick={onPublishMorningFromPending}
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-bold rounded-lg bg-[#b45309] hover:bg-[#d97706] text-white transition-colors shadow-sm"
        >
          <Sun className="w-4 h-4" />
          아침 전환 + 사망자 자동 확정 & 발표
        </button>
      </div>
    </aside>
  );
};
