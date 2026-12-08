import { Eraser, Send, Sparkles, X } from 'lucide-react';
import React, { useState } from 'react';
import { ROLE_BY_ID, TROUBLE_BREWING_ROLES } from '../data/troubleBrewing';
import { GameState, NightCueState } from '../types/game';

interface NightCuePanelProps {
  state: GameState;
  onUpdateNightCue: (patch: Partial<NightCueState>) => void;
  onClearNightCue: () => void;
  onEnsureNightDisplay: () => void;
}

const TITLE_PRESETS = [
  '안내',
  '요리사 결과',
  '공감능력자 결과',
  '점쟁이 결과',
  '세탁부 정보',
  '사서 정보',
  '조사관 정보',
  '장의사 결과',
  '레이븐키퍼 결과',
  '악마 블러프',
];

export const NightCuePanel: React.FC<NightCuePanelProps> = ({
  state,
  onUpdateNightCue,
  onClearNightCue,
  onEnsureNightDisplay,
}) => {
  const [title, setTitle] = useState<string>(state.nightCue.title || '정보 안내');
  const [headline, setHeadline] = useState<string>(state.nightCue.headline || '');
  const [detail, setDetail] = useState<string>(state.nightCue.detail || '');
  const [selectedRoleId, setSelectedRoleId] = useState<string>(
    state.nightCue.roleId || ''
  );
  const [selectedPlayerIds, setSelectedPlayerIds] = useState<number[]>(
    state.nightCue.playerIds || []
  );

  const castCue = (override?: Partial<NightCueState>) => {
    onEnsureNightDisplay();
    onUpdateNightCue({
      visible: true,
      title: override?.title ?? title,
      headline: override?.headline ?? headline,
      detail: override?.detail ?? detail,
      roleId:
        override?.roleId !== undefined
          ? override.roleId
          : selectedRoleId || null,
      playerIds: override?.playerIds ?? selectedPlayerIds,
      bluffRoleIds: override?.bluffRoleIds ?? [],
    });
  };

  const quickCastValue = (val: string, customTitle?: string) => {
    const nextTitle = customTitle ?? title;
    setHeadline(val);
    if (customTitle) setTitle(customTitle);
    castCue({
      title: nextTitle,
      headline: val,
      detail: '',
      roleId: selectedRoleId || null,
      playerIds: selectedPlayerIds,
      bluffRoleIds: [],
    });
  };

  const quickCastBluffs = () => {
    const bluffIds = state.demonBluffRoleIds.filter((id): id is string =>
      Boolean(id)
    );
    setTitle('악마 블러프 (사용되지 않은 직업 3개)');
    setHeadline(
      bluffIds.length > 0
        ? bluffIds.map((id) => ROLE_BY_ID[id]?.name ?? id).join(' · ')
        : '블러프 미지정'
    );
    setDetail('');
    castCue({
      title: '악마 블러프 (게임에 없는 선량한 직업)',
      headline: '아래 3개 직업을 블러프로 사용하세요',
      detail: '',
      roleId: null,
      playerIds: [],
      bluffRoleIds: bluffIds,
    });
  };

  const togglePlayer = (id: number) => {
    setSelectedPlayerIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    castCue();
  };

  return (
    <div className="bg-[#140c10] border border-[#4a323b] rounded-xl p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#d4af7a]" />
          <span className="text-xs font-bold text-[#f8f1e5]">
            밤 화면 응답 송출 (앞 화면 표시)
          </span>
        </div>
        {state.nightCue.visible && (
          <button
            type="button"
            onClick={() => {
              onClearNightCue();
              setHeadline('');
              setDetail('');
              setSelectedRoleId('');
              setSelectedPlayerIds([]);
            }}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-bold rounded bg-[#7f1d1d] hover:bg-[#991b1b] text-white transition-colors"
          >
            <X className="w-3 h-3" />
            밤 화면 지우기
          </button>
        )}
      </div>

      {/* Quick Title Presets */}
      <div className="flex flex-wrap gap-1">
        {TITLE_PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => setTitle(preset)}
            className={`px-2 py-0.5 text-[11px] rounded border transition-colors ${
              title === preset
                ? 'bg-[#3d2329] border-[#d4af7a] text-[#fdf8f0] font-semibold'
                : 'bg-[#1b1014] border-[#321f24] text-[#a89885] hover:text-[#f3ece0]'
            }`}
          >
            {preset}
          </button>
        ))}
      </div>

      {/* 1-Click Quick Answers (Numbers & Yes/No & Bluffs) */}
      <div className="flex flex-wrap gap-1">
        {['0', '1', '2', '3'].map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => quickCastValue(num)}
            className="px-2.5 py-1 text-xs font-mono-num font-bold rounded bg-[#23151a] hover:bg-[#7f1d1d] border border-[#4a2e35] text-[#f8f1e5] transition-colors"
          >
            {num}
          </button>
        ))}
        <button
          type="button"
          onClick={() => quickCastValue('예 (악마 있음)')}
          className="px-2.5 py-1 text-xs font-bold rounded bg-[#3b151a] hover:bg-[#8b1e24] border border-red-700/60 text-red-100 transition-colors"
        >
          예 (있음)
        </button>
        <button
          type="button"
          onClick={() => quickCastValue('아니오 (악마 없음)')}
          className="px-2.5 py-1 text-xs font-bold rounded bg-[#14252e] hover:bg-[#1e3a48] border border-sky-700/60 text-sky-100 transition-colors"
        >
          아니오 (없음)
        </button>
        <button
          type="button"
          onClick={quickCastBluffs}
          className="px-2.5 py-1 text-xs font-semibold rounded bg-[#2a171c] hover:bg-[#3f2128] border border-[#8b5e34] text-[#f3d4a4] transition-colors"
        >
          블러프 3개 띄우기
        </button>
      </div>

      {/* Optional Player & Role Pickers */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap gap-1">
          {state.players.map((p) => {
            const active = selectedPlayerIds.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => togglePlayer(p.id)}
                className={`px-1.5 py-0.5 text-[11px] font-mono-num rounded border transition-colors ${
                  active
                    ? 'bg-[#7f1d1d] border-[#d4af7a] text-white font-bold'
                    : 'bg-[#120b0d] border-[#2f1d22] text-[#a89885] hover:text-white'
                }`}
              >
                #{p.id} {p.name}
              </button>
            );
          })}
        </div>

        <select
          value={selectedRoleId}
          onChange={(e) => setSelectedRoleId(e.target.value)}
          className="w-full px-2.5 py-1.5 text-xs rounded bg-[#120b0d] border border-[#362226] text-[#f3ece0]"
        >
          <option value="">(선택) 특정 직업 카드 함께 띄우기...</option>
          {TROUBLE_BREWING_ROLES.map((r) => (
            <option key={r.id} value={r.id}>
              [{r.teamLabel}] {r.name}
            </option>
          ))}
        </select>
      </div>

      {/* Free Typing Form */}
      <form onSubmit={handleSubmit} className="space-y-1.5">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="상단 제목 (예: 점쟁이 결과)"
          className="w-full px-2.5 py-1 text-xs rounded bg-[#120b0d] border border-[#362226] text-[#cbbba6]"
        />
        <input
          type="text"
          value={headline}
          onChange={(e) => setHeadline(e.target.value)}
          placeholder="크게 띄울 값 또는 답변 입력 (예: 2, 세탁부, 1번과 4번 중 1명...)"
          className="w-full px-2.5 py-1.5 text-xs rounded bg-[#120b0d] border border-[#4a2e35] text-[#f8f1e5] focus:outline-none focus:border-[#d4af7a]"
        />
        <input
          type="text"
          value={detail}
          onChange={(e) => setDetail(e.target.value)}
          placeholder="(선택) 추가 메모 문구..."
          className="w-full px-2.5 py-1 text-xs rounded bg-[#120b0d] border border-[#362226] text-[#cbbba6]"
        />

        <div className="flex items-center gap-1.5 pt-0.5">
          <button
            type="submit"
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-[#8b1e24] hover:bg-[#a3242b] text-white transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            밤 화면에 띄우기
          </button>
          <button
            type="button"
            onClick={() => {
              onClearNightCue();
              setHeadline('');
              setDetail('');
              setSelectedRoleId('');
              setSelectedPlayerIds([]);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-[#1b1014] hover:bg-[#2a181e] border border-[#3d262b] text-[#cbbba6]"
          >
            <Eraser className="w-3.5 h-3.5" />
            지우기
          </button>
        </div>
      </form>
    </div>
  );
};
