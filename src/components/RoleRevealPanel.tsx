import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  ShieldAlert,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import React from 'react';
import { ROLE_BY_ID, TEAM_META } from '../data/troubleBrewing';
import { GameState, RoleRevealState } from '../types/game';
import { RoleIcon } from './RoleIcon';

interface RoleRevealPanelProps {
  state: GameState;
  onUpdateRoleReveal: (patch: Partial<RoleRevealState>) => void;
  onActivateRevealDisplay: () => void;
  onExitToInvitation: () => void;
}

export const RoleRevealPanel: React.FC<RoleRevealPanelProps> = ({
  state,
  onUpdateRoleReveal,
  onActivateRevealDisplay,
  onExitToInvitation,
}) => {
  const currentId = state.roleReveal.playerId ?? 1;
  const currentPlayer =
    state.players.find((p) => p.id === currentId) || state.players[0];

  const realRole = currentPlayer?.roleId
    ? ROLE_BY_ID[currentPlayer.roleId]
    : null;
  const isDrunk = currentPlayer?.roleId === 'drunk';
  const displayedRole = isDrunk
    ? currentPlayer?.drunkBelievedRoleId
      ? ROLE_BY_ID[currentPlayer.drunkBelievedRoleId]
      : null
    : realRole;

  const isDisplayInRevealMode = state.displayMode === 'role_reveal';

  const handleSelectAndHide = (playerId: number) => {
    onUpdateRoleReveal({ playerId, hidden: true });
    if (!isDisplayInRevealMode) {
      onActivateRevealDisplay();
    }
  };

  const handleShowCurrent = () => {
    onUpdateRoleReveal({ playerId: currentPlayer.id, hidden: false });
    if (!isDisplayInRevealMode) {
      onActivateRevealDisplay();
    }
  };

  const handleHideScreen = () => {
    onUpdateRoleReveal({ hidden: true });
    if (!isDisplayInRevealMode) {
      onActivateRevealDisplay();
    }
  };

  const handleNextAndHide = () => {
    const nextId =
      currentPlayer.id >= state.playerCount ? 1 : currentPlayer.id + 1;
    onUpdateRoleReveal({ playerId: nextId, hidden: true });
    if (!isDisplayInRevealMode) {
      onActivateRevealDisplay();
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-[#1a1013] border border-[#3d262b] rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif-display text-lg font-bold text-[#f3ece0]">
              초기 직업 1인씩 앞 화면 공개
            </h2>
            <p className="text-xs text-[#cbbba6] mt-0.5">
              모두 눈을 감은 상태에서 한 명씩 순서대로 눈을 뜨고 앞 화면으로 자기 직업을 확인할 수 있습니다.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {!isDisplayInRevealMode ? (
              <button
                type="button"
                onClick={onActivateRevealDisplay}
                className="px-3.5 py-2 text-xs font-bold rounded-lg bg-[#8b1e24] hover:bg-[#a3242b] text-white transition-colors whitespace-nowrap"
              >
                앞 화면을 직업 확인 모드로 전환
              </button>
            ) : (
              <button
                type="button"
                onClick={onExitToInvitation}
                className="px-3 py-2 text-xs font-semibold rounded-lg bg-[#26161b] hover:bg-[#382127] border border-[#4a2e35] text-[#f3ece0] transition-colors whitespace-nowrap"
              >
                초대장 화면으로 돌아가기
              </button>
            )}
          </div>
        </div>

        {/* Option for Evil team info */}
        <label className="flex items-center gap-2.5 p-3 rounded-lg bg-[#120b0d] border border-[#321f24] cursor-pointer text-xs text-[#e7cba3]">
          <input
            type="checkbox"
            checked={state.roleReveal.includeEvilInfo}
            onChange={(e) =>
              onUpdateRoleReveal({ includeEvilInfo: e.target.checked })
            }
            className="rounded border-[#4a2e35]"
          />
          <span>
            악마·하수인 확인 시 동료 정보 및 악마 블러프 3개도 함께 앞 화면에 표시 (7인 이상일 때 유용)
          </span>
        </label>

        {/* Player Number Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2">
          {state.players.map((p) => {
            const isSelected = p.id === currentPlayer?.id;
            const role = p.roleId ? ROLE_BY_ID[p.roleId] : null;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handleSelectAndHide(p.id)}
                className={`p-2.5 rounded-lg border text-left transition-colors ${
                  isSelected
                    ? 'bg-[#2c171d] border-[#d4af7a] ring-1 ring-[#d4af7a]'
                    : 'bg-[#120b0d] border-[#321f24] hover:border-[#6e4a52]'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono-num font-bold text-[#d4af7a]">
                    #{p.id}
                  </span>
                  {isSelected && isDisplayInRevealMode && !state.roleReveal.hidden && (
                    <span className="text-[10px] font-bold text-emerald-300">
                      공개 중
                    </span>
                  )}
                </div>
                <div className="text-xs font-bold text-[#f8f1e5] truncate mt-0.5">
                  {p.name}
                </div>
                <div className="text-[11px] text-[#a89885] truncate mt-0.5">
                  {role ? role.name : '미배정'}
                  {p.roleId === 'drunk' && ' (가짜표시)'}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Player Control Card */}
      {currentPlayer && (
        <div className="bg-[#1a1013] border border-[#4a2e35] rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#2f1d22]">
            <div className="flex items-center gap-2.5">
              <span className="font-mono-num text-sm font-bold px-2.5 py-1 rounded bg-[#2a181c] text-[#d4af7a]">
                #{currentPlayer.id}
              </span>
              <span className="font-serif-display text-xl font-bold text-[#f8f1e5]">
                {currentPlayer.name}
              </span>
              <span className="text-xs text-[#a89885]">
                현재 화면 상태:{' '}
                <strong
                  className={
                    !isDisplayInRevealMode
                      ? 'text-[#a89885]'
                      : state.roleReveal.hidden
                        ? 'text-amber-300'
                        : 'text-emerald-300'
                  }
                >
                  {!isDisplayInRevealMode
                    ? '다른 화면 송출 중'
                    : state.roleReveal.hidden
                      ? '가려짐 (대기 화면)'
                      : '직업 공개 중!'}
                </strong>
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  handleSelectAndHide(
                    currentPlayer.id <= 1
                      ? state.playerCount
                      : currentPlayer.id - 1
                  )
                }
                className="p-2 rounded-lg bg-[#120b0d] hover:bg-[#26161b] border border-[#3d262b] text-[#cbbba6]"
                aria-label="이전 참가자"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  handleSelectAndHide(
                    currentPlayer.id >= state.playerCount
                      ? 1
                      : currentPlayer.id + 1
                  )
                }
                className="p-2 rounded-lg bg-[#120b0d] hover:bg-[#26161b] border border-[#3d262b] text-[#cbbba6]"
                aria-label="다음 참가자"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Preview of what player will see */}
          <div className="p-4 rounded-xl bg-[#120b0d] border border-[#321f24] space-y-2">
            <div className="text-[11px] font-semibold text-[#a89885]">
              앞 화면에 표시될 내용 미리보기 (사회자 확인용)
            </div>
            {isDrunk && (
              <div className="flex items-center gap-2 text-xs text-teal-300 font-semibold">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                주정뱅이 규칙 적용: 본인에게는 아래의 가짜 마을주민 직업으로 표시됩니다!
              </div>
            )}
            {displayedRole ? (
              <div className="flex items-start gap-3 pt-1">
                <RoleIcon
                  iconKey={displayedRole.iconKey}
                  className={`w-5 h-5 mt-0.5 shrink-0 ${
                    TEAM_META[displayedRole.team].textColorClass
                  }`}
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-serif-display text-base font-bold text-[#f8f1e5]">
                      {displayedRole.name}
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        TEAM_META[displayedRole.team].textColorClass
                      }`}
                    >
                      {displayedRole.teamLabel} ·{' '}
                      {TEAM_META[displayedRole.team].alignmentLabel}
                    </span>
                  </div>
                  <p className="text-xs text-[#cbbba6] mt-1">
                    {displayedRole.ability}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-xs text-amber-300">
                {isDrunk
                  ? '주정뱅이의 가짜 마을주민 직업을 먼저 지정해주세요! (게임 세팅 또는 그리모어에서 선택)'
                  : '아직 직업이 배정되지 않았습니다. 게임 세팅에서 직업을 배정하세요.'}
              </div>
            )}
          </div>

          {/* Main Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={!displayedRole}
              onClick={handleShowCurrent}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold rounded-lg bg-[#8b1e24] hover:bg-[#a3242b] disabled:opacity-40 text-white transition-colors"
            >
              <Eye className="w-4 h-4" />
              {currentPlayer.id}번 {currentPlayer.name} 직업 앞 화면에 공개
            </button>

            <button
              type="button"
              onClick={handleHideScreen}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-[#26161b] hover:bg-[#382127] border border-[#5b3b42] text-[#f3ece0] transition-colors"
            >
              <EyeOff className="w-4 h-4 text-amber-300" />
              화면 가리기 (눈 감기 대기)
            </button>

            <button
              type="button"
              onClick={handleNextAndHide}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-[#16231d] hover:bg-[#1e3128] border border-emerald-700/50 text-emerald-200 transition-colors ml-auto"
            >
              <UserCheck className="w-4 h-4" />
              확인 완료 → 다음 참가자 준비 (화면 가리기)
            </button>
          </div>
        </div>
      )}

      <div className="px-4 py-3 rounded-lg bg-[#160d10] border border-[#2f1d22] flex items-center gap-2 text-xs text-[#a89885]">
        <Sparkles className="w-4 h-4 text-[#d4af7a] shrink-0" />
        <span>
          팁: 진행 순서 — (1) 모두 눈을 감게 한 뒤 "앞 화면을 직업 확인 모드로 전환" → (2) "1번 눈 뜨세요" 후 "공개" 클릭 → (3) 고개 끄덕이면 "다음 참가자 준비" 클릭 → 반복!
        </span>
      </div>
    </div>
  );
};
