import {
  CircleDot,
  Clock,
  Gavel,
  LayoutGrid,
  List,
  Minus,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Skull,
  Sparkles,
  Sun,
  UserCheck,
  X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
  REMINDER_TOKENS,
  ROLE_BY_ID,
  TEAM_META,
  TROUBLE_BREWING_ROLES,
} from '../data/troubleBrewing';
import { GameState, Player, RoleTeam } from '../types/game';
import {
  formatClock,
  getEffectiveTimerSeconds,
  getRequiredVotesForExecution,
} from '../utils/gameLogic';
import { RoleIcon } from './RoleIcon';

interface GrimoirePanelProps {
  state: GameState;
  onUpdatePlayer: (playerId: number, patch: Partial<Player>) => void;
  onToggleToken: (playerId: number, token: string) => void;
  onTogglePendingNightDeath: (playerId: number) => void;
  onPublishMorningFromPending: () => void;
  onSetTimerDuration: (seconds: number) => void;
  onToggleTimerRun: () => void;
  onResetTimer: () => void;
  onUpdateNomination: (patch: Partial<GameState['nomination']>) => void;
  onConfirmExecution: () => void;
  onClearExecutionBanner: () => void;
  onGoToSetup: () => void;
}

const TEAM_ORDER: RoleTeam[] = ['townsfolk', 'outsider', 'minion', 'demon'];

export const GrimoirePanel: React.FC<GrimoirePanelProps> = ({
  state,
  onUpdatePlayer,
  onToggleToken,
  onTogglePendingNightDeath,
  onPublishMorningFromPending,
  onSetTimerDuration,
  onToggleTimerRun,
  onResetTimer,
  onUpdateNomination,
  onConfirmExecution,
  onClearExecutionBanner,
  onGoToSetup,
}) => {
  const [viewMode, setViewMode] = useState<'circle' | 'table'>('circle');
  const [selectedPlayerId, setSelectedPlayerId] = useState<number>(1);
  const [customMinutes, setCustomMinutes] = useState<string>('4');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!state.timer.running) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [state.timer.running]);

  const effectiveRemaining = getEffectiveTimerSeconds(state.timer, nowMs);
  const requiredVotes = getRequiredVotesForExecution(state.players);
  const aliveCount = state.players.filter((p) => p.alive).length;

  const selectedPlayer =
    state.players.find((p) => p.id === selectedPlayerId) || state.players[0];

  const townsfolkRoles = TROUBLE_BREWING_ROLES.filter((r) => r.team === 'townsfolk');
  const bluffs = state.demonBluffRoleIds.map((id) => (id ? ROLE_BY_ID[id] : null));

  return (
    <div className="space-y-4">
      {/* Night Deaths Pending Banner when any player is marked for night death */}
      {state.pendingNightDeathIds.length > 0 && (
        <div className="bg-[#291118] border border-[#b91c1c]/70 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-[#fecaca]">
            <Moon className="w-4 h-4 text-[#f87171] shrink-0" />
            <span>
              오늘 밤 사망 예정:{' '}
              <strong className="text-white">
                {state.pendingNightDeathIds
                  .map((id) => {
                    const p = state.players.find((pl) => pl.id === id);
                    return `#${id} ${p?.name ?? ''}`;
                  })
                  .join(', ')}
              </strong>
            </span>
          </div>
          <button
            type="button"
            onClick={onPublishMorningFromPending}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-lg bg-[#b45309] hover:bg-[#d97706] text-white transition-colors whitespace-nowrap"
          >
            <Sun className="w-3.5 h-3.5" />
            아침 전환 + 사망 처리 및 발표
          </button>
        </div>
      )}

      {/* Top Row: Timer + Nomination/Trial Control */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Timer Card */}
        <div className="xl:col-span-5 bg-[#1a1013] border border-[#3d262b] rounded-xl p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#d4af7a]" />
              <h3 className="text-sm font-bold text-[#f3ece0]">낮 토론 타이머</h3>
            </div>
            <span className="font-mono-num text-2xl font-bold text-[#f8f1e5]">
              {formatClock(effectiveRemaining)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[60, 180, 300, 420].map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => onSetTimerDuration(sec)}
                className={`px-2.5 py-1 text-xs font-medium rounded border transition-colors ${
                  state.timer.durationSeconds === sec
                    ? 'bg-[#3d2329] border-[#d4af7a]/70 text-[#f8f1e5]'
                    : 'bg-[#120b0d] border-[#321f24] text-[#cbbba6] hover:text-[#f3ece0]'
                }`}
              >
                {sec / 60}분
              </button>
            ))}
            <div className="flex items-center gap-1 ml-auto">
              <input
                type="number"
                min={1}
                max={60}
                value={customMinutes}
                onChange={(e) => setCustomMinutes(e.target.value)}
                className="w-12 px-2 py-1 text-xs font-mono-num rounded bg-[#120b0d] border border-[#321f24] text-[#f3ece0] text-center"
                aria-label="타이머 분 입력"
              />
              <button
                type="button"
                onClick={() => {
                  const mins = Math.max(1, Math.min(60, Number(customMinutes) || 5));
                  onSetTimerDuration(mins * 60);
                }}
                className="px-2 py-1 text-xs rounded bg-[#26161b] hover:bg-[#382127] border border-[#4a2e35] text-[#f3ece0]"
              >
                적용
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTimerRun}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg transition-colors ${
                state.timer.running
                  ? 'bg-amber-700 hover:bg-amber-600 text-white'
                  : 'bg-[#8b1e24] hover:bg-[#a3242b] text-[#fdf8f0]'
              }`}
            >
              {state.timer.running ? (
                <>
                  <Pause className="w-3.5 h-3.5" /> 일시정지
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" /> 시작
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onResetTimer}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-[#120b0d] hover:bg-[#231519] text-[#cbbba6] border border-[#3d262b] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" /> 리셋
            </button>
          </div>
        </div>

        {/* Nomination & Execution Card */}
        <div className="xl:col-span-7 bg-[#1a1013] border border-[#3d262b] rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Gavel className="w-4 h-4 text-[#d4af7a]" />
              <h3 className="text-sm font-bold text-[#f3ece0]">
                재판 지목 & 처형 제어
              </h3>
            </div>
            <div className="text-xs text-[#cbbba6] font-mono-num">
              생존 {aliveCount}명 · 처형 과반수 기준{' '}
              <span className="text-[#f8f1e5] font-bold">{requiredVotes}표</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] text-[#a89885] mb-1">
                지목한 참가자
              </label>
              <select
                value={state.nomination.nominatorId ?? ''}
                onChange={(e) =>
                  onUpdateNomination({
                    nominatorId: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-[#120b0d] border border-[#3d262b] text-[#f3ece0]"
              >
                <option value="">선택</option>
                {state.players.map((p) => (
                  <option key={p.id} value={p.id}>
                    #{p.id} {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-[#a89885] mb-1">
                지목당한 참가자 (피고)
              </label>
              <select
                value={state.nomination.nomineeId ?? ''}
                onChange={(e) =>
                  onUpdateNomination({
                    nomineeId: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-[#120b0d] border border-[#3d262b] text-[#f3ece0]"
              >
                <option value="">선택</option>
                {state.players.map((p) => (
                  <option key={p.id} value={p.id}>
                    #{p.id} {p.name} {!p.alive ? '(사망)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-[#a89885] mb-1">
                실시간 득표수
              </label>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateNomination({
                      votes: Math.max(0, state.nomination.votes - 1),
                    })
                  }
                  className="w-8 h-8 rounded bg-[#120b0d] hover:bg-[#28181c] border border-[#3d262b] flex items-center justify-center"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <input
                  type="number"
                  min={0}
                  max={state.playerCount}
                  value={state.nomination.votes}
                  onChange={(e) =>
                    onUpdateNomination({
                      votes: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full h-8 px-2 text-sm font-mono-num font-bold text-center rounded bg-[#120b0d] border border-[#3d262b] text-[#f8f1e5]"
                />
                <button
                  type="button"
                  onClick={() =>
                    onUpdateNomination({
                      votes: Math.min(state.playerCount, state.nomination.votes + 1),
                    })
                  }
                  className="w-8 h-8 rounded bg-[#120b0d] hover:bg-[#28181c] border border-[#3d262b] flex items-center justify-center"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!state.nomination.nomineeId}
              onClick={() =>
                onUpdateNomination({
                  active: !state.nomination.active,
                })
              }
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors disabled:opacity-40 whitespace-nowrap ${
                state.nomination.active
                  ? 'bg-amber-900/60 border-amber-500 text-amber-100'
                  : 'bg-[#26161b] hover:bg-[#361f26] border-[#4a2e35] text-[#f3ece0]'
              }`}
            >
              {state.nomination.active ? '앞 화면 재판 배너 닫기' : '앞 화면에 재판 배너 띄우기'}
            </button>

            <button
              type="button"
              disabled={!state.nomination.nomineeId}
              onClick={onConfirmExecution}
              className="px-3.5 py-1.5 text-xs font-bold rounded-lg bg-[#991b1b] hover:bg-[#b91c1c] disabled:opacity-40 text-white transition-colors whitespace-nowrap"
            >
              처형 확정 (앞 화면 연출 + 사망 처리)
            </button>

            {state.nomination.executedPlayerId !== null && (
              <button
                type="button"
                onClick={onClearExecutionBanner}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg bg-[#120b0d] hover:bg-[#231519] text-[#e7cba3] border border-[#4a2e35] whitespace-nowrap"
              >
                <X className="w-3.5 h-3.5" />
                처형 연출 닫기
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Pinned Demon Bluffs + View Toggle Bar */}
      <div className="bg-[#1a1013] border border-[#3d262b] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold text-red-300">
            <Sparkles className="w-3.5 h-3.5" />
            악마 블러프:
          </span>
          {bluffs.some(Boolean) ? (
            bluffs.map((role, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && <span className="text-[#5d474c]">·</span>}
                <span className="font-semibold text-[#f3ece0]">
                  {role ? role.name : '미지정'}
                </span>
              </React.Fragment>
            ))
          ) : (
            <button
              type="button"
              onClick={onGoToSetup}
              className="text-[#cbbba6] underline hover:text-[#f3ece0]"
            >
              게임 세팅에서 블러프 3개 선택하기
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#110a0c] rounded-lg border border-[#2f1d22]">
          <button
            type="button"
            onClick={() => setViewMode('circle')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              viewMode === 'circle'
                ? 'bg-[#7f1d1d] text-white'
                : 'text-[#a89885] hover:text-[#f3ece0]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            원형 좌석표
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              viewMode === 'table'
                ? 'bg-[#7f1d1d] text-white'
                : 'text-[#a89885] hover:text-[#f3ece0]'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            표(리스트) 뷰
          </button>
        </div>
      </div>

      {/* Main Grimoire Body */}
      {viewMode === 'circle' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
          {/* Circular Seat Map */}
          <div className="xl:col-span-7 bg-[#160d10] border border-[#3d262b] rounded-xl p-4">
            <div className="relative w-full aspect-[4/3] min-h-[420px] max-h-[580px] mx-auto">
              <div className="absolute inset-[16%] rounded-full border border-dashed border-[#4d3238]/60 pointer-events-none flex flex-col items-center justify-center text-center px-6">
                <span className="font-serif-display text-sm text-[#d4af7a]">
                  그리모어 좌석표
                </span>
                <span className="text-xs text-[#a89885] mt-1">
                  시계 방향 1번 → {state.playerCount}번
                </span>
                <span className="text-[11px] text-[#8d7c6b] mt-1">
                  좌석을 클릭해 상태·밤 사망 예정·토큰·메모를 편집하세요
                </span>
              </div>

              {state.players.map((player, index) => {
                const total = state.players.length;
                const angleRad = (index / total) * 2 * Math.PI - Math.PI / 2;
                const radiusX = 41;
                const radiusY = 39;
                const leftPct = 50 + radiusX * Math.cos(angleRad);
                const topPct = 50 + radiusY * Math.sin(angleRad);

                const role = player.roleId ? ROLE_BY_ID[player.roleId] : null;
                const believed =
                  player.roleId === 'drunk' && player.drunkBelievedRoleId
                    ? ROLE_BY_ID[player.drunkBelievedRoleId]
                    : null;
                const isSelected = selectedPlayer?.id === player.id;
                const isPendingNightDeath = state.pendingNightDeathIds.includes(
                  player.id
                );
                const teamMeta = role ? TEAM_META[role.team] : null;

                return (
                  <button
                    key={player.id}
                    type="button"
                    onClick={() => setSelectedPlayerId(player.id)}
                    style={{
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-[114px] sm:w-[128px] p-2 rounded-lg border text-left transition-all ${
                      isSelected
                        ? 'ring-2 ring-[#d4af7a] bg-[#2a171c] border-[#d4af7a] z-20 shadow-lg'
                        : isPendingNightDeath
                          ? 'bg-[#361119] border-red-500 z-15'
                          : player.alive
                            ? 'bg-[#1e1215]/95 border-[#462c32] hover:border-[#b0895a] z-10'
                            : 'bg-[#120a0c]/90 border-[#5c1d22] opacity-80 z-10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono-num text-[11px] font-bold text-[#d4af7a]">
                        #{player.id}
                      </span>
                      {isPendingNightDeath ? (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-red-300">
                          <Moon className="w-3 h-3" />
                          밤사망
                        </span>
                      ) : !player.alive ? (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-red-400">
                          <Skull className="w-3 h-3" />
                          {player.ghostVoteUsed ? '소진' : '유령표'}
                        </span>
                      ) : (
                        <span className="text-[10px] text-emerald-400 font-medium">
                          생존
                        </span>
                      )}
                    </div>

                    <div className="text-xs font-bold text-[#f8f1e5] truncate mt-0.5">
                      {player.name}
                    </div>

                    <div className="flex items-center gap-1 mt-1">
                      {role ? (
                        <>
                          <RoleIcon
                            iconKey={role.iconKey}
                            className={`w-3 h-3 shrink-0 ${
                              teamMeta?.textColorClass ?? 'text-[#cbbba6]'
                            }`}
                          />
                          <span
                            className={`text-[11px] font-semibold truncate ${
                              teamMeta?.textColorClass ?? 'text-[#cbbba6]'
                            }`}
                          >
                            {role.name}
                          </span>
                        </>
                      ) : (
                        <span className="text-[11px] text-[#7c6a60]">미배정</span>
                      )}
                    </div>

                    {believed && (
                      <div className="text-[10px] text-teal-300 truncate">
                        가짜: {believed.name}
                      </div>
                    )}

                    {player.tokens.length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {player.tokens.slice(0, 2).map((tk) => (
                          <span
                            key={tk}
                            className="px-1 py-0.5 text-[9px] rounded bg-[#3b1c22] text-[#f3d4a4] truncate max-w-full"
                          >
                            {tk.split('(')[0]}
                          </span>
                        ))}
                        {player.tokens.length > 2 && (
                          <span className="text-[9px] text-[#d4af7a]">
                            +{player.tokens.length - 2}
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Player Inspector */}
          {selectedPlayer && (
            <div className="xl:col-span-5 bg-[#1a1013] border border-[#3d262b] rounded-xl p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#2f1d22]">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <span className="font-mono-num text-sm font-bold px-2 py-0.5 rounded bg-[#2a181c] text-[#d4af7a]">
                    #{selectedPlayer.id}
                  </span>
                  <input
                    type="text"
                    value={selectedPlayer.name}
                    onChange={(e) =>
                      onUpdatePlayer(selectedPlayer.id, { name: e.target.value })
                    }
                    className="font-bold text-base bg-transparent border-b border-transparent focus:border-[#d4af7a] text-[#f8f1e5] focus:outline-none min-w-0 flex-1"
                  />
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {selectedPlayer.alive && (
                    <button
                      type="button"
                      onClick={() => onTogglePendingNightDeath(selectedPlayer.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold rounded-lg border transition-colors ${
                        state.pendingNightDeathIds.includes(selectedPlayer.id)
                          ? 'bg-[#7f1d1d] border-[#fca5a5] text-white'
                          : 'bg-[#120b0d] border-[#4a2e35] text-[#e7cba3] hover:border-red-500'
                      }`}
                    >
                      <Moon className="w-3.5 h-3.5" />
                      {state.pendingNightDeathIds.includes(selectedPlayer.id)
                        ? '밤 사망 예정됨'
                        : '밤 사망 지정'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      onUpdatePlayer(selectedPlayer.id, {
                        alive: !selectedPlayer.alive,
                      })
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors ${
                      selectedPlayer.alive
                        ? 'bg-emerald-950/60 border-emerald-700/60 text-emerald-200 hover:bg-emerald-900/60'
                        : 'bg-red-950/70 border-red-700/70 text-red-200 hover:bg-red-900/70'
                    }`}
                  >
                    {selectedPlayer.alive ? (
                      <>
                        <UserCheck className="w-3.5 h-3.5" /> 생존 중
                      </>
                    ) : (
                      <>
                        <Skull className="w-3.5 h-3.5" /> 사망 상태
                      </>
                    )}
                  </button>
                </div>
              </div>

              {!selectedPlayer.alive && (
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#120b0d] border border-[#3d262b]">
                  <span className="text-xs text-[#cbbba6]">
                    사망자 유령 투표권 (게임당 1회)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdatePlayer(selectedPlayer.id, {
                        ghostVoteUsed: !selectedPlayer.ghostVoteUsed,
                      })
                    }
                    className={`px-3 py-1 text-xs font-semibold rounded border transition-colors ${
                      selectedPlayer.ghostVoteUsed
                        ? 'bg-[#211518] border-[#462c32] text-[#9d8d7c]'
                        : 'bg-[#3b1c22] border-[#d4af7a]/60 text-[#f8f1e5]'
                    }`}
                  >
                    {selectedPlayer.ghostVoteUsed
                      ? '투표권 사용 완료'
                      : '유령 투표권 보유 중'}
                  </button>
                </div>
              )}

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#cbbba6]">
                  실제 직업
                </label>
                <select
                  value={selectedPlayer.roleId ?? ''}
                  onChange={(e) =>
                    onUpdatePlayer(selectedPlayer.id, {
                      roleId: e.target.value || null,
                      drunkBelievedRoleId:
                        e.target.value === 'drunk'
                          ? selectedPlayer.drunkBelievedRoleId
                          : null,
                    })
                  }
                  className="w-full px-3 py-2 text-sm rounded-lg bg-[#120b0d] border border-[#462c32] text-[#f3ece0] focus:outline-none focus:border-[#d4af7a]"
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

                {selectedPlayer.roleId === 'drunk' && (
                  <div className="pt-1">
                    <label className="block text-xs font-semibold text-teal-300 mb-1">
                      주정뱅이가 알고 있는 가짜 마을주민 직업
                    </label>
                    <select
                      value={selectedPlayer.drunkBelievedRoleId ?? ''}
                      onChange={(e) =>
                        onUpdatePlayer(selectedPlayer.id, {
                          drunkBelievedRoleId: e.target.value || null,
                        })
                      }
                      className="w-full px-3 py-2 text-xs rounded-lg bg-[#120b0d] border border-teal-700/60 text-teal-200 focus:outline-none focus:border-teal-400"
                    >
                      <option value="">-- 가짜 직업 선택 --</option>
                      {townsfolkRoles.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {selectedPlayer.roleId && ROLE_BY_ID[selectedPlayer.roleId] && (
                  <p className="text-xs leading-relaxed text-[#a89885] bg-[#120b0d] p-2.5 rounded-lg border border-[#2c1c20]">
                    {ROLE_BY_ID[selectedPlayer.roleId].ability}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[#cbbba6]">
                  리마인더 토큰 (클릭해 부착/해제)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {REMINDER_TOKENS.map((token) => {
                    const active = selectedPlayer.tokens.includes(token);
                    return (
                      <button
                        key={token}
                        type="button"
                        onClick={() => onToggleToken(selectedPlayer.id, token)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-md border transition-colors ${
                          active
                            ? 'bg-[#7f1d1d] border-[#d4af7a] text-[#fdf8f0] font-semibold'
                            : 'bg-[#120b0d] border-[#362226] text-[#a89885] hover:text-[#f3ece0] hover:border-[#5b3b42]'
                        }`}
                      >
                        <CircleDot className="w-3 h-3" />
                        {token}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#cbbba6]">
                  플레이어 자유 메모
                </label>
                <textarea
                  rows={2}
                  value={selectedPlayer.memo}
                  onChange={(e) =>
                    onUpdatePlayer(selectedPlayer.id, { memo: e.target.value })
                  }
                  placeholder="블러프 주장, 밤에 알려준 정보 등 기록..."
                  className="w-full px-3 py-2 text-xs rounded-lg bg-[#120b0d] border border-[#3d262b] text-[#f3ece0] focus:outline-none focus:border-[#d4af7a]"
                />
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Table (List) View */
        <div className="bg-[#1a1013] border border-[#3d262b] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#211317] border-b border-[#3d262b] text-xs text-[#cbbba6]">
                  <th className="py-3 px-3 font-semibold w-12">#</th>
                  <th className="py-3 px-3 font-semibold min-w-[120px]">이름</th>
                  <th className="py-3 px-3 font-semibold min-w-[170px]">직업 (가짜 포함)</th>
                  <th className="py-3 px-3 font-semibold min-w-[190px]">생존 · 밤 사망 · 유령표</th>
                  <th className="py-3 px-3 font-semibold min-w-[260px]">리마인더 토큰</th>
                  <th className="py-3 px-3 font-semibold min-w-[180px]">메모</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2a1a1e] text-xs">
                {state.players.map((player) => {
                  const role = player.roleId ? ROLE_BY_ID[player.roleId] : null;
                  const isPendingDeath = state.pendingNightDeathIds.includes(
                    player.id
                  );
                  return (
                    <tr
                      key={player.id}
                      className={
                        player.alive ? 'bg-[#170e11]' : 'bg-[#12090b] opacity-85'
                      }
                    >
                      <td className="py-2.5 px-3 font-mono-num font-bold text-[#d4af7a]">
                        {player.id}
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={player.name}
                          onChange={(e) =>
                            onUpdatePlayer(player.id, { name: e.target.value })
                          }
                          className="w-full px-2 py-1 rounded bg-[#120b0d] border border-[#362226] text-[#f3ece0]"
                        />
                      </td>
                      <td className="py-2.5 px-3 space-y-1">
                        <select
                          value={player.roleId ?? ''}
                          onChange={(e) =>
                            onUpdatePlayer(player.id, {
                              roleId: e.target.value || null,
                              drunkBelievedRoleId:
                                e.target.value === 'drunk'
                                  ? player.drunkBelievedRoleId
                                  : null,
                            })
                          }
                          className={`w-full px-2 py-1 rounded bg-[#120b0d] border ${
                            role
                              ? `${TEAM_META[role.team].borderClass} ${
                                  TEAM_META[role.team].textColorClass
                                } font-semibold`
                              : 'border-[#362226] text-[#a89885]'
                          }`}
                        >
                          <option value="">미배정</option>
                          {TEAM_ORDER.map((team) => (
                            <optgroup key={team} label={TEAM_META[team].label}>
                              {TROUBLE_BREWING_ROLES.filter(
                                (r) => r.team === team
                              ).map((r) => (
                                <option key={r.id} value={r.id}>
                                  {r.name}
                                </option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                        {player.roleId === 'drunk' && (
                          <select
                            value={player.drunkBelievedRoleId ?? ''}
                            onChange={(e) =>
                              onUpdatePlayer(player.id, {
                                drunkBelievedRoleId: e.target.value || null,
                              })
                            }
                            className="w-full px-2 py-1 rounded bg-[#120b0d] border border-teal-700/60 text-teal-200 text-[11px]"
                          >
                            <option value="">가짜 마을주민 선택</option>
                            {townsfolkRoles.map((r) => (
                              <option key={r.id} value={r.id}>
                                가짜: {r.name}
                              </option>
                            ))}
                          </select>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdatePlayer(player.id, { alive: !player.alive })
                            }
                            className={`px-2 py-1 rounded font-semibold border whitespace-nowrap ${
                              player.alive
                                ? 'bg-emerald-950/60 border-emerald-700/60 text-emerald-200'
                                : 'bg-red-950/70 border-red-700/70 text-red-200'
                            }`}
                          >
                            {player.alive ? '생존' : '사망'}
                          </button>
                          {player.alive && (
                            <button
                              type="button"
                              onClick={() => onTogglePendingNightDeath(player.id)}
                              className={`px-2 py-1 rounded font-semibold border whitespace-nowrap ${
                                isPendingDeath
                                  ? 'bg-[#7f1d1d] border-[#fca5a5] text-white'
                                  : 'bg-[#120b0d] border-[#362226] text-[#cbbba6]'
                              }`}
                            >
                              {isPendingDeath ? '밤사망 예정' : '밤사망 지정'}
                            </button>
                          )}
                          {!player.alive && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdatePlayer(player.id, {
                                  ghostVoteUsed: !player.ghostVoteUsed,
                                })
                              }
                              className={`px-2 py-1 rounded border whitespace-nowrap ${
                                player.ghostVoteUsed
                                  ? 'bg-[#1a1013] border-[#3d262b] text-[#8c7a6b]'
                                  : 'bg-[#3b1c22] border-[#d4af7a]/60 text-[#f8f1e5]'
                              }`}
                            >
                              {player.ghostVoteUsed ? '표 소진' : '유령표'}
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex flex-wrap gap-1">
                          {REMINDER_TOKENS.map((tk) => {
                            const active = player.tokens.includes(tk);
                            return (
                              <button
                                key={tk}
                                type="button"
                                onClick={() => onToggleToken(player.id, tk)}
                                className={`px-1.5 py-0.5 rounded text-[11px] border transition-colors ${
                                  active
                                    ? 'bg-[#7f1d1d] border-[#d4af7a] text-white font-semibold'
                                    : 'bg-[#120b0d] border-[#2f1d22] text-[#8c7a6b] hover:text-[#f3ece0]'
                                }`}
                              >
                                {tk.split('(')[0]}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={player.memo}
                          onChange={(e) =>
                            onUpdatePlayer(player.id, { memo: e.target.value })
                          }
                          placeholder="메모..."
                          className="w-full px-2 py-1 rounded bg-[#120b0d] border border-[#362226] text-[#f3ece0]"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
