/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { DisplayView } from './components/DisplayView';
import { StorytellerView } from './components/StorytellerView';

type AppRoute = 'storyteller' | 'display';

function parseHashRoute(): AppRoute {
  if (typeof window === 'undefined') return 'storyteller';
  const hash = window.location.hash.toLowerCase();
  if (hash.startsWith('#/display')) return 'display';
  return 'storyteller';
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unknown error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#120b0d] text-[#f3ece0] flex flex-col items-center justify-center p-6 text-center space-y-4">
          <h1 className="font-serif-display text-2xl font-bold text-[#f8f1e5]">
            화면을 불러오는 중 오류가 발생했습니다
          </h1>
          <p className="text-sm text-[#cbbba6] max-w-md">{this.state.message}</p>
          <button
            type="button"
            onClick={() => {
              try {
                localStorage.clear();
              } catch {
                // Ignore
              }
              window.location.reload();
            }}
            className="px-4 py-2 text-xs font-bold rounded-lg bg-[#8b1e24] text-white"
          >
            저장 데이터 초기화 후 새로고침
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseHashRoute());

  useEffect(() => {
    if (!window.location.hash) {
      window.location.hash = '#/storyteller';
    }
    const onHashChange = () => {
      setRoute(parseHashRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return (
    <AppErrorBoundary>
      {route === 'display' ? <DisplayView /> : <StorytellerView />}
    </AppErrorBoundary>
  );
}
