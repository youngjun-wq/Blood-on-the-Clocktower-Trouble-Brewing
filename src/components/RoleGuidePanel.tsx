import { Eye, Filter, X } from 'lucide-react';
import React from 'react';
import { TEAM_META, TROUBLE_BREWING_ROLES } from '../data/troubleBrewing';
import { GameState, RoleTeam } from '../types/game';
import {
  resolveActiveScriptRoleIds,
  resolveEffectiveDemonBluffs,
} from '../utils/gameLogic';
import { RoleIcon } from './RoleIcon';

interface RoleGuidePanelProps {
  state: GameState;
  onToggleCodexFilter: (showAll: boolean) => void;
  onSpotlightRole: (roleId: string | null) => void;
  onOpenRolesOverview: () => void;
}

const TEAM_ORDER: RoleTeam[] = ['townsfolk', 'outsider', 'minion', 'demon'];

export const RoleGuidePanel: React.FC<RoleGuidePanelProps> = ({
  state,
  onToggleCodexFilter,
  onSpotlightRole,
  onOpenRolesOverview,
}) => {
  const { spotlightRoleId, showAllRolesInCodex } = state;
  const activeScriptIds = resolveActiveScriptRoleIds(state);
  const effectiveBluffs = resolveEffectiveDemonBluffs(state);

  const drunkFakeIds = new Set<string>(
    [
      state.poolDrunkFakeRoleId,
      ...state.players.map((p) =>
        p.roleId === 'drunk' ? p.drunkBelievedRoleId : null
      ),
    ].filter((id): id is string => Boolean(id))
  );

  const realAssignedOrPoolIds = new Set<string>([
    ...state.players
      .map((p) => p.roleId)
      .filter((id): id is string => Boolean(id)),
    ...(state.players.every((p) => Boolean(p.roleId))
      ? []
      : state.selectedPoolRoleIds),
  ]);

  return (
    <div className="space-y-5">
      <div className="bg-[#1a1013] border border-[#3d262b] rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif-display text-lg font-bold text-[#f3ece0]">
              직업 도감 & 앞 화면 스포트라이트
            </h2>
            <p className="text-xs text-[#cbbba6] mt-0.5">
              기본으로 <strong className="text-[#f8f1e5]">이번 판 직업 + 주정뱅이 가짜 직업 + 악마 블러프 3개(총 {activeScriptIds.size}개)</strong>만 앞 화면 도감에 크게 표시됩니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenRolesOverview}
              className="px-3 py-2 text-xs font-semibold rounded-lg bg-[#26161b] hover:bg-[#382127] border border-[#4d3037] text-[#f3ece0] transition-colors whitespace-nowrap"
            >
              앞 화면을 직업 도감으로 전환
            </button>
            {spotlightRoleId && (
              <button
                type="button"
                onClick={() => onSpotlightRole(null)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg bg-[#8b1e24] hover:bg-[#a3242b] text-white transition-colors whitespace-nowrap"
              >
                <X className="w-3.5 h-3.5" />
                스포트라이트 닫기
              </button>
            )}
          </div>
        </div>

        {/* Filter Mode Segmented Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#2f1d22]">
          <div className="flex items-center gap-1.5 text-xs text-[#cbbba6]">
            <Filter className="w-3.5 h-3.5 text-[#d4af7a]" />
            <span>앞 화면 도감 표시 범위:</span>
          </div>
          <div className="inline-flex items-center gap-1 p-1 bg-[#110a0c] rounded-lg border border-[#2f1d22]">
            <button
              type="button"
              onClick={() => onToggleCodexFilter(false)}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                !showAllRolesInCodex
                  ? 'bg-[#7f1d1d] text-white'
                  : 'text-[#a89885] hover:text-[#f3ece0]'
              }`}
            >
              선택 직업 + 블러프만 ({activeScriptIds.size}개)
            </button>
            <button
              type="button"
              onClick={() => onToggleCodexFilter(true)}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                showAllRolesInCodex
                  ? 'bg-[#7f1d1d] text-white'
                  : 'text-[#a89885] hover:text-[#f3ece0]'
              }`}
            >
              전체 22개 모두 표시
            </button>
          </div>
        </div>
      </div>

      {TEAM_ORDER.map((team) => {
        const meta = TEAM_META[team];
        const roles = TROUBLE_BREWING_ROLES.filter((r) => r.team === team);
        return (
          <section key={team} className="space-y-2.5">
            <div className="flex items-center gap-2 px-1">
              <h3 className={`font-serif-display text-base font-bold ${meta.textColorClass}`}>
                {meta.label} · {meta.english} ({meta.alignmentLabel})
              </h3>
              <span className="text-xs text-[#8d7c6b] font-mono-num">
                {roles.length}개
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {roles.map((role) => {
                const isSpotlighted = spotlightRoleId === role.id;
                const inGame = realAssignedOrPoolIds.has(role.id);
                const isDrunkFake = drunkFakeIds.has(role.id) && activeScriptIds.has(role.id);
                const isBluff = effectiveBluffs.includes(role.id);
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() =>
                      onSpotlightRole(isSpotlighted ? null : role.id)
                    }
                    className={`text-left p-4 rounded-xl border transition-all flex flex-col justify-between gap-3 ${
                      isSpotlighted
                        ? 'bg-[#2c171d] border-[#d4af7a] ring-2 ring-[#d4af7a]/50'
                        : inGame || isBluff || isDrunkFake
                          ? 'bg-[#1f1316] border-[#6e4c36]/70 hover:border-[#d4af7a]'
                          : 'bg-[#150d10] border-[#2c1d21] opacity-75 hover:opacity-100 hover:border-[#6e4a52]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <RoleIcon
                            iconKey={role.iconKey}
                            className={`w-4 h-4 shrink-0 ${meta.textColorClass}`}
                          />
                          <span className="font-serif-display text-base font-bold text-[#f8f1e5] truncate">
                            {role.name}
                          </span>
                          {inGame && (
                            <span className="text-[10px] font-semibold text-emerald-300 shrink-0">
                              · 포함
                            </span>
                          )}
                          {isDrunkFake && (
                            <span className="text-[10px] font-semibold text-teal-300 shrink-0">
                              · 주정뱅이 가짜
                            </span>
                          )}
                          {isBluff && (
                            <span className="text-[10px] font-semibold text-red-300 shrink-0">
                              · 블러프
                            </span>
                          )}
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                            isSpotlighted ? 'text-[#d4af7a]' : 'text-[#a89885]'
                          }`}
                        >
                          <Eye className="w-3.5 h-3.5" />
                          {isSpotlighted ? '확대 중' : '앞 화면 확대'}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#d9cbb8]">
                        {role.ability}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
};
