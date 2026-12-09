import {
  AlertTriangle,
  Check,
  Minus,
  Plus,
  Shuffle,
  Sparkles,
  Wand2,
  Wine,
} from 'lucide-react';
import React from 'react';
import {
  getRecommendedDistribution,
  ROLE_BY_ID,
  TEAM_META,
  TROUBLE_BREWING_ROLES,
} from '../data/troubleBrewing';
import { GameState, RoleTeam } from '../types/game';
import { RoleIcon } from './RoleIcon';

interface SetupPanelProps {
  state: GameState;
  onChangePlayerCount: (count: number) => void;
  onUpdatePlayerName: (playerId: number, name: string) => void;
  onTogglePoolRole: (roleId: string) => void;
  onApplyRecommendedPool: () => void;
  onClearPool: () => void;
  onRandomAssignRoles: () => void;
  onAutoPickBluffs: () => void;
  onSetPoolDrunkFakeRole: (roleId: string | null) => void;
  onAutoPickPoolDrunkFakeRole: () => void;
  onAssignPlayerRole: (playerId: number, roleId: string | null) => void;
  onAssignDrunkBelieved: (playerId: number, roleId: string | null) => void;
  onSetDemonBluff: (slotIndex: number, roleId: string | null) => void;
}

const TEAM_ORDER: RoleTeam[] = ['townsfolk', 'outsider', 'minion', 'demon'];

export const SetupPanel: React.FC<SetupPanelProps> = ({
  state,
  onChangePlayerCount,
  onUpdatePlayerName,
  onTogglePoolRole,
  onApplyRecommendedPool,
  onClearPool,
  onRandomAssignRoles,
  onAutoPickBluffs,
  onSetPoolDrunkFakeRole,
  onAutoPickPoolDrunkFakeRole,
  onAssignPlayerRole,
  onAssignDrunkBelieved,
  onSetDemonBluff,
}) => {
  const dist = getRecommendedDistribution(state.playerCount);
  const baronInPool = state.selectedPoolRoleIds.includes('baron');
  const baronAssigned = state.players.some((p) => p.roleId === 'baron');
  const showBaronNotice = baronInPool || baronAssigned;

  const drunkInPool = state.selectedPoolRoleIds.includes('drunk');
  const drunkPlayer = state.players.find((p) => p.roleId === 'drunk');

  const poolCounts = TEAM_ORDER.reduce(
    (acc, team) => {
      acc[team] = state.selectedPoolRoleIds.filter(
        (id) => ROLE_BY_ID[id]?.team === team
      ).length;
      return acc;
    },
    {} as Record<RoleTeam, number>
  );

  const assignedRoleIds = new Set(
    state.players.map((p) => p.roleId).filter((id): id is string => Boolean(id))
  );

  const goodRoles = TROUBLE_BREWING_ROLES.filter(
    (r) => r.alignment === 'good' && r.id !== 'drunk'
  );
  const townsfolkRoles = TROUBLE_BREWING_ROLES.filter((r) => r.team === 'townsfolk');

  return (
    <div className="space-y-6">
      {/* 1. 인원수 및 공식 배분 가이드 */}
      <section className="bg-[#1a1013] border border-[#3d262b] rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-serif-display text-lg font-bold text-[#f3ece0]">
              인원 설정 및 진영 배분
            </h2>
            <p className="text-xs text-[#cbbba6] mt-1">
              5명~20명까지 인원을 설정하고, 플레이어 이름과 직업 풀을 구성하세요.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-[#120b0d] border border-[#3d262b] rounded-lg px-3 py-2">
            <span className="text-xs font-medium text-[#cbbba6]">참가 인원</span>
            <button
              type="button"
              onClick={() => onChangePlayerCount(state.playerCount - 1)}
              disabled={state.playerCount <= 5}
              className="w-8 h-8 rounded-md bg-[#26161b] hover:bg-[#382127] disabled:opacity-40 flex items-center justify-center border border-[#4a2e35] transition-colors"
              aria-label="인원 줄이기"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="font-mono-num text-xl font-bold text-[#f8f1e5] w-10 text-center">
              {state.playerCount}명
            </span>
            <button
              type="button"
              onClick={() => onChangePlayerCount(state.playerCount + 1)}
              disabled={state.playerCount >= 20}
              className="w-8 h-8 rounded-md bg-[#26161b] hover:bg-[#382127] disabled:opacity-40 flex items-center justify-center border border-[#4a2e35] transition-colors"
              aria-label="인원 늘리기"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-[#2f1d22] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span className="text-[#a89885] font-medium">
              {dist.isOfficial ? '공식 기본 배분' : '16~20인 확장 가이드'}:
            </span>
            <span className="text-sky-300 font-semibold font-mono-num">
              마을주민 {dist.townsfolk}
            </span>
            <span className="text-[#5d474c]" aria-hidden="true">·</span>
            <span className="text-teal-300 font-semibold font-mono-num">
              이방인 {dist.outsider}
            </span>
            <span className="text-[#5d474c]" aria-hidden="true">·</span>
            <span className="text-amber-400 font-semibold font-mono-num">
              하수인 {dist.minion}
            </span>
            <span className="text-[#5d474c]" aria-hidden="true">·</span>
            <span className="text-red-400 font-semibold font-mono-num">
              악마 {dist.demon}
            </span>
          </div>

          <div className="text-xs text-[#a89885] font-mono-num">
            현재 풀 선택: 마을 {poolCounts.townsfolk} · 이방 {poolCounts.outsider} · 하수인{' '}
            {poolCounts.minion} · 악마 {poolCounts.demon} (총{' '}
            <span
              className={
                state.selectedPoolRoleIds.length === state.playerCount
                  ? 'text-emerald-300 font-bold'
                  : 'text-amber-300 font-bold'
              }
            >
              {state.selectedPoolRoleIds.length}/{state.playerCount}
            </span>
            )
          </div>
        </div>

        {showBaronNotice && (
          <div className="mt-4 p-3.5 rounded-lg bg-[#2a190d] border border-amber-600/60 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-amber-200">
                남작 효과: 마을주민 -2, 이방인 +2 반영 확인
              </p>
              <p className="text-xs text-amber-100/80 mt-0.5">
                남작(Baron)이 게임에 포함되어 있습니다. 기본 배분 대비 마을주민을 2명 줄이고 이방인을 2명 추가했는지 확인하세요.
                (권장: 마을주민 {Math.max(0, dist.townsfolk - 2)} · 이방인{' '}
                {Math.min(4, dist.outsider + 2)})
              </p>
            </div>
          </div>
        )}
      </section>

      {/* 2. 자유로운 직업 풀 커스텀 */}
      <section className="bg-[#1a1013] border border-[#3d262b] rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-serif-display text-lg font-bold text-[#f3ece0]">
              직업 풀 커스텀 및 랜덤 배정
            </h2>
            <p className="text-xs text-[#cbbba6] mt-0.5">
              랜덤 배정 시 미배정 선량 직업 3개가 악마 블러프로 자동 선택되며, 주정뱅이 포함 시 가짜 마을주민 직업 1개도 자동 추가됩니다.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onApplyRecommendedPool}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-[#26161b] hover:bg-[#351f26] text-[#f3ece0] border border-[#4d3037] transition-colors whitespace-nowrap"
            >
              <Wand2 className="w-3.5 h-3.5 text-[#d4af7a]" />
              인원수 추천 풀 자동 선택
            </button>
            <button
              type="button"
              onClick={onClearPool}
              className="px-3 py-2 text-xs font-medium rounded-lg bg-[#140c0e] hover:bg-[#231519] text-[#cbbba6] border border-[#3d262b] transition-colors whitespace-nowrap"
            >
              선택 비우기
            </button>
            <button
              type="button"
              onClick={onRandomAssignRoles}
              disabled={state.selectedPoolRoleIds.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg bg-[#8b1e24] hover:bg-[#a3242b] disabled:opacity-40 text-[#fdf8f0] transition-colors whitespace-nowrap shadow-sm"
            >
              <Shuffle className="w-3.5 h-3.5" />
              선택 풀로 랜덤 배정 (+블러프 자동)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {TEAM_ORDER.map((team) => {
            const meta = TEAM_META[team];
            const roles = TROUBLE_BREWING_ROLES.filter((r) => r.team === team);
            return (
              <div
                key={team}
                className="bg-[#120b0d] border border-[#321f24] rounded-lg p-3"
              >
                <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-[#29191d]">
                  <span className={`text-xs font-bold ${meta.textColorClass}`}>
                    {meta.label} ({meta.alignmentLabel})
                  </span>
                  <span className="font-mono-num text-xs text-[#a89885]">
                    {poolCounts[team]}선택
                  </span>
                </div>
                <div className="space-y-1.5">
                  {roles.map((role) => {
                    const selected = state.selectedPoolRoleIds.includes(role.id);
                    return (
                      <button
                        key={role.id}
                        type="button"
                        onClick={() => onTogglePoolRole(role.id)}
                        className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-md text-left text-xs transition-colors border ${
                          selected
                            ? `${meta.bgSoftClass} ${meta.borderClass} text-[#f8f1e5]`
                            : 'bg-[#170f11] border-transparent text-[#9d8d7c] hover:text-[#f3ece0] hover:bg-[#211518]'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <RoleIcon
                            iconKey={role.iconKey}
                            className={`w-3.5 h-3.5 shrink-0 ${
                              selected ? meta.textColorClass : 'text-[#6e5c52]'
                            }`}
                          />
                          <span className="font-semibold truncate">{role.name}</span>
                        </span>
                        {selected && <Check className="w-3.5 h-3.5 shrink-0 text-[#d4af7a]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* 주정뱅이 자동 추가 가짜 직업 안내/편집 박스 */}
        {(drunkInPool || drunkPlayer) && (
          <div className="mt-4 p-4 rounded-xl bg-[#0e201f] border border-teal-600/60 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Wine className="w-5 h-5 text-teal-300 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-bold text-teal-200">
                  주정뱅이용 가짜 마을주민 직업 (자동 추가됨)
                </div>
                <p className="text-xs text-teal-100/80 mt-0.5">
                  주정뱅이에게 보여줄 미사용 마을주민 직업 1개가 자동으로 선택되어 직업 도감 및 초기 직업 공개에 반영됩니다.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={
                  drunkPlayer?.drunkBelievedRoleId ??
                  state.poolDrunkFakeRoleId ??
                  ''
                }
                onChange={(e) => {
                  const val = e.target.value || null;
                  onSetPoolDrunkFakeRole(val);
                  if (drunkPlayer) {
                    onAssignDrunkBelieved(drunkPlayer.id, val);
                  }
                }}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#120b0d] border border-teal-600/60 text-teal-200 focus:outline-none focus:border-teal-400"
              >
                <option value="">-- 가짜 마을주민 선택 --</option>
                {townsfolkRoles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                    {assignedRoleIds.has(r.id) ? ' (이미 배정됨)' : ''}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={onAutoPickPoolDrunkFakeRole}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-teal-900/70 hover:bg-teal-800 border border-teal-500/60 text-teal-100 whitespace-nowrap"
              >
                <Shuffle className="w-3 h-3" />
                다시 뽑기
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 3. 악마 블러프 (Demon Bluffs 3개) */}
      <section className="bg-[#1a1013] border border-[#3d262b] rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-red-400" />
            <h2 className="font-serif-display text-lg font-bold text-[#f3ece0]">
              악마 블러프 (배치되지 않은 선량한 직업 3개)
            </h2>
          </div>

          <button
            type="button"
            onClick={onAutoPickBluffs}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#2a171c] hover:bg-[#3d2128] border border-[#8b5e34]/70 text-[#f3d4a4] transition-colors whitespace-nowrap"
          >
            <Shuffle className="w-3.5 h-3.5" />
            미배정 직업 3개 자동 선택
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[0, 1, 2].map((slotIdx) => {
            const val = state.demonBluffRoleIds[slotIdx] ?? '';
            return (
              <div key={slotIdx} className="space-y-1">
                <label className="block text-xs text-[#cbbba6]">
                  블러프 {slotIdx + 1}
                </label>
                <select
                  value={val}
                  onChange={(e) =>
                    onSetDemonBluff(slotIdx, e.target.value || null)
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg bg-[#120b0d] border border-[#462c32] text-[#f3ece0] focus:outline-none focus:border-[#d4af7a]"
                >
                  <option value="">-- 블러프 선택 --</option>
                  {goodRoles.map((role) => {
                    const inPlay = assignedRoleIds.has(role.id);
                    return (
                      <option key={role.id} value={role.id}>
                        [{role.teamLabel}] {role.name}
                        {inPlay ? ' (현재 배정됨)' : ''}
                      </option>
                    );
                  })}
                </select>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. 플레이어 이름 및 개별 직업 직접 배정 */}
      <section className="bg-[#1a1013] border border-[#3d262b] rounded-xl p-5">
        <h2 className="font-serif-display text-lg font-bold text-[#f3ece0] mb-3">
          참가자 명단 & 직접 직업 배정 (1번~{state.playerCount}번)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {state.players.map((player) => {
            const role = player.roleId ? ROLE_BY_ID[player.roleId] : null;
            const isDrunk = player.roleId === 'drunk';
            return (
              <div
                key={player.id}
                className="p-3 rounded-lg bg-[#120b0d] border border-[#321f24] space-y-2"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono-num text-xs font-bold text-[#d4af7a] w-7 shrink-0">
                    #{player.id}
                  </span>
                  <input
                    type="text"
                    value={player.name}
                    onChange={(e) => onUpdatePlayerName(player.id, e.target.value)}
                    placeholder={`플레이어 ${player.id}`}
                    className="flex-1 min-w-0 px-2.5 py-1.5 text-sm rounded bg-[#1b1114] border border-[#3d262b] text-[#f3ece0] focus:outline-none focus:border-[#d4af7a]"
                  />
                  <select
                    value={player.roleId ?? ''}
                    onChange={(e) =>
                      onAssignPlayerRole(player.id, e.target.value || null)
                    }
                    className={`w-40 px-2.5 py-1.5 text-sm rounded bg-[#1b1114] border focus:outline-none focus:border-[#d4af7a] ${
                      role
                        ? `${TEAM_META[role.team].borderClass} ${
                            TEAM_META[role.team].textColorClass
                          } font-semibold`
                        : 'border-[#3d262b] text-[#a89885]'
                    }`}
                  >
                    <option value="">미배정</option>
                    {TEAM_ORDER.map((team) => (
                      <optgroup key={team} label={TEAM_META[team].label}>
                        {TROUBLE_BREWING_ROLES.filter((r) => r.team === team).map(
                          (r) => (
                            <option key={r.id} value={r.id}>
                              {r.name}
                            </option>
                          )
                        )}
                      </optgroup>
                    ))}
                  </select>
                </div>

                {isDrunk && (
                  <div className="flex items-center gap-2 pl-7">
                    <span className="text-xs text-teal-300 whitespace-nowrap">
                      가짜 마을주민:
                    </span>
                    <select
                      value={player.drunkBelievedRoleId ?? ''}
                      onChange={(e) =>
                        onAssignDrunkBelieved(player.id, e.target.value || null)
                      }
                      className="flex-1 px-2.5 py-1 text-xs rounded bg-[#1b1114] border border-teal-700/50 text-teal-200 focus:outline-none focus:border-teal-400"
                    >
                      <option value="">-- 주정뱅이가 믿고 있는 직업 --</option>
                      {townsfolkRoles.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
