import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Moon,
  RotateCcw,
  Skull,
  Sparkles,
  Sun,
} from 'lucide-react';
import React, { useState } from 'react';
import {
  FIRST_NIGHT_ORDER,
  OTHER_NIGHTS_ORDER,
  ROLE_BY_ID,
  TEAM_META,
} from '../data/troubleBrewing';
import { GameState, NightCueState } from '../types/game';
import { calculateChefSummary, calculateEmpathNeighbors } from '../utils/gameLogic';
import { NightCuePanel } from './NightCuePanel';
import { RoleIcon } from './RoleIcon';

interface NightOrderSidebarProps {
  state: GameState;
  onChangeNightTab: (tab: 'first' | 'other') => void;
  onToggleStep: (key: string) => void;
  onResetChecklist: () => void;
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
  onTogglePendingNightDeath,
  onClearPendingNightDeaths,
  onPublishMorningFromPending,
  onUpdateNightCue,
  onClearNightCue,
  onEnsureNightDisplay,
}) => {
  const [showCueCaster, setShowCueCaster] = useState<boolean>(true);
  const steps = state.nightTab === 'first' ? FIRST_NIGHT_ORDER : OTHER_NIGHTS_ORDER;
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

  return (
    <aside className="flex flex-col bg-[#1a1013] border border-[#3d262b] rounded-xl overflow-hidden h-full">
      <div className="px-4 py-3 border-b border-[#3d262b] bg-[#211317] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Moon className="w-4 h-4 text-[#d4af7a]" />
          <h2 className="font-serif-display text-base font-bold text-[#f3ece0] whitespace-nowrap">
            밤 진행 & 행동 순서
          </h2>
        </div>
        <button
          type="button"
          onClick={onResetChecklist}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#cbbba6] hover:text-[#f3ece0] bg-[#2b1a1f] hover:bg-[#382127] border border-[#4a2e35] rounded-md transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3 h-3" />
          체크 초기화
        </button>
      </div>

      {/* Collapsible Night Screen Answer Caster */}
      <div className="border-b border-[#3d262b] bg-[#160d10]">
        <button
          type="button"
          onClick={() => setShowCueCaster((v) => !v)}
          className="w-full px-3.5 py-2 flex items-center justify-between text-xs font-bold text-[#e7cba3] hover:bg-[#1f1216] transition-colors"
        >
          <span>
            밤 화면 질문/답변 띄우기{' '}
            {state.nightCue.visible ? '(현재 송출 중)' : ''}
          </span>
          {showCueCaster ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>
        {showCueCaster && (
          <div className="px-3 pb-3">
            <NightCuePanel
              state={state}
              onUpdateNightCue={onUpdateNightCue}
              onClearNightCue={onClearNightCue}
              onEnsureNightDisplay={onEnsureNightDisplay}
            />
          </div>
        )}
      </div>

      {/* Night Tab Switcher */}
      <div className="p-2.5 border-b border-[#3d262b] bg-[#160d10]">
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#0e080a] rounded-lg border border-[#2f1d22]">
          <button
            type="button"
            onClick={() => onChangeNightTab('first')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              state.nightTab === 'first'
                ? 'bg-[#7f1d1d] text-[#fdf8f0] shadow-sm'
                : 'text-[#a89885] hover:text-[#f3ece0]'
            }`}
          >
            첫날 밤 (11단계)
          </button>
          <button
            type="button"
            onClick={() => onChangeNightTab('other')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              state.nightTab === 'other'
                ? 'bg-[#7f1d1d] text-[#fdf8f0] shadow-sm'
                : 'text-[#a89885] hover:text-[#f3ece0]'
            }`}
          >
            둘째 날 이후 (10단계)
          </button>
        </div>
      </div>

      {/* Steps List */}
      <div className="flex-1 overflow-y-auto grimoire-scroll p-3 space-y-2">
        {steps.map((step) => {
          const checked = Boolean(state.nightChecklistDone[step.key]);
          const role = step.roleId ? ROLE_BY_ID[step.roleId] : null;
          const match = getRoleMatch(step.roleId);
          const hasRealAlive = Boolean(match?.realHolders.some((p) => p.alive));
          const hasRealDead = Boolean(
            match && match.realHolders.length > 0 && !hasRealAlive
          );
          const hasDrunkBelieving = Boolean(
            match?.drunkImposters.some((p) => p.alive)
          );
          const isInfoStep = step.roleId === null;
          const isInfoActive =
            step.key === 'fn_minion_info' || step.key === 'fn_demon_info'
              ? state.playerCount >= 7
              : true;

          const isHighlighted =
            (isInfoStep && isInfoActive) ||
            hasRealAlive ||
            hasDrunkBelieving ||
            (step.roleId === 'ravenkeeper' && hasRealDead);

          let helperNote: string | null = null;
          if (step.roleId === 'chef' && (hasRealAlive || hasDrunkBelieving)) {
            helperNote = `현재 사악한 인접 쌍: ${chefInfo.strictPairs}쌍${
              chefInfo.hasRecluseOrSpy ? ' (은둔자/스파이 판정 주의)' : ''
            }`;
          } else if (
            step.roleId === 'empath' &&
            (hasRealAlive || hasDrunkBelieving)
          ) {
            const empathPlayer =
              match?.realHolders.find((p) => p.alive) ||
              match?.drunkImposters.find((p) => p.alive);
            if (empathPlayer) {
              const idx = state.players.findIndex((p) => p.id === empathPlayer.id);
              const { leftNeighbor, rightNeighbor, evilCount } =
                calculateEmpathNeighbors(state.players, idx);
              helperNote = `살아있는 이웃: #${leftNeighbor?.id ?? '?'} (${
                leftNeighbor?.name ?? '-'
              }) · #${rightNeighbor?.id ?? '?'} (${
                rightNeighbor?.name ?? '-'
              }) → 사악한 이웃 ${evilCount}명`;
            }
          } else if (
            step.roleId === 'fortuneteller' &&
            (hasRealAlive || hasDrunkBelieving)
          ) {
            helperNote = redHerringPlayer
              ? `붉은 청어: #${redHerringPlayer.id} ${redHerringPlayer.name}`
              : '붉은 청어 토큰을 선량한 플레이어에게 지정해 두세요.';
          } else if (step.roleId === 'scarletwoman' && hasRealAlive) {
            helperNote = `현재 생존자 ${aliveCount}명 (${
              aliveCount >= 5 ? '5명 이상 조건 충족' : '5명 미만으로 조건 미달'
            })`;
          } else if (step.roleId === 'undertaker' && hasRealAlive) {
            if (executedTodayPlayer) {
              const exRole = executedTodayPlayer.roleId
                ? ROLE_BY_ID[executedTodayPlayer.roleId]
                : null;
              helperNote = `오늘 처형됨: #${executedTodayPlayer.id} ${
                executedTodayPlayer.name
              } (${exRole ? exRole.name : '직업 미지정'})`;
            } else {
              helperNote = '오늘 처형됨 토큰이 붙은 플레이어가 없습니다.';
            }
          }

          return (
            <div
              key={step.key}
              className={`rounded-lg border transition-colors ${
                checked
                  ? 'bg-[#120b0d] border-[#2c1c20] opacity-60'
                  : isHighlighted
                    ? 'bg-[#26161b] border-[#8b5e34]/60'
                    : 'bg-[#150d10] border-[#2b1a1f] opacity-70'
              }`}
            >
              <button
                type="button"
                onClick={() => onToggleStep(step.key)}
                className="w-full text-left p-3"
              >
                <div className="flex items-start gap-2.5">
                  <div
                    className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center border shrink-0 transition-colors ${
                      checked
                        ? 'bg-[#7f1d1d] border-[#b91c1c] text-white'
                        : isHighlighted
                          ? 'border-[#d4af7a]/70 bg-[#1a1013]'
                          : 'border-[#4a3237] bg-[#120b0d]'
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5" />}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="font-mono-num text-xs text-[#a89885]">
                          {String(step.order).padStart(2, '0')}
                        </span>
                        {role && (
                          <RoleIcon
                            iconKey={role.iconKey}
                            className={`w-3.5 h-3.5 shrink-0 ${
                              TEAM_META[role.team].textColorClass
                            }`}
                          />
                        )}
                        <span
                          className={`text-sm font-bold truncate ${
                            checked
                              ? 'line-through text-[#8c7a6b]'
                              : isHighlighted
                                ? 'text-[#f8f1e5]'
                                : 'text-[#a89885]'
                          }`}
                        >
                          {step.title}
                        </span>
                      </div>

                      {match && match.realHolders.length > 0 && (
                        <span className="text-xs font-medium text-[#d4af7a] whitespace-nowrap shrink-0">
                          {match.realHolders
                            .map(
                              (p) =>
                                `#${p.id}${p.alive ? '' : '(사망)'}${
                                  p.tokens.includes('중독됨(독살범)') ? '·중독' : ''
                                }`
                            )
                            .join(', ')}
                        </span>
                      )}
                      {match &&
                        match.realHolders.length === 0 &&
                        match.drunkImposters.length > 0 && (
                          <span className="text-xs font-medium text-teal-300 whitespace-nowrap shrink-0">
                            {match.drunkImposters
                              .map((p) => `#${p.id}(주정뱅이)`)
                              .join(', ')}
                          </span>
                        )}
                    </div>

                    <p className="mt-1 text-xs leading-relaxed text-[#cbbba6]">
                      {step.instruction}
                    </p>

                    {step.conditionNote && (
                      <p className="mt-1 text-[11px] text-[#a89885]">
                        조건: {step.conditionNote}
                      </p>
                    )}

                    {helperNote && (
                      <div className="mt-2 px-2.5 py-1.5 rounded bg-[#140c0f] border border-[#5c4028]/60 text-[11px] text-[#e7cba3] flex items-start gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#d4af7a]" />
                        <span>{helperNote}</span>
                      </div>
                    )}
                  </div>
                </div>
              </button>

              {/* Built-in Imp Night Kill Selector right inside Imp step */}
              {step.roleId === 'imp' && (
                <div className="px-3 pb-3 pt-1 border-t border-[#3b2228]/70 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-red-300 flex items-center gap-1">
                      <Skull className="w-3.5 h-3.5" />
                      오늘 밤 임프 지목 (사망 예정)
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

                  {/* Smart Warnings for Soldier / Monk / Mayor / Ravenkeeper */}
                  {state.pendingNightDeathIds.map((pid) => {
                    const target = state.players.find((p) => p.id === pid);
                    if (!target) return null;
                    const warnings: string[] = [];
                    if (target.roleId === 'soldier') {
                      warnings.push('군인: 악마 공격에 면역입니다 (중독 아니면 생존)');
                    }
                    if (target.tokens.includes('보호됨(수도승)')) {
                      warnings.push('수도승 보호됨: 오늘 밤 악마로부터 안전합니다');
                    }
                    if (target.roleId === 'mayor') {
                      warnings.push('시장: 다른 참가자가 대신 희생될 수 있습니다');
                    }
                    if (target.roleId === 'ravenkeeper') {
                      warnings.push('레이븐키퍼: 사망 시 깨어나 1명의 직업을 봅니다');
                    }
                    if (target.roleId === 'imp') {
                      warnings.push('임프 자살: 살아있는 하수인 1명을 새 임프로 승계하세요');
                    }
                    if (warnings.length === 0) return null;
                    return (
                      <div
                        key={pid}
                        className="p-2 rounded bg-[#2a190d] border border-amber-600/60 text-[11px] text-amber-200 flex items-start gap-1.5"
                      >
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-400" />
                        <span>
                          #{target.id} {target.name}: {warnings.join(' / ')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer 1-Click Morning Transition */}
      <div className="p-3 border-t border-[#3d262b] bg-[#211317] space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-[#cbbba6]">
          <span>오늘 밤 사망 예정:</span>
          <span className="font-bold text-[#f8f1e5]">
            {state.pendingNightDeathIds.length === 0
              ? '없음 (평화로운 밤)'
              : state.pendingNightDeathIds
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
