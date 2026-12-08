import { useCallback, useEffect, useRef, useState } from 'react';
import { GameState } from '../types/game';
import {
  BROADCAST_CHANNEL_NAME,
  loadStoredGameState,
  saveGameState,
  STORAGE_KEY,
} from '../utils/sync';

export function useGameSync(role: 'storyteller' | 'display') {
  const [state, setState] = useState<GameState>(() => loadStoredGameState());
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
        channelRef.current = ch;
        ch.onmessage = (event: MessageEvent<GameState>) => {
          if (event.data && typeof event.data.updatedAt === 'number') {
            setState((prev) =>
              event.data.updatedAt >= prev.updatedAt ? event.data : prev
            );
          }
        };
      }
    } catch {
      channelRef.current = null;
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as GameState;
          setState((prev) => (parsed.updatedAt >= prev.updatedAt ? parsed : prev));
        } catch {
          // Ignore malformed JSON
        }
      }
    };

    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
      if (channelRef.current) {
        channelRef.current.close();
        channelRef.current = null;
      }
    };
  }, []);

  const updateState = useCallback(
    (updater: GameState | ((prev: GameState) => GameState)) => {
      setState((prev) => {
        const nextRaw = typeof updater === 'function' ? updater(prev) : updater;
        const next: GameState = {
          ...nextRaw,
          updatedAt: Date.now(),
        };
        saveGameState(next);
        try {
          channelRef.current?.postMessage(next);
        } catch {
          // Ignore postMessage failure if channel closed
        }
        return next;
      });
    },
    []
  );

  // If storyteller mounts, broadcast current state once so any already-open display syncs immediately
  useEffect(() => {
    if (role === 'storyteller') {
      try {
        channelRef.current?.postMessage(state);
      } catch {
        // Ignore
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role]);

  return { state, updateState };
}
