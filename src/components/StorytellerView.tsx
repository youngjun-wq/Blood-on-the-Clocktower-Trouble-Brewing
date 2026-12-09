import {
  BookOpen,
  Check,
  ExternalLink,
  Eye,
  Megaphone,
  Minus,
  Moon,
  Plus,
  RotateCcw,
  ScrollText,
  Settings,
  ShieldCheck,
  Skull,
  Sun,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { ROLE_BY_ID, TROUBLE_BREWING_ROLES } from '../data/troubleBrewing';
import { useGameSync } from '../hooks/useGameSync';
import { DisplayMode, Player, SoundCueType } from '../types/game';
import { playSoundCue } from '../utils/audio';
import {
  pickUnusedDemonBluffs,
  pickUnusedTownsfolkRole,
  resolveEffectiveDemonBluffs,
  resolveNightDeaths,
} from '../utils/gameLogic';
import {
  buildDefaultPlayers,
  buildDefaultPool,
  createInitialGameState,
} from '../utils/sync';
import { GrimoirePanel } from './GrimoirePanel';
import { NightOrderSidebar } from './NightOrderSidebar';
import { RoleGuidePanel } from './RoleGuidePanel';
import { RoleRevealPanel } from './RoleRevealPanel';
import { SetupPanel } from './SetupPanel';

type WorkspaceTab = 'grimoire' | 'setup' | 'reveal' | 'roles';

export const StorytellerView: React.FC = () => {
  const { state, updateState } = useGameSync('storyteller');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('grimoire');
  const [showResetModal, setShowResetModal] = useState(false);
  const [showMorningModal, setShowMorningModal] = useState(false);
  const [selectedNightDeaths, setSelectedNightDeaths] = useState<number[]>([]);
  const [markSelectedAsDead, setMarkSelectedAsDead] = useState(true);
  const [showGameOverModal, setShowGameOverModal] = useState(false);

  const displayUrl = useMemo(() => {
    if (typeof window === 'undefined') return '#/display';
    return `${window.location.href.split('#')[0]}#/display`;
  }, []);

  const triggerSound = (type: SoundCueType, isMuted: boolean) => {
    playSoundCue(type, isMuted);
  };

  const handleSetDisplayMode = (mode: DisplayMode) => {
    let soundType: SoundCueType | null = null;
    if (mode === 'night') soundType = 'night';
    else if (mode === 'day') soundType = 'day';

    if (soundType) {
      triggerSound(soundType, state.muted);
    }

    updateState((prev) => ({
      ...prev,
      displayMode: mode,
      spotlightRoleId: mode === 'roles' ? prev.spotlightRoleId : null,
      nightCue:
        mode !== 'night' ? { ...prev.nightCue, visible: false } : prev.nightCue,
      nightTab:
        mode === 'night'
          ? prev.nightNumber <= 1
            ? 'first'
            : 'other'
          : prev.nightTab,
      lastSoundEvent: soundType
        ? { type: soundType, timestamp: Date.now() }
        : prev.lastSoundEvent,
    }));
  };

  const handleStepDay = (delta: number) => {
    updateState((prev) => ({
      ...prev,
      dayNumber: Math.max(1, prev.dayNumber + delta),
    }));
  };

  const handleStepNight = (delta: number) => {
    updateState((prev) => {
      const nextNight = Math.max(1, prev.nightNumber + delta);
      return {
        ...prev,
        nightNumber: nextNight,
        nightTab: nextNight <= 1 ? 'first' : 'other',
      };
    });
  };

  const handleToggleMute = () => {
    updateState((prev) => ({
      ...prev,
      muted: !prev.muted,
    }));
  };

  const handleResetGame = (keepNames: boolean) => {
    updateState((prev) => {
      const fresh = createInitialGameState(prev.playerCount);
      if (keepNames) {
        fresh.players = fresh.players.map((p, idx) => ({
          ...p,
          name: prev.players[idx]?.name || p.name,
        }));
      }
      fresh.muted = prev.muted;
      return fresh;
    });
    setShowResetModal(false);
  };

  const handleChangePlayerCount = (count: number) => {
    const clamped = Math.max(5, Math.min(20, count));
    updateState((prev) => {
      const nextPool = buildDefaultPool(clamped);
      const exclude = new Set(nextPool);
      const nextPoolDrunkFake = exclude.has('drunk')
        ? pickUnusedTownsfolkRole(exclude)
        : null;
      if (nextPoolDrunkFake) exclude.add(nextPoolDrunkFake);
      const nextBluffs = pickUnusedDemonBluffs(exclude, 3);
      return {
        ...prev,
        playerCount: clamped,
        players: buildDefaultPlayers(clamped, prev.players),
        selectedPoolRoleIds: nextPool,
        poolDrunkFakeRoleId: nextPoolDrunkFake,
        demonBluffRoleIds: nextBluffs,
      };
    });
  };

  const handleUpdatePlayer = (playerId: number, patch: Partial<Player>) => {
    updateState((prev) => {
      const otherAssigned = new Set<string>();
      prev.players.forEach((p) => {
        if (p.id !== playerId && p.roleId) otherAssigned.add(p.roleId);
      });

      let nextPatch = { ...patch };
      let nextPoolDrunkFake = prev.poolDrunkFakeRoleId;

      if ('roleId' in patch) {
        if (patch.roleId === 'drunk') {
          const existingFake =
            patch.drunkBelievedRoleId ??
            prev.players.find((p) => p.id === playerId)?.drunkBelievedRoleId ??
            prev.poolDrunkFakeRoleId;
          const needsNewFake = !existingFake || otherAssigned.has(existingFake);
          const excludeForFake = new Set<string>([
            ...otherAssigned,
            ...prev.selectedPoolRoleIds,
          ]);
          const autoFake = needsNewFake
            ? pickUnusedTownsfolkRole(excludeForFake)
            : existingFake;
          nextPatch.drunkBelievedRoleId = autoFake;
          nextPoolDrunkFake = autoFake;
        } else {
          nextPatch.drunkBelievedRoleId = null;
        }
      } else if ('drunkBelievedRoleId' in patch) {
        nextPoolDrunkFake = patch.drunkBelievedRoleId ?? null;
      }

      const nextPlayers = prev.players.map((p) =>
        p.id === playerId ? { ...p, ...nextPatch } : p
      );

      // Ensure 3 Demon Bluffs never collide with assigned player roles
      const nextStateSnapshot = {
        ...prev,
        players: nextPlayers,
        poolDrunkFakeRoleId: nextPoolDrunkFake,
      };
      const resolvedBluffs =
        'roleId' in patch || 'drunkBelievedRoleId' in patch
          ? resolveEffectiveDemonBluffs(nextStateSnapshot)
          : prev.demonBluffRoleIds;

      return {
        ...prev,
        players: nextPlayers,
        poolDrunkFakeRoleId: nextPoolDrunkFake,
        demonBluffRoleIds: resolvedBluffs,
      };
    });
  };

  const handleToggleToken = (playerId: number, token: string) => {
    updateState((prev) => ({
      ...prev,
      players: prev.players.map((p) => {
        if (p.id !== playerId) return p;
        const exists = p.tokens.includes(token);
        return {
          ...p,
          tokens: exists
            ? p.tokens.filter((t) => t !== token)
            : [...p.tokens, token],
        };
      }),
    }));
  };

  const handleTogglePendingNightDeath = (playerId: number) => {
    updateState((prev) => {
      const exists = prev.pendingNightDeathIds.includes(playerId);
      return {
        ...prev,
        pendingNightDeathIds: exists
          ? prev.pendingNightDeathIds.filter((id) => id !== playerId)
          : [...prev.pendingNightDeathIds, playerId],
      };
    });
  };

  const handlePublishMorningFromPending = () => {
    triggerSound('day', state.muted);
    updateState((prev) => {
      const { effectiveDeathIds: deaths } = resolveNightDeaths(
        prev.players,
        prev.pendingNightDeathIds
      );
      const nextDay = Math.max(prev.dayNumber, prev.nightNumber);
      return {
        ...prev,
        displayMode: 'day',
        dayNumber: nextDay,
        nightCue: { ...prev.nightCue, visible: false },
        players: prev.players.map((p) => {
          const cleanedTokens = p.tokens.filter(
            (tk) => tk !== '보호됨(수도승)'
          );
          const diedTonight = deaths.includes(p.id);
          return {
            ...p,
            alive: diedTonight ? false : p.alive,
            tokens: cleanedTokens,
          };
        }),
        pendingNightDeathIds: [],
        morningAnnouncement: {
          visible: true,
          deadPlayerIds: deaths,
          timestamp: Date.now(),
        },
        lastSoundEvent: {
          type: 'day',
          timestamp: Date.now(),
        },
      };
    });
  };

  const handleTogglePoolRole = (roleId: string) => {
    updateState((prev) => {
      const exists = prev.selectedPoolRoleIds.includes(roleId);
      const nextPool = exists
        ? prev.selectedPoolRoleIds.filter((id) => id !== roleId)
        : [...prev.selectedPoolRoleIds, roleId];

      const poolSet = new Set(nextPool);
      let nextDrunkFake = prev.poolDrunkFakeRoleId;

      if (roleId === 'drunk') {
        if (!exists) {
          // 주정뱅이 추가 시 미사용 마을주민 1개 자동 선택
          if (!nextDrunkFake || poolSet.has(nextDrunkFake)) {
            nextDrunkFake = pickUnusedTownsfolkRole(poolSet);
          }
        } else {
          nextDrunkFake = null;
        }
      } else if (poolSet.has('drunk') && (!nextDrunkFake || poolSet.has(nextDrunkFake))) {
        nextDrunkFake = pickUnusedTownsfolkRole(poolSet);
      }

      // 풀과 겹치지 않는 블러프 3개 유지/보충
      const excludeForBluff = new Set<string>(nextPool);
      if (nextDrunkFake) excludeForBluff.add(nextDrunkFake);
      const validBluffs = prev.demonBluffRoleIds.filter(
        (id): id is string =>
          Boolean(id) && id !== 'drunk' && !excludeForBluff.has(id!)
      );
      const uniqueBluffs = Array.from(new Set(validBluffs)).slice(0, 3);
      let nextBluffs: (string | null)[] = uniqueBluffs;
      if (uniqueBluffs.length < 3) {
        const bluffExclude = new Set<string>([
          ...excludeForBluff,
          ...uniqueBluffs,
        ]);
        const extras = pickUnusedDemonBluffs(
          bluffExclude,
          3 - uniqueBluffs.length
        );
        nextBluffs = [...uniqueBluffs, ...extras];
      }

      return {
        ...prev,
        selectedPoolRoleIds: nextPool,
        poolDrunkFakeRoleId: nextDrunkFake,
        demonBluffRoleIds: nextBluffs,
      };
    });
  };

  const handleRandomAssignRoles = () => {
    updateState((prev) => {
      const pool = [...prev.selectedPoolRoleIds];
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      const assignedRoleIds = new Set(
        pool.slice(0, prev.players.length)
      );

      let nextDrunkFake = prev.poolDrunkFakeRoleId;
      if (assignedRoleIds.has('drunk')) {
        if (!nextDrunkFake || assignedRoleIds.has(nextDrunkFake)) {
          nextDrunkFake = pickUnusedTownsfolkRole(assignedRoleIds);
        }
      }

      const nextPlayers = prev.players.map((p, idx) => {
        const assigned = pool[idx] ?? null;
        return {
          ...p,
          roleId: assigned,
          drunkBelievedRoleId: assigned === 'drunk' ? nextDrunkFake : null,
        };
      });

      const bluffExclude = new Set<string>(assignedRoleIds);
      if (assignedRoleIds.has('drunk') && nextDrunkFake) {
        bluffExclude.add(nextDrunkFake);
      }
      const nextBluffs = pickUnusedDemonBluffs(bluffExclude, 3);

      return {
        ...prev,
        players: nextPlayers,
        poolDrunkFakeRoleId: nextDrunkFake,
        demonBluffRoleIds: nextBluffs,
      };
    });
  };

  const handleSetTimerDuration = (seconds: number) => {
    updateState((prev) => ({
      ...prev,
      timer: {
        durationSeconds: seconds,
        remainingSeconds: seconds,
        running: false,
        lastTickAt: null,
      },
    }));
  };

  const handleToggleTimerRun = () => {
    const now = Date.now();
    updateState((prev) => {
      if (prev.timer.running) {
        const elapsed = prev.timer.lastTickAt
          ? Math.floor((now - prev.timer.lastTickAt) / 1000)
          : 0;
        return {
          ...prev,
          timer: {
            ...prev.timer,
            remainingSeconds: Math.max(0, prev.timer.remainingSeconds - elapsed),
            running: false,
            lastTickAt: null,
          },
        };
      }
      return {
        ...prev,
        timer: {
          ...prev.timer,
          running: true,
          lastTickAt: now,
        },
      };
    });
  };

  const handleResetTimer = () => {
    updateState((prev) => ({
      ...prev,
      timer: {
        ...prev.timer,
        remainingSeconds: prev.timer.durationSeconds,
        running: false,
        lastTickAt: null,
      },
    }));
  };

  const handleConfirmExecution = () => {
    const nomineeId = state.nomination.nomineeId;
    if (!nomineeId) return;
    triggerSound('execution', state.muted);

    updateState((prev) => ({
      ...prev,
      displayMode: 'day',
      players: prev.players.map((p) => {
        const withoutOldExecuted = p.tokens.filter(
          (tk) => tk !== '오늘 처형됨'
        );
        if (p.id === nomineeId) {
          return {
            ...p,
            alive: false,
            tokens: [...withoutOldExecuted, '오늘 처형됨'],
          };
        }
        return {
          ...p,
          tokens: withoutOldExecuted,
        };
      }),
      nomination: {
        ...prev.nomination,
        active: false,
        executedPlayerId: nomineeId,
        executionTimestamp: Date.now(),
      },
      lastSoundEvent: {
        type: 'execution',
        timestamp: Date.now(),
      },
    }));
  };

  const handleOpenMorningModal = () => {
    const { effectiveDeathIds } = resolveNightDeaths(
      state.players,
      state.pendingNightDeathIds
    );
    setSelectedNightDeaths(effectiveDeathIds);
    setMarkSelectedAsDead(true);
    setShowMorningModal(true);
  };

  const handlePublishMorningAnnouncement = () => {
    triggerSound('day', state.muted);
    updateState((prev) => ({
      ...prev,
      displayMode: 'day',
      dayNumber: Math.max(prev.dayNumber, prev.nightNumber),
      nightCue: { ...prev.nightCue, visible: false },
      players: prev.players.map((p) => {
        const cleanedTokens = p.tokens.filter(
          (tk) => tk !== '보호됨(수도승)'
        );
        const diedTonight =
          markSelectedAsDead && selectedNightDeaths.includes(p.id);
        return {
          ...p,
          alive: diedTonight ? false : p.alive,
          tokens: cleanedTokens,
        };
      }),
      pendingNightDeathIds: [],
      morningAnnouncement: {
        visible: true,
        deadPlayerIds: [...selectedNightDeaths].sort((a, b) => a - b),
        timestamp: Date.now(),
      },
      lastSoundEvent: {
        type: 'day',
        timestamp: Date.now(),
      },
    }));
    setShowMorningModal(false);
  };

  const handleDismissMorningAnnouncement = () => {
    updateState((prev) => ({
      ...prev,
      morningAnnouncement: {
        ...prev.morningAnnouncement,
        visible: false,
      },
    }));
  };

  const handleSpotlightRole = (roleId: string | null) => {
    updateState((prev) => ({
      ...prev,
      displayMode: roleId ? 'roles' : prev.displayMode,
      spotlightRoleId: roleId,
    }));
  };

  const spotlightRole = state.spotlightRoleId
    ? ROLE_BY_ID[state.spotlightRoleId]
    : null;

  const modeLabels: Record<DisplayMode, string> = {
    invitation: '오프닝 초대장',
    role_reveal: '초기 직업 확인',
    day: `낮 (Day ${state.dayNumber})`,
    night: `밤 (Night ${state.nightNumber})`,
    roles: '직업 도감',
    gameover: '게임 종료',
  };

  return (
    <div className="min-h-screen bg-[#110a0c] text-[#f3ece0] flex flex-col">
      {/* Top Bar */}
      <header className="px-5 py-3.5 bg-[#190f12] border-b border-[#3d262b] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <ScrollText className="w-5 h-5 text-[#d4af7a] shrink-0" />
          <h1 className="font-serif-display text-lg sm:text-xl font-bold text-[#f8f1e5] whitespace-nowrap truncate">
            점철되는 혼란 · 스토리텔러 그리모어
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleToggleMute}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
              state.muted
                ? 'bg-[#120b0d] border-[#462c32] text-[#a89885]'
                : 'bg-[#26161b] border-[#5b3b42] text-[#f3ece0] hover:border-[#d4af7a]'
            }`}
          >
            {state.muted ? (
              <>
                <VolumeX className="w-3.5 h-3.5 text-red-400" /> 효과음 꺼짐
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[#d4af7a]" /> 효과음 켜짐
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowResetModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-[#120b0d] hover:bg-[#241519] border border-[#462c32] text-[#cbbba6] hover:text-[#f8f1e5] transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            새 게임 초기화
          </button>

          <a
            href={displayUrl}
            target="botc_presentation_display"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-lg bg-[#8b1e24] hover:bg-[#a3242b] text-[#fdf8f0] border border-[#b8323a] transition-colors whitespace-nowrap shadow-sm"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            프레젠테이션 화면 새 창으로 열기
          </a>
        </div>
      </header>

      {/* 앞 화면 제어 바 */}
      <div className="px-5 py-3 bg-[#160d10] border-b border-[#341f24] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[#d4af7a] mr-1 whitespace-nowrap">
            앞 화면 제어:
          </span>

          <button
            type="button"
            onClick={() => handleSetDisplayMode('invitation')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
              state.displayMode === 'invitation'
                ? 'bg-[#7f1d1d] border-[#d4af7a] text-white'
                : 'bg-[#1e1215] border-[#3d262b] text-[#cbbba6] hover:text-white'
            }`}
          >
            오프닝 초대장
          </button>

          <button
            type="button"
            onClick={() => {
              handleSetDisplayMode('role_reveal');
              setActiveTab('reveal');
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
              state.displayMode === 'role_reveal'
                ? 'bg-[#7f1d1d] border-[#d4af7a] text-white'
                : 'bg-[#1e1215] border-[#3d262b] text-[#cbbba6] hover:text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            초기 직업 확인
          </button>

          <div className="inline-flex items-center rounded-lg border overflow-hidden border-[#3d262b] bg-[#1e1215]">
            <button
              type="button"
              onClick={() => handleStepNight(-1)}
              className="px-2 py-1.5 text-[#a89885] hover:text-white hover:bg-[#2a181c]"
              aria-label="밤 일차 감소"
            >
              <Minus className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => handleSetDisplayMode('night')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                state.displayMode === 'night'
                  ? 'bg-[#1e3a5f] text-white'
                  : 'text-[#f3ece0] hover:bg-[#2a181c]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              밤 (Night {state.nightNumber})
            </button>
            <button
              type="button"
              onClick={() => handleStepNight(1)}
              className="px-2 py-1.5 text-[#a89885] hover:text-white hover:bg-[#2a181c]"
              aria-label="밤 일차 증가"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          <div className="inline-flex items-center rounded-lg border overflow-hidden border-[#3d262b] bg-[#1e1215]">
            <button
              type="button"
              onClick={() => handleStepDay(-1)}
              className="px-2 py-1.5 text-[#a89885] hover:text-white hover:bg-[#2a181c]"
              aria-label="일차 감소"
            >
              <Minus className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => handleSetDisplayMode('day')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                state.displayMode === 'day'
                  ? 'bg-[#b45309] text-white'
                  : 'text-[#f3ece0] hover:bg-[#2a181c]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              낮 (Day {state.dayNumber})
            </button>
            <button
              type="button"
              onClick={() => handleStepDay(1)}
              className="px-2 py-1.5 text-[#a89885] hover:text-white hover:bg-[#2a181c]"
              aria-label="일차 증가"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleSetDisplayMode('roles')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
              state.displayMode === 'roles'
                ? 'bg-[#7f1d1d] border-[#d4af7a] text-white'
                : 'bg-[#1e1215] border-[#3d262b] text-[#cbbba6] hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            직업 도감
          </button>

          <button
            type="button"
            onClick={() => setShowGameOverModal(true)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
              state.displayMode === 'gameover'
                ? 'bg-[#7f1d1d] border-[#d4af7a] text-white'
                : 'bg-[#1e1215] border-[#3d262b] text-[#cbbba6] hover:text-white'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            게임 종료
          </button>
        </div>

        {/* Contextual Display Action Triggers */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleOpenMorningModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#2a1a12] hover:bg-[#3a2419] border border-[#8b5e34]/70 text-[#f3d4a4] transition-colors whitespace-nowrap"
          >
            <Megaphone className="w-3.5 h-3.5" />
            밤사이 사망자 발표
            {(() => {
              const { effectiveDeathIds } = resolveNightDeaths(
                state.players,
                state.pendingNightDeathIds
              );
              return effectiveDeathIds.length > 0
                ? ` (${effectiveDeathIds.length}명 예정)`
                : '';
            })()}
          </button>

          {state.morningAnnouncement.visible && (
            <button
              type="button"
              onClick={handleDismissMorningAnnouncement}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg bg-[#241418] hover:bg-[#341c22] border border-[#5b3b42] text-[#e7cba3] whitespace-nowrap"
            >
              <X className="w-3.5 h-3.5" />
              사망자 안내 닫기
            </button>
          )}

          {spotlightRole && (
            <button
              type="button"
              onClick={() => handleSpotlightRole(null)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-[#381a22] border border-[#d4af7a] text-[#fdf8f0] whitespace-nowrap"
            >
              스포트라이트: {spotlightRole.name}
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          <span className="text-xs text-[#a89885] ml-1 whitespace-nowrap">
            현재 송출:{' '}
            <strong className="text-[#f3ece0]">
              {modeLabels[state.displayMode]}
            </strong>
          </span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 max-w-[1680px] w-full mx-auto p-4 lg:p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <main className="lg:col-span-8 xl:col-span-9 space-y-4">
          {/* Workspace Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#1a1013] border border-[#3d262b] rounded-xl">
              <button
                type="button"
                onClick={() => setActiveTab('grimoire')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'grimoire'
                    ? 'bg-[#7f1d1d] text-[#fdf8f0]'
                    : 'text-[#cbbba6] hover:text-white'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                그리모어 (좌석표 · 토큰)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('setup')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'setup'
                    ? 'bg-[#7f1d1d] text-[#fdf8f0]'
                    : 'text-[#cbbba6] hover:text-white'
                }`}
              >
                <Settings className="w-3.5 h-3.5" />
                게임 세팅 & 직업 배정
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('reveal')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'reveal'
                    ? 'bg-[#7f1d1d] text-[#fdf8f0]'
                    : 'text-[#cbbba6] hover:text-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                초기 직업 공개 (1인씩)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('roles')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                  activeTab === 'roles'
                    ? 'bg-[#7f1d1d] text-[#fdf8f0]'
                    : 'text-[#cbbba6] hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                직업 도감 & 스포트라이트
              </button>
            </div>

            <div className="text-xs text-[#a89885] font-mono-num">
              총 {state.playerCount}명 · 생존{' '}
              {state.players.filter((p) => p.alive).length}명 · 사망{' '}
              {state.players.filter((p) => !p.alive).length}명
            </div>
          </div>

          {activeTab === 'grimoire' && (
            <GrimoirePanel
              state={state}
              onUpdatePlayer={handleUpdatePlayer}
              onToggleToken={handleToggleToken}
              onTogglePendingNightDeath={handleTogglePendingNightDeath}
              onPublishMorningFromPending={handlePublishMorningFromPending}
              onSetTimerDuration={handleSetTimerDuration}
              onToggleTimerRun={handleToggleTimerRun}
              onResetTimer={handleResetTimer}
              onUpdateNomination={(patch) =>
                updateState((prev) => ({
                  ...prev,
                  nomination: { ...prev.nomination, ...patch },
                }))
              }
              onConfirmExecution={handleConfirmExecution}
              onClearExecutionBanner={() =>
                updateState((prev) => ({
                  ...prev,
                  nomination: {
                    ...prev.nomination,
                    executedPlayerId: null,
                    executionTimestamp: null,
                  },
                }))
              }
              onGoToSetup={() => setActiveTab('setup')}
            />
          )}

          {activeTab === 'setup' && (
            <SetupPanel
              state={state}
              onChangePlayerCount={handleChangePlayerCount}
              onUpdatePlayerName={(id, name) =>
                handleUpdatePlayer(id, { name })
              }
              onTogglePoolRole={handleTogglePoolRole}
              onApplyRecommendedPool={() =>
                updateState((prev) => {
                  const nextPool = buildDefaultPool(prev.playerCount);
                  const exclude = new Set(nextPool);
                  const nextDrunkFake = exclude.has('drunk')
                    ? pickUnusedTownsfolkRole(exclude)
                    : null;
                  if (nextDrunkFake) exclude.add(nextDrunkFake);
                  const nextBluffs = pickUnusedDemonBluffs(exclude, 3);
                  return {
                    ...prev,
                    selectedPoolRoleIds: nextPool,
                    poolDrunkFakeRoleId: nextDrunkFake,
                    demonBluffRoleIds: nextBluffs,
                  };
                })
              }
              onClearPool={() =>
                updateState((prev) => ({
                  ...prev,
                  selectedPoolRoleIds: [],
                  poolDrunkFakeRoleId: null,
                }))
              }
              onRandomAssignRoles={handleRandomAssignRoles}
              onAutoPickBluffs={() =>
                updateState((prev) => {
                  const exclude = new Set<string>();
                  prev.players.forEach((p) => {
                    if (p.roleId) exclude.add(p.roleId);
                    if (p.roleId === 'drunk' && p.drunkBelievedRoleId) {
                      exclude.add(p.drunkBelievedRoleId);
                    }
                  });
                  if (exclude.size === 0) {
                    prev.selectedPoolRoleIds.forEach((id) => exclude.add(id));
                    if (prev.poolDrunkFakeRoleId) {
                      exclude.add(prev.poolDrunkFakeRoleId);
                    }
                  }
                  return {
                    ...prev,
                    demonBluffRoleIds: pickUnusedDemonBluffs(exclude, 3),
                  };
                })
              }
              onSetPoolDrunkFakeRole={(roleId) =>
                updateState((prev) => ({
                  ...prev,
                  poolDrunkFakeRoleId: roleId,
                }))
              }
              onAutoPickPoolDrunkFakeRole={() =>
                updateState((prev) => {
                  const exclude = new Set<string>([
                    ...prev.selectedPoolRoleIds,
                    ...prev.players
                      .map((p) => p.roleId)
                      .filter((id): id is string => Boolean(id)),
                  ]);
                  const picked = pickUnusedTownsfolkRole(exclude);
                  return {
                    ...prev,
                    poolDrunkFakeRoleId: picked,
                    players: prev.players.map((p) =>
                      p.roleId === 'drunk'
                        ? { ...p, drunkBelievedRoleId: picked }
                        : p
                    ),
                  };
                })
              }
              onAssignPlayerRole={(id, roleId) =>
                handleUpdatePlayer(id, {
                  roleId,
                  drunkBelievedRoleId:
                    roleId === 'drunk'
                      ? state.players.find((p) => p.id === id)
                          ?.drunkBelievedRoleId ?? null
                      : null,
                })
              }
              onAssignDrunkBelieved={(id, roleId) =>
                handleUpdatePlayer(id, { drunkBelievedRoleId: roleId })
              }
              onSetDemonBluff={(slotIdx, roleId) =>
                updateState((prev) => {
                  const next = [...prev.demonBluffRoleIds];
                  next[slotIdx] = roleId;
                  return { ...prev, demonBluffRoleIds: next };
                })
              }
            />
          )}

          {activeTab === 'reveal' && (
            <RoleRevealPanel
              state={state}
              onUpdateRoleReveal={(patch) =>
                updateState((prev) => ({
                  ...prev,
                  roleReveal: { ...prev.roleReveal, ...patch },
                }))
              }
              onActivateRevealDisplay={() =>
                updateState((prev) => ({
                  ...prev,
                  displayMode: 'role_reveal',
                }))
              }
              onExitToInvitation={() => handleSetDisplayMode('invitation')}
            />
          )}

          {activeTab === 'roles' && (
            <RoleGuidePanel
              state={state}
              onToggleCodexFilter={(showAll) =>
                updateState((prev) => ({
                  ...prev,
                  showAllRolesInCodex: showAll,
                }))
              }
              onSpotlightRole={handleSpotlightRole}
              onOpenRolesOverview={() => handleSetDisplayMode('roles')}
            />
          )}
        </main>

        {/* Right Sidebar: Night Progress + Night Order Checklist */}
        <div className="lg:col-span-4 xl:col-span-3 lg:sticky lg:top-4 lg:h-[calc(100vh-145px)]">
          <NightOrderSidebar
            state={state}
            onChangeNightTab={(tab) =>
              updateState((prev) => ({ ...prev, nightTab: tab }))
            }
            onToggleStep={(key, forceValue) =>
              updateState((prev) => ({
                ...prev,
                nightChecklistDone: {
                  ...prev.nightChecklistDone,
                  [key]:
                    forceValue !== undefined
                      ? forceValue
                      : !prev.nightChecklistDone[key],
                },
              }))
            }
            onResetChecklist={() =>
              updateState((prev) => ({
                ...prev,
                nightChecklistDone: {},
              }))
            }
            onAssignExclusiveToken={(playerId, token) =>
              updateState((prev) => ({
                ...prev,
                players: prev.players.map((p) => {
                  const cleaned = p.tokens.filter((t) => t !== token);
                  return p.id === playerId
                    ? { ...p, tokens: [...cleaned, token] }
                    : { ...p, tokens: cleaned };
                }),
              }))
            }
            onPromoteToImp={(playerId) =>
              updateState((prev) => ({
                ...prev,
                players: prev.players.map((p) =>
                  p.id === playerId ? { ...p, roleId: 'imp' } : p
                ),
              }))
            }
            onTogglePendingNightDeath={handleTogglePendingNightDeath}
            onClearPendingNightDeaths={() =>
              updateState((prev) => ({ ...prev, pendingNightDeathIds: [] }))
            }
            onPublishMorningFromPending={handlePublishMorningFromPending}
            onUpdateNightCue={(patch) =>
              updateState((prev) => ({
                ...prev,
                nightCue: { ...prev.nightCue, ...patch },
              }))
            }
            onClearNightCue={() =>
              updateState((prev) => ({
                ...prev,
                nightCue: {
                  ...prev.nightCue,
                  visible: false,
                  headline: '',
                  detail: '',
                  roleId: null,
                  playerIds: [],
                  bluffRoleIds: [],
                  grimoireEntries: undefined,
                },
              }))
            }
            onEnsureNightDisplay={() => {
              if (state.displayMode !== 'night') {
                handleSetDisplayMode('night');
              }
            }}
          />
        </div>
      </div>

      {/* Modal 1: 밤사이 사망자 발표 */}
      {showMorningModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#1a1013] border border-[#5b3b42] rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-display text-xl font-bold text-[#f8f1e5]">
                밤사이 사망자 발표
              </h3>
              <button
                type="button"
                onClick={() => setShowMorningModal(false)}
                className="p-1.5 rounded-lg text-[#a89885] hover:text-white hover:bg-[#2b1a1f]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#cbbba6]">
              지난밤 사망한 플레이어를 선택하세요 (임프 지목으로 지정된 예정자가 자동 선택됩니다). 아무도 선택하지 않고 발표하면{' '}
              <strong className="text-[#f3ece0]">"지난밤은 평화로웠습니다(사망자 없음)"</strong>
              안내 모달이 앞 화면에 표시됩니다.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-64 overflow-y-auto grimoire-scroll p-1">
              {state.players.map((p) => {
                const picked = selectedNightDeaths.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() =>
                      setSelectedNightDeaths((prev) =>
                        picked ? prev.filter((id) => id !== p.id) : [...prev, p.id]
                      )
                    }
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs transition-colors ${
                      picked
                        ? 'bg-[#7f1d1d] border-[#d4af7a] text-white font-bold'
                        : 'bg-[#120b0d] border-[#362226] text-[#cbbba6] hover:border-[#6e4a52]'
                    }`}
                  >
                    <span className="truncate">
                      #{p.id} {p.name}
                    </span>
                    {picked && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>

            <label className="flex items-center gap-2 text-xs text-[#cbbba6] cursor-pointer">
              <input
                type="checkbox"
                checked={markSelectedAsDead}
                onChange={(e) => setMarkSelectedAsDead(e.target.checked)}
                className="rounded border-[#4a2e35] bg-[#120b0d]"
              />
              선택한 플레이어를 그리모어에서도 자동으로 사망 상태 처리
            </label>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#2f1d22]">
              <button
                type="button"
                onClick={() => setShowMorningModal(false)}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#120b0d] text-[#cbbba6] border border-[#3d262b] hover:text-white"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handlePublishMorningAnnouncement}
                className="px-4 py-2 text-xs font-bold rounded-lg bg-[#8b1e24] hover:bg-[#a3242b] text-white"
              >
                {selectedNightDeaths.length === 0
                  ? '사망자 없음 발표 (낮 전환)'
                  : `${selectedNightDeaths.length}명 사망 발표 (낮 전환)`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: 게임 종료 */}
      {showGameOverModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#1a1013] border border-[#5b3b42] rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-display text-xl font-bold text-[#f8f1e5]">
                게임 종료 화면 설정
              </h3>
              <button
                type="button"
                onClick={() => setShowGameOverModal(false)}
                className="p-1.5 rounded-lg text-[#a89885] hover:text-white hover:bg-[#2b1a1f]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  updateState((prev) => ({
                    ...prev,
                    displayMode: 'gameover',
                    gameOver: {
                      ...prev.gameOver,
                      winner: 'good',
                    },
                  }))
                }
                className={`p-4 rounded-xl border text-center space-y-1.5 transition-colors ${
                  state.gameOver.winner === 'good'
                    ? 'bg-sky-950/70 border-sky-400 text-sky-100'
                    : 'bg-[#120b0d] border-[#3d262b] text-[#cbbba6] hover:border-sky-700'
                }`}
              >
                <ShieldCheck className="w-6 h-6 mx-auto text-sky-400" />
                <div className="text-sm font-bold">선량한 진영 승리</div>
              </button>

              <button
                type="button"
                onClick={() =>
                  updateState((prev) => ({
                    ...prev,
                    displayMode: 'gameover',
                    gameOver: {
                      ...prev.gameOver,
                      winner: 'evil',
                    },
                  }))
                }
                className={`p-4 rounded-xl border text-center space-y-1.5 transition-colors ${
                  state.gameOver.winner === 'evil'
                    ? 'bg-red-950/70 border-red-400 text-red-100'
                    : 'bg-[#120b0d] border-[#3d262b] text-[#cbbba6] hover:border-red-700'
                }`}
              >
                <Skull className="w-6 h-6 mx-auto text-red-400" />
                <div className="text-sm font-bold">사악한 진영 승리</div>
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs text-[#cbbba6]">
                승리 사유 문구 (선택)
              </label>
              <input
                type="text"
                value={state.gameOver.reason}
                onChange={(e) =>
                  updateState((prev) => ({
                    ...prev,
                    gameOver: { ...prev.gameOver, reason: e.target.value },
                  }))
                }
                placeholder="예: 악마 임프가 처형되었습니다 / 단 두 명만 생존하여 악마가 승리했습니다"
                className="w-full px-3 py-2 text-xs rounded-lg bg-[#120b0d] border border-[#3d262b] text-[#f3ece0]"
              />
            </div>

            <label className="flex items-center justify-between p-3 rounded-lg bg-[#120b0d] border border-[#3d262b] cursor-pointer">
              <span className="text-xs font-semibold text-[#f3ece0]">
                앞 화면에 최종 전체 직업 공개
              </span>
              <input
                type="checkbox"
                checked={state.gameOver.revealRoles}
                onChange={(e) =>
                  updateState((prev) => ({
                    ...prev,
                    displayMode: 'gameover',
                    gameOver: {
                      ...prev.gameOver,
                      revealRoles: e.target.checked,
                    },
                  }))
                }
                className="w-4 h-4 rounded border-[#4a2e35]"
              />
            </label>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowGameOverModal(false)}
                className="px-4 py-2 text-xs font-bold rounded-lg bg-[#7f1d1d] hover:bg-[#991b1b] text-white"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 3: 새 게임 초기화 확인 */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#1a1013] border border-[#5b3b42] rounded-2xl p-6 space-y-4 shadow-2xl">
            <h3 className="font-serif-display text-xl font-bold text-[#f8f1e5]">
              새 게임 초기화
            </h3>
            <p className="text-xs leading-relaxed text-[#cbbba6]">
              현재 배정된 직업, 토큰, 메모, 일차, 재판 기록이 모두 초기화되고 앞 화면이 오프닝 초대장으로 돌아갑니다.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#120b0d] text-[#cbbba6] border border-[#3d262b] hover:text-white"
              >
                취소
              </button>
              <button
                type="button"
                onClick={() => handleResetGame(true)}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#2a171c] hover:bg-[#3a2027] text-[#f8f1e5] border border-[#6e4a52]"
              >
                플레이어 이름은 유지하고 초기화
              </button>
              <button
                type="button"
                onClick={() => handleResetGame(false)}
                className="px-4 py-2 text-xs font-bold rounded-lg bg-[#991b1b] hover:bg-[#b91c1c] text-white"
              >
                전체 초기화
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
