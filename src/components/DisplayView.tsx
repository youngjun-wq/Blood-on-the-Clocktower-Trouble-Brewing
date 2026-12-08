import {
  Clock,
  EyeOff,
  Gavel,
  Moon,
  ShieldCheck,
  Skull,
  Sparkles,
  Sun,
  UserCheck,
  Vote,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import dayParchmentImg from '../assets/images/day_town_parchment_1796688767052.jpg';
import invitationManorImg from '../assets/images/invitation_manor_bg_1796688767095.jpg';
import nightClocktowerImg from '../assets/images/night_clocktower_bg_1796688767181.jpg';
import {
  INVITATION_PARAGRAPHS,
  ROLE_BY_ID,
  TEAM_META,
  TROUBLE_BREWING_ROLES,
} from '../data/troubleBrewing';
import { useGameSync } from '../hooks/useGameSync';
import { RoleDefinition } from '../types/game';
import {
  formatClock,
  getEffectiveTimerSeconds,
  getRequiredVotesForExecution,
} from '../utils/gameLogic';
import { RoleIcon } from './RoleIcon';

export const DisplayView: React.FC = () => {
  const { state } = useGameSync('display');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!state.timer.running) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [state.timer.running]);

  const effectiveTimer = getEffectiveTimerSeconds(state.timer, nowMs);
  const aliveCount = state.players.filter((p) => p.alive).length;
  const requiredVotes = getRequiredVotesForExecution(state.players);

  const nominator = state.nomination.nominatorId
    ? state.players.find((p) => p.id === state.nomination.nominatorId)
    : null;
  const nominee = state.nomination.nomineeId
    ? state.players.find((p) => p.id === state.nomination.nomineeId)
    : null;
  const executedPlayer = state.nomination.executedPlayerId
    ? state.players.find((p) => p.id === state.nomination.executedPlayerId)
    : null;

  const spotlightRole = state.spotlightRoleId
    ? ROLE_BY_ID[state.spotlightRoleId]
    : null;

  const markImgError = (key: string) =>
    setImgErrors((prev) => ({ ...prev, [key]: true }));

  // 1. 오프닝 초대장 화면 (크고 선명한 텍스트)
  if (state.displayMode === 'invitation') {
    return (
      <div className="relative h-screen w-screen overflow-hidden bg-[#140a0d] text-[#f3ece0] flex items-center justify-center p-6 lg:p-10 select-none">
        {!imgErrors.invitation && (
          <img
            src={invitationManorImg}
            alt="레이븐스우드 블러프 초대장 배경"
            referrerPolicy="no-referrer"
            onError={() => markImgError('invitation')}
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#12070a]/80 via-[#1a0b10]/75 to-[#0c0507]/90" />

        <div className="relative z-10 max-w-6xl w-full bg-[#1b0e12]/90 border border-[#8b6b45]/60 rounded-2xl px-10 py-10 lg:px-16 lg:py-14 shadow-2xl backdrop-blur-sm text-center space-y-6">
          <div className="flex justify-center">
            <div className="w-20 h-20 rounded-full bg-[#7f1d1d] border-2 border-[#d4af7a]/80 flex items-center justify-center shadow-lg">
              <Sparkles className="w-9 h-9 text-[#f5deb3]" />
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-base lg:text-xl tracking-[0.28em] text-[#d4af7a] font-semibold">
              RAVENWOOD BLUFF · TROUBLE BREWING
            </p>
            <h1 className="font-serif-display text-6xl lg:text-8xl font-extrabold tracking-wider text-[#fdf6e9]">
              INVITATION
            </h1>
          </div>

          <div className="w-48 h-px bg-gradient-to-r from-transparent via-[#d4af7a]/70 to-transparent mx-auto" />

          <div className="space-y-5 text-xl lg:text-3xl leading-relaxed text-[#f1e7d5] font-sans-body text-pretty">
            {INVITATION_PARAGRAPHS.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <p className="pt-2 font-serif-display text-xl lg:text-2xl text-[#d4af7a]">
            시계탑에 흐른 피 : 점철되는 혼란
          </p>
        </div>
      </div>
    );
  }

  // 1-B. 초기 직업 확인 화면 (1인씩 앞 화면 공개)
  if (state.displayMode === 'role_reveal') {
    const targetPlayer =
      state.players.find((p) => p.id === state.roleReveal.playerId) ||
      state.players[0];

    if (state.roleReveal.hidden || !targetPlayer) {
      return (
        <div className="relative h-screen w-screen overflow-hidden bg-[#080b14] text-[#e8eef7] flex flex-col items-center justify-center p-8 select-none">
          {!imgErrors.night && (
            <img
              src={nightClocktowerImg}
              alt="밤하늘 시계탑 배경"
              referrerPolicy="no-referrer"
              onError={() => markImgError('night')}
              className="absolute inset-0 w-full h-full object-cover opacity-65"
            />
          )}
          <div className="absolute inset-0 bg-[#050811]/75" />

          <div className="relative z-10 max-w-4xl text-center space-y-6 px-6">
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-[#131c30] border-2 border-[#64748b]/60 mx-auto">
              <EyeOff className="w-12 h-12 text-[#cbd5e1]" />
            </div>
            <h1 className="font-serif-display text-5xl lg:text-7xl font-extrabold text-[#f8fafc]">
              모두 눈을 감아주세요
            </h1>
            <p className="text-2xl lg:text-4xl font-semibold text-[#cbd5e1]">
              {targetPlayer
                ? `${targetPlayer.id}번 ${targetPlayer.name} 님의 직업 확인을 준비 중입니다...`
                : '다음 참가자 직업 확인을 준비 중입니다...'}
            </p>
          </div>
        </div>
      );
    }

    // Drunk automatically sees their believed Townsfolk role!
    const isDrunk = targetPlayer.roleId === 'drunk';
    const shownRole = isDrunk
      ? targetPlayer.drunkBelievedRoleId
        ? ROLE_BY_ID[targetPlayer.drunkBelievedRoleId]
        : null
      : targetPlayer.roleId
        ? ROLE_BY_ID[targetPlayer.roleId]
        : null;

    const isEvil = shownRole?.alignment === 'evil';
    const evilTeammates =
      state.roleReveal.includeEvilInfo && isEvil
        ? state.players.filter(
            (p) =>
              p.id !== targetPlayer.id &&
              p.roleId &&
              ROLE_BY_ID[p.roleId]?.alignment === 'evil'
          )
        : [];
    const bluffRoles =
      state.roleReveal.includeEvilInfo && shownRole?.team === 'demon'
        ? state.demonBluffRoleIds
            .map((id) => (id ? ROLE_BY_ID[id] : null))
            .filter((r): r is RoleDefinition => Boolean(r))
        : [];

    return (
      <div className="relative h-screen w-screen overflow-hidden bg-[#10090c] text-[#f8f1e5] flex items-center justify-center p-8 lg:p-12 select-none">
        {!imgErrors.invitation && (
          <img
            src={invitationManorImg}
            alt="직업 확인 배경"
            referrerPolicy="no-referrer"
            onError={() => markImgError('invitation')}
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
        )}
        <div className="absolute inset-0 bg-[#0d0709]/80" />

        <div className="relative z-10 max-w-5xl w-full bg-[#fbf4e4] text-[#241610] border-4 border-[#8b6b45] rounded-3xl p-10 lg:p-14 shadow-2xl text-center space-y-6">
          <div className="text-xl lg:text-2xl font-bold text-[#6e523a]">
            {targetPlayer.id}번 {targetPlayer.name} 님의 역할
          </div>

          {shownRole ? (
            <>
              <div className="flex justify-center">
                <div
                  className={`w-24 h-24 rounded-full flex items-center justify-center border-2 ${
                    shownRole.alignment === 'good'
                      ? 'bg-[#eff6ff] border-[#2563eb] text-[#1d4ed8]'
                      : 'bg-[#fef2f2] border-[#dc2626] text-[#991b1b]'
                  }`}
                >
                  <RoleIcon iconKey={shownRole.iconKey} className="w-12 h-12" />
                </div>
              </div>

              <div className="space-y-2">
                <p
                  className={`text-2xl lg:text-3xl font-extrabold ${
                    shownRole.alignment === 'good'
                      ? 'text-[#1d4ed8]'
                      : 'text-[#991b1b]'
                  }`}
                >
                  {shownRole.teamLabel} ·{' '}
                  {TEAM_META[shownRole.team].alignmentLabel}
                </p>
                <h1 className="font-serif-display text-6xl lg:text-8xl font-extrabold text-[#1e120d]">
                  {shownRole.name}
                </h1>
                <p className="font-serif-display text-2xl lg:text-3xl text-[#6e523a]">
                  {shownRole.englishName}
                </p>
              </div>

              <div className="w-44 h-px bg-[#8b6b45]/50 mx-auto" />

              <p className="text-2xl lg:text-4xl leading-relaxed font-semibold text-[#2a1d15]">
                {shownRole.ability}
              </p>

              {(evilTeammates.length > 0 || bluffRoles.length > 0) && (
                <div className="mt-4 pt-5 border-t border-[#8b6b45]/35 grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                  {evilTeammates.length > 0 && (
                    <div className="p-4 rounded-xl bg-[#2a1013] text-[#fdf2f2]">
                      <div className="text-base font-bold text-[#fca5a5] mb-1">
                        함께하는 사악한 동료
                      </div>
                      <div className="text-xl font-bold">
                        {evilTeammates
                          .map((p) => {
                            const r = p.roleId ? ROLE_BY_ID[p.roleId] : null;
                            return `${p.id}번 ${p.name} (${r?.name ?? ''})`;
                          })
                          .join(', ')}
                      </div>
                    </div>
                  )}

                  {bluffRoles.length > 0 && (
                    <div className="p-4 rounded-xl bg-[#2a1013] text-[#fdf2f2]">
                      <div className="text-base font-bold text-[#fef08a] mb-1">
                        악마 블러프 (없는 선량 직업 3개)
                      </div>
                      <div className="text-xl font-bold">
                        {bluffRoles.map((r) => r.name).join(' · ')}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="py-12 text-3xl font-bold text-[#8b1e24]">
              아직 직업이 배정되지 않았습니다.
            </div>
          )}
        </div>
      </div>
    );
  }

  // 3. 밤(Night N) 화면 + 밤 화면 응답 송출 카드
  if (state.displayMode === 'night') {
    const cue = state.nightCue;
    const cueRole = cue.roleId ? ROLE_BY_ID[cue.roleId] : null;
    const cuePlayers = cue.playerIds
      .map((id) => state.players.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
    const cueBluffs = cue.bluffRoleIds
      .map((id) => ROLE_BY_ID[id])
      .filter((r): r is RoleDefinition => Boolean(r));
    const isShortHeadline = cue.headline.trim().length <= 4;

    return (
      <div className="relative h-screen w-screen overflow-hidden bg-[#060b16] text-[#e8eef7] flex flex-col items-center justify-center p-8 select-none">
        {!imgErrors.night && (
          <img
            src={nightClocktowerImg}
            alt="밤하늘의 시계탑 실루엣"
            referrerPolicy="no-referrer"
            onError={() => markImgError('night')}
            className="absolute inset-0 w-full h-full object-cover opacity-80"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#040812]/90 via-[#070f21]/60 to-[#040812]/80" />

        {cue.visible ? (
          /* Night Answer / Prompt Projected Card */
          <div className="relative z-20 max-w-5xl w-full bg-[#0d1526]/95 border-2 border-[#d4af7a] rounded-3xl p-10 lg:p-14 shadow-2xl text-center space-y-6">
            {cue.title && (
              <p className="text-2xl lg:text-3xl font-bold text-[#d4af7a] tracking-wide">
                {cue.title}
              </p>
            )}

            {cue.headline && (
              <div
                className={`font-serif-display font-extrabold text-[#ffffff] leading-tight ${
                  isShortHeadline
                    ? 'text-8xl lg:text-[9rem]'
                    : 'text-4xl lg:text-6xl'
                }`}
              >
                {cue.headline}
              </div>
            )}

            {cuePlayers.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                {cuePlayers.map((p) => (
                  <div
                    key={p.id}
                    className="px-6 py-3 rounded-2xl bg-[#1a2742] border-2 border-[#94a3b8]/60 text-3xl lg:text-4xl font-extrabold text-[#f8fafc]"
                  >
                    {p.id}번 {p.name}
                  </div>
                ))}
              </div>
            )}

            {cueRole && (
              <div className="max-w-3xl mx-auto p-6 rounded-2xl bg-[#fbf4e4] text-[#241610] border-2 border-[#8b6b45] space-y-2">
                <div className="flex items-center justify-center gap-3">
                  <RoleIcon
                    iconKey={cueRole.iconKey}
                    className={`w-8 h-8 ${
                      cueRole.alignment === 'good'
                        ? 'text-[#1d4ed8]'
                        : 'text-[#991b1b]'
                    }`}
                  />
                  <span className="font-serif-display text-3xl lg:text-4xl font-extrabold">
                    {cueRole.name}
                  </span>
                  <span className="text-xl font-bold text-[#6e523a]">
                    ({cueRole.teamLabel})
                  </span>
                </div>
                <p className="text-xl lg:text-2xl font-medium leading-relaxed text-[#2a1d15]">
                  {cueRole.ability}
                </p>
              </div>
            )}

            {cueBluffs.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {cueBluffs.map((role) => (
                  <div
                    key={role.id}
                    className="p-5 rounded-2xl bg-[#fbf4e4] text-[#241610] border-2 border-[#8b6b45] space-y-2 text-left"
                  >
                    <div className="flex items-center gap-2">
                      <RoleIcon
                        iconKey={role.iconKey}
                        className="w-6 h-6 text-[#1d4ed8] shrink-0"
                      />
                      <span className="font-serif-display text-2xl font-extrabold">
                        {role.name}
                      </span>
                    </div>
                    <p className="text-base leading-snug text-[#3f2f23]">
                      {role.ability}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {cue.grimoireEntries && cue.grimoireEntries.length > 0 && (
              <div
                className={`grid gap-2.5 text-left ${
                  cue.grimoireEntries.length <= 8
                    ? 'grid-cols-2 sm:grid-cols-4'
                    : cue.grimoireEntries.length <= 12
                      ? 'grid-cols-3 sm:grid-cols-4'
                      : 'grid-cols-4 sm:grid-cols-5'
                }`}
              >
                {cue.grimoireEntries.map((entry) => {
                  const meta = entry.team ? TEAM_META[entry.team] : null;
                  return (
                    <div
                      key={entry.id}
                      className={`p-3 rounded-xl border ${
                        entry.alive
                          ? 'bg-[#131d33] border-[#475569]/70'
                          : 'bg-[#1a0f14] border-red-800/70 opacity-75'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs text-[#94a3b8]">
                        <span className="font-mono-num font-bold">#{entry.id}</span>
                        <span>{entry.alive ? '생존' : '사망'}</span>
                      </div>
                      <div className="text-base font-bold text-white truncate">
                        {entry.name}
                      </div>
                      <div
                        className={`text-sm font-extrabold truncate ${
                          meta?.textColorClass ?? 'text-slate-300'
                        }`}
                      >
                        {entry.roleName}
                      </div>
                      {entry.tokens.length > 0 && (
                        <div className="text-[11px] text-[#f3d4a4] truncate mt-0.5">
                          {entry.tokens.map((t) => t.split('(')[0]).join(', ')}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {cue.detail && (
              <p className="text-2xl lg:text-3xl text-[#e2e8f0] leading-relaxed">
                {cue.detail}
              </p>
            )}
          </div>
        ) : (
          <div className="relative z-10 max-w-5xl text-center space-y-7 px-6">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#0f1d36]/80 border border-[#64748b]/50 mx-auto">
              <Moon className="w-10 h-10 text-[#cbd5e1]" />
            </div>

            <div className="space-y-2">
              <p className="font-serif-display text-2xl lg:text-4xl tracking-[0.2em] text-[#94a3b8]">
                MIDNIGHT IN RAVENWOOD BLUFF
              </p>
              <h1 className="font-serif-display text-7xl lg:text-9xl font-extrabold text-[#f8fafc] tracking-wide">
                NIGHT {state.nightNumber}
              </h1>
            </div>

            <div className="w-56 h-px bg-gradient-to-r from-transparent via-[#94a3b8]/60 to-transparent mx-auto" />

            <p className="font-serif-display text-3xl lg:text-5xl font-semibold text-[#e2e8f0] leading-snug">
              밤이 되었습니다. 모두 눈을 감고 고개를 숙여주세요.
            </p>
          </div>
        )}
      </div>
    );
  }

  // 4. 직업 도감 (선택한 직업 풀 + 악마 블러프 3개, 또는 전체 22개)
  if (state.displayMode === 'roles') {
    const activeIds = new Set<string>([
      ...state.selectedPoolRoleIds,
      ...state.demonBluffRoleIds.filter((id): id is string => Boolean(id)),
    ]);

    const visibleRoles =
      state.showAllRolesInCodex || activeIds.size === 0
        ? TROUBLE_BREWING_ROLES
        : TROUBLE_BREWING_ROLES.filter((r) => activeIds.has(r.id));

    const townsfolk = visibleRoles.filter((r) => r.team === 'townsfolk');
    const outsiders = visibleRoles.filter((r) => r.team === 'outsider');
    const minions = visibleRoles.filter((r) => r.team === 'minion');
    const demons = visibleRoles.filter((r) => r.team === 'demon');

    const isCompactAll = visibleRoles.length > 15;
    const midTownsfolk = Math.ceil(townsfolk.length / 2);

    const renderRoleEntry = (role: RoleDefinition, colorClass: string, titleClass: string) => (
      <div
        key={role.id}
        className={isCompactAll ? 'leading-snug' : 'leading-relaxed'}
      >
        <div className="flex items-center gap-2">
          <RoleIcon
            iconKey={role.iconKey}
            className={`${isCompactAll ? 'w-4 h-4' : 'w-5 h-5'} ${colorClass} shrink-0`}
          />
          <span
            className={`font-serif-display font-extrabold ${titleClass} ${
              isCompactAll ? 'text-base lg:text-lg' : 'text-xl lg:text-2xl'
            }`}
          >
            {role.name}
          </span>
        </div>
        <p
          className={`text-[#2e2017] mt-0.5 ${
            isCompactAll
              ? 'text-xs lg:text-sm leading-snug'
              : 'text-sm lg:text-base leading-relaxed font-medium'
          }`}
        >
          {role.ability}
        </p>
      </div>
    );

    return (
      <div className="relative h-screen w-screen overflow-hidden bg-[#f2e7cf] text-[#2a1d15] flex flex-col p-5 lg:p-7 select-none">
        {!imgErrors.parchment && (
          <img
            src={dayParchmentImg}
            alt="고풍스러운 양피지 배경"
            referrerPolicy="no-referrer"
            onError={() => markImgError('parchment')}
            className="absolute inset-0 w-full h-full object-cover opacity-90"
          />
        )}
        <div className="relative z-10 flex flex-col h-full gap-3">
          <header className="flex items-center justify-between border-b border-[#8b6b45]/45 pb-2.5 px-2">
            <div className="flex items-baseline gap-4">
              <h1 className="font-serif-display text-3xl lg:text-4xl font-extrabold text-[#3d1216]">
                점철되는 혼란 · 이번 판 직업 도감
              </h1>
              <span className="text-base lg:text-lg font-semibold text-[#6b4c35]">
                Blood on the Clocktower ({visibleRoles.length} Characters)
              </span>
            </div>
            <span className="text-base lg:text-lg font-bold text-[#4a3222] font-mono-num">
              마을주민 {townsfolk.length} · 이방인 {outsiders.length} · 하수인{' '}
              {minions.length} · 악마 {demons.length}
            </span>
          </header>

          {/* 4-Column Parchment Grid */}
          <div className="flex-1 grid grid-cols-4 gap-3.5 min-h-0">
            <div className="bg-[#f9f2e2]/86 border border-[#9c7b52]/50 rounded-xl p-4 flex flex-col gap-2 overflow-hidden">
              <h2 className="font-serif-display text-lg lg:text-xl font-extrabold text-[#1d4ed8] border-b border-[#1d4ed8]/25 pb-1.5">
                마을주민 · 선량
              </h2>
              <div className="flex-1 flex flex-col justify-evenly gap-1.5">
                {townsfolk
                  .slice(0, midTownsfolk)
                  .map((r) => renderRoleEntry(r, 'text-[#1d4ed8]', 'text-[#1e293b]'))}
              </div>
            </div>

            <div className="bg-[#f9f2e2]/86 border border-[#9c7b52]/50 rounded-xl p-4 flex flex-col gap-2 overflow-hidden">
              <h2 className="font-serif-display text-lg lg:text-xl font-extrabold text-[#1d4ed8] border-b border-[#1d4ed8]/25 pb-1.5">
                마을주민 · 선량
              </h2>
              <div className="flex-1 flex flex-col justify-evenly gap-1.5">
                {townsfolk
                  .slice(midTownsfolk)
                  .map((r) => renderRoleEntry(r, 'text-[#1d4ed8]', 'text-[#1e293b]'))}
              </div>
            </div>

            <div className="bg-[#f9f2e2]/86 border border-[#9c7b52]/50 rounded-xl p-4 flex flex-col gap-2 overflow-hidden">
              <h2 className="font-serif-display text-lg lg:text-xl font-extrabold text-[#0f766e] border-b border-[#0f766e]/25 pb-1.5">
                이방인 · 선량 ({outsiders.length})
              </h2>
              <div className="flex-1 flex flex-col justify-start gap-4 pt-1">
                {outsiders.length > 0 ? (
                  outsiders.map((r) =>
                    renderRoleEntry(r, 'text-[#0f766e]', 'text-[#134e4a]')
                  )
                ) : (
                  <p className="text-base text-[#6e523a]">포함된 이방인 없음</p>
                )}
              </div>
            </div>

            <div className="bg-[#f9f2e2]/86 border border-[#7f1d1d]/40 rounded-xl p-4 flex flex-col gap-3 overflow-hidden">
              <div>
                <h2 className="font-serif-display text-lg lg:text-xl font-extrabold text-[#b45309] border-b border-[#b45309]/25 pb-1.5">
                  하수인 · 사악 ({minions.length})
                </h2>
                <div className="space-y-3 mt-2.5">
                  {minions.map((r) =>
                    renderRoleEntry(r, 'text-[#b45309]', 'text-[#7c2d12]')
                  )}
                </div>
              </div>

              <div className="mt-auto">
                <h2 className="font-serif-display text-lg lg:text-xl font-extrabold text-[#991b1b] border-b border-[#991b1b]/30 pb-1.5">
                  악마 · 사악 ({demons.length})
                </h2>
                <div className="space-y-2 mt-2.5">
                  {demons.map((role) => (
                    <div
                      key={role.id}
                      className="p-3 rounded-xl bg-[#7f1d1d]/10 border border-[#991b1b]/35"
                    >
                      <div className="flex items-center gap-2">
                        <RoleIcon
                          iconKey={role.iconKey}
                          className="w-5 h-5 text-[#991b1b] shrink-0"
                        />
                        <span className="font-serif-display text-xl lg:text-2xl font-extrabold text-[#7f1d1d]">
                          {role.name}
                        </span>
                      </div>
                      <p className="text-sm lg:text-base leading-relaxed text-[#3a1616] mt-1 font-semibold">
                        {role.ability}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Spotlight Large Popup Card */}
        {spotlightRole && (
          <div className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-center justify-center p-8">
            <div className="max-w-4xl w-full bg-[#fbf4e4] border-4 border-[#8b6b45] rounded-3xl p-12 lg:p-16 shadow-2xl text-center space-y-6">
              <div className="flex justify-center">
                <div
                  className={`w-24 h-24 rounded-full flex items-center justify-center border-2 ${
                    spotlightRole.alignment === 'good'
                      ? 'bg-[#eff6ff] border-[#2563eb] text-[#1d4ed8]'
                      : 'bg-[#fef2f2] border-[#dc2626] text-[#991b1b]'
                  }`}
                >
                  <RoleIcon iconKey={spotlightRole.iconKey} className="w-12 h-12" />
                </div>
              </div>

              <div className="space-y-2">
                <p
                  className={`text-2xl font-bold tracking-wide ${
                    spotlightRole.alignment === 'good'
                      ? 'text-[#1d4ed8]'
                      : 'text-[#991b1b]'
                  }`}
                >
                  {spotlightRole.teamLabel} ·{' '}
                  {TEAM_META[spotlightRole.team].alignmentLabel} (
                  {TEAM_META[spotlightRole.team].english})
                </p>
                <h2 className="font-serif-display text-6xl lg:text-7xl font-extrabold text-[#241610]">
                  {spotlightRole.name}
                </h2>
                <p className="font-serif-display text-2xl text-[#6e523a]">
                  {spotlightRole.englishName}
                </p>
              </div>

              <div className="w-40 h-px bg-[#8b6b45]/50 mx-auto" />

              <p className="text-3xl lg:text-4xl leading-relaxed font-semibold text-[#2c1d15]">
                {spotlightRole.ability}
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }

  // 5. 게임 종료 화면
  if (state.displayMode === 'gameover') {
    const isGoodWin = state.gameOver.winner !== 'evil';
    return (
      <div
        className={`relative h-screen w-screen overflow-hidden flex flex-col justify-center p-8 lg:p-12 select-none ${
          isGoodWin
            ? 'bg-gradient-to-b from-[#17253a] via-[#10192b] to-[#0a0f1c] text-[#f8f3e6]'
            : 'bg-gradient-to-b from-[#2b090d] via-[#190609] to-[#0b0305] text-[#fdf2f2]'
        }`}
      >
        <div className="relative z-10 max-w-6xl w-full mx-auto space-y-8">
          <div className="text-center space-y-4">
            <div
              className={`w-24 h-24 rounded-full mx-auto flex items-center justify-center border-2 ${
                isGoodWin
                  ? 'bg-sky-900/60 border-amber-300 text-amber-200'
                  : 'bg-red-950/80 border-red-500 text-red-300'
              }`}
            >
              {isGoodWin ? (
                <ShieldCheck className="w-12 h-12" />
              ) : (
                <Skull className="w-12 h-12" />
              )}
            </div>

            <p className="font-serif-display text-2xl tracking-[0.25em] uppercase opacity-80">
              {isGoodWin ? 'VICTORY OF THE TOWN' : 'DARKNESS OVER RAVENWOOD BLUFF'}
            </p>
            <h1 className="font-serif-display text-6xl lg:text-8xl font-extrabold">
              {isGoodWin ? '선량한 진영의 승리' : '사악한 진영의 승리'}
            </h1>
            {state.gameOver.reason && (
              <p className="text-2xl lg:text-3xl opacity-90 max-w-4xl mx-auto">
                {state.gameOver.reason}
              </p>
            )}
          </div>

          {state.gameOver.revealRoles && (
            <div className="bg-black/40 border border-white/15 rounded-2xl p-6">
              <h2 className="font-serif-display text-2xl font-bold text-center mb-4 text-[#e7cba3]">
                최종 역할 공개
              </h2>
              <div
                className={`grid gap-3 ${
                  state.playerCount <= 8
                    ? 'grid-cols-2 sm:grid-cols-4'
                    : state.playerCount <= 12
                      ? 'grid-cols-3 sm:grid-cols-4'
                      : 'grid-cols-4 sm:grid-cols-5'
                }`}
              >
                {state.players.map((p) => {
                  const role = p.roleId ? ROLE_BY_ID[p.roleId] : null;
                  const believed =
                    p.roleId === 'drunk' && p.drunkBelievedRoleId
                      ? ROLE_BY_ID[p.drunkBelievedRoleId]
                      : null;
                  const meta = role ? TEAM_META[role.team] : null;
                  return (
                    <div
                      key={p.id}
                      className="p-3.5 rounded-xl bg-black/50 border border-white/15 flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between text-sm opacity-80">
                        <span className="font-mono-num font-bold">#{p.id}</span>
                        <span>{p.alive ? '생존' : '사망'}</span>
                      </div>
                      <div className="text-lg lg:text-xl font-bold truncate">
                        {p.name}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        {role && (
                          <RoleIcon
                            iconKey={role.iconKey}
                            className={`w-5 h-5 shrink-0 ${
                              meta?.textColorClass ?? ''
                            }`}
                          />
                        )}
                        <span
                          className={`text-base lg:text-lg font-extrabold truncate ${
                            meta?.textColorClass ?? 'text-slate-400'
                          }`}
                        >
                          {role ? role.name : '미배정'}
                        </span>
                      </div>
                      {believed && (
                        <span className="text-xs lg:text-sm text-teal-300 truncate">
                          가짜 직업: {believed.name}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 2. 낮(Day N) 마을 광장 화면 (큼직한 폰트 & 선명한 시인성)
  const timerUrgent = effectiveTimer <= 30 && state.timer.running;
  const cardWidthClass =
    state.playerCount <= 10
      ? 'w-[190px] lg:w-[225px] p-3.5'
      : state.playerCount <= 14
        ? 'w-[164px] lg:w-[190px] p-3'
        : 'w-[142px] lg:w-[164px] p-2.5';

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#f2e7cf] text-[#2a1d15] flex flex-col p-5 lg:p-6 select-none">
      {!imgErrors.parchment && (
        <img
          src={dayParchmentImg}
          alt="낮 마을 광장 양피지 배경"
          referrerPolicy="no-referrer"
          onError={() => markImgError('parchment')}
          className="absolute inset-0 w-full h-full object-cover opacity-90"
        />
      )}

      {/* Top HUD */}
      <header className="relative z-20 flex items-center justify-between gap-6 px-5 py-3 bg-[#fbf4e4]/92 border-2 border-[#8b6b45]/60 rounded-2xl shadow-md">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-[#7f1d1d] text-[#fdf6e9] flex items-center justify-center shrink-0">
            <Sun className="w-8 h-8" />
          </div>
          <div>
            <h1 className="font-serif-display text-4xl lg:text-5xl font-extrabold text-[#3d1216] leading-none">
              DAY {state.dayNumber}
            </h1>
            <p className="text-base lg:text-lg font-bold text-[#5e422e] mt-1">
              레이븐스우드 블러프 마을 광장
            </p>
          </div>
        </div>

        {/* Town Counts */}
        <div className="flex items-center gap-8 lg:gap-12">
          <div className="text-center">
            <div className="text-sm lg:text-base font-bold text-[#6e523a]">
              생존자
            </div>
            <div className="font-mono-num text-3xl lg:text-4xl font-extrabold text-[#241610]">
              {aliveCount} / {state.playerCount}명
            </div>
          </div>

          <div className="w-px h-12 bg-[#8b6b45]/45" />

          <div className="text-center">
            <div className="text-sm lg:text-base font-bold text-[#6e523a]">
              처형 필요 과반수
            </div>
            <div className="font-mono-num text-3xl lg:text-4xl font-extrabold text-[#8b1e24]">
              {requiredVotes}표
            </div>
          </div>
        </div>

        {/* Large Discussion Timer */}
        <div
          className={`flex items-center gap-3 px-6 py-2.5 rounded-xl border-2 ${
            timerUrgent
              ? 'bg-[#7f1d1d] border-[#991b1b] text-[#fdf6e9]'
              : 'bg-[#2a1812] border-[#6e523a] text-[#fdf6e9]'
          }`}
        >
          <Clock className="w-7 h-7 shrink-0 text-[#e7cba3]" />
          <span className="font-mono-num text-5xl lg:text-6xl font-extrabold tracking-tight">
            {formatClock(effectiveTimer)}
          </span>
        </div>
      </header>

      {/* Center Circular Seating Arena */}
      <main className="relative z-10 flex-1 min-h-0 flex items-center justify-center mt-2">
        <div className="relative w-full h-full max-w-[1560px] mx-auto">
          <div className="absolute inset-x-[23%] inset-y-[22%] rounded-full border-2 border-dashed border-[#7c5c3b]/40 flex flex-col items-center justify-center text-center px-6 pointer-events-none">
            {state.nomination.active && nominee ? (
              <div className="bg-[#281114]/95 border-2 border-[#d4af7a] rounded-2xl px-10 py-6 text-[#fdf6e9] shadow-2xl space-y-3 max-w-xl">
                <div className="inline-flex items-center gap-2 text-lg font-bold text-[#e7cba3]">
                  <Gavel className="w-6 h-6" />
                  공개 재판 진행 중
                </div>
                <div className="font-serif-display text-3xl lg:text-4xl font-extrabold">
                  {nominator ? `${nominator.id}번 ${nominator.name}` : '지목자'} →{' '}
                  <span className="text-[#fca5a5]">
                    {nominee.id}번 {nominee.name}
                  </span>
                </div>
                <div className="pt-2 flex items-center justify-center gap-4">
                  <span className="text-xl text-[#e7cba3]">현재 득표</span>
                  <span className="font-mono-num text-5xl lg:text-6xl font-extrabold text-[#fef08a]">
                    {state.nomination.votes}
                  </span>
                  <span className="font-mono-num text-xl text-[#cbbba6]">
                    / 과반수 {requiredVotes}표
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="font-serif-display text-3xl lg:text-4xl font-bold text-[#4a2e20]/85">
                  시계탑 광장
                </p>
                <p className="text-base lg:text-xl font-semibold text-[#6e523a]">
                  사망자는 1회 한정 유령 투표권을 사용할 수 있습니다
                </p>
              </div>
            )}
          </div>

          {/* Clockwise Seat Cards */}
          {state.players.map((player, index) => {
            const total = state.players.length;
            const angleRad = (index / total) * 2 * Math.PI - Math.PI / 2;
            const radiusX = 41.5;
            const radiusY = 39;
            const leftPct = 50 + radiusX * Math.cos(angleRad);
            const topPct = 50 + radiusY * Math.sin(angleRad);

            const isNominee =
              state.nomination.active && state.nomination.nomineeId === player.id;

            return (
              <div
                key={player.id}
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-xl border-2 shadow-md transition-transform ${cardWidthClass} ${
                  isNominee
                    ? 'bg-[#7f1d1d] border-[#fef08a] text-[#fdf6e9] ring-4 ring-[#7f1d1d]/35 z-20 scale-105'
                    : player.alive
                      ? 'bg-[#fbf5e6]/95 border-[#8b6b45]/75 text-[#241610] z-10'
                      : 'bg-[#2a1417]/94 border-[#7f1d1d]/85 text-[#f3e5e5] z-10'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`font-mono-num text-base lg:text-lg font-extrabold ${
                      isNominee
                        ? 'text-[#fef08a]'
                        : player.alive
                          ? 'text-[#7f1d1d]'
                          : 'text-red-300'
                    }`}
                  >
                    {player.id}번
                  </span>

                  {player.alive ? (
                    <span className="inline-flex items-center gap-1 text-sm font-bold text-emerald-800">
                      <UserCheck className="w-4 h-4" />
                      생존
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-sm font-bold text-red-300">
                      <Skull className="w-4 h-4" />
                      사망
                    </span>
                  )}
                </div>

                <div
                  className={`mt-1 font-serif-display font-extrabold truncate ${
                    state.playerCount <= 12
                      ? 'text-xl lg:text-2xl'
                      : 'text-lg lg:text-xl'
                  }`}
                >
                  {player.name}
                </div>

                {!player.alive && (
                  <div
                    className={`mt-1 inline-flex items-center gap-1 text-xs lg:text-sm font-bold ${
                      player.ghostVoteUsed ? 'text-stone-400' : 'text-amber-200'
                    }`}
                  >
                    <Vote className="w-4 h-4 shrink-0" />
                    {player.ghostVoteUsed ? '유령표 소진' : '유령표 보유'}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>

      {/* Morning Death Announcement Modal */}
      {state.morningAnnouncement.visible && (
        <div className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-center justify-center p-8">
          <div className="max-w-4xl w-full bg-[#1a0d10] border-2 border-[#d4af7a] rounded-3xl p-12 lg:p-16 text-center space-y-6 shadow-2xl text-[#fdf6e9]">
            <div className="w-24 h-24 rounded-full mx-auto bg-[#7f1d1d] border-2 border-[#e7cba3] flex items-center justify-center">
              {state.morningAnnouncement.deadPlayerIds.length > 0 ? (
                <Skull className="w-12 h-12 text-[#fdf6e9]" />
              ) : (
                <Sun className="w-12 h-12 text-[#fef08a]" />
              )}
            </div>

            <p className="font-serif-display text-2xl tracking-[0.2em] text-[#d4af7a]">
              DAWN OF DAY {state.dayNumber}
            </p>

            {state.morningAnnouncement.deadPlayerIds.length === 0 ? (
              <h2 className="font-serif-display text-5xl lg:text-6xl font-extrabold leading-snug text-[#f8f1e5]">
                지난밤은 평화로웠습니다
                <span className="block text-3xl lg:text-4xl font-semibold text-[#cbbba6] mt-3">
                  (사망자 없음)
                </span>
              </h2>
            ) : (
              <h2 className="font-serif-display text-4xl lg:text-6xl font-extrabold leading-snug text-[#fca5a5]">
                지난밤,{' '}
                {state.morningAnnouncement.deadPlayerIds
                  .map((id) => {
                    const p = state.players.find((pl) => pl.id === id);
                    return `${id}번 ${p?.name ?? ''}`.trim();
                  })
                  .join(', ')}{' '}
                플레이어가 사망한 채 발견되었습니다.
              </h2>
            )}
          </div>
        </div>
      )}

      {/* Dramatic Execution Overlay */}
      {executedPlayer && (
        <div className="fixed inset-0 z-50 bg-[#1a0406]/90 backdrop-blur-sm flex items-center justify-center p-8">
          <div className="max-w-4xl w-full bg-gradient-to-b from-[#3b090e] to-[#1a0407] border-2 border-[#ef4444]/80 rounded-3xl p-12 lg:p-16 text-center space-y-6 shadow-2xl text-[#fdf2f2]">
            <div className="w-24 h-24 rounded-full mx-auto bg-[#7f1d1d] border-2 border-[#fca5a5] flex items-center justify-center shadow-lg">
              <Gavel className="w-12 h-12 text-[#fdf2f2]" />
            </div>

            <p className="font-serif-display text-2xl lg:text-3xl tracking-[0.25em] text-[#fca5a5]">
              EXECUTION CONFIRMED
            </p>

            <h2 className="font-serif-display text-5xl lg:text-7xl font-extrabold leading-tight">
              {executedPlayer.id}번 {executedPlayer.name} 플레이어가 처형되었습니다
            </h2>

            <p className="text-xl lg:text-2xl text-[#fecaca]/85">
              마을의 심판이 집행되었습니다.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
