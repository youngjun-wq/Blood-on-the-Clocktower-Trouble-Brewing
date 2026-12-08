/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { DisplayView } from './components/DisplayView';
import { StorytellerView } from './components/StorytellerView';

type AppRoute = 'storyteller' | 'display';

function parseHashRoute(): AppRoute {
  if (typeof window === 'undefined') return 'storyteller';
  const hash = window.location.hash.toLowerCase();
  if (hash.startsWith('#/display')) return 'display';
  return 'storyteller';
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

  return route === 'display' ? <DisplayView /> : <StorytellerView />;
}
