import { useLayoutEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { TabBar } from '../components/TabBar.tsx';
import { loadPreferences, savePreferences, type Preferences } from '../lib/preferences.ts';
import { resolveScene } from '../lib/scene.ts';
import { Settings } from '../screens/Settings.tsx';
import { Today } from '../screens/Today.tsx';
import { useNow } from './useNow.ts';
import { useRoute } from './useRoute.ts';

export function App() {
  const route = useRoute();
  const now = useNow();
  const [prefs, setPrefs] = useState(loadPreferences);
  const [saveFailed, setSaveFailed] = useState(false);
  const scene = resolveScene(prefs.appearance, now.getHours());
  const {
    offlineReady: [offlineReady],
    needRefresh: [updateReady],
    updateServiceWorker,
  } = useRegisterSW();

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.scene = scene;
    root.dataset.text = prefs.textSize;
    // لون شريط الحالة في iPhone يتبع أعلى الشاشة المعروضة
    const top = getComputedStyle(root).getPropertyValue(route === 'today' ? '--sky' : '--surface');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', top.trim());
  }, [scene, prefs.textSize, route]);

  const update = (change: Partial<Preferences>) => {
    const next = { ...prefs, ...change };
    setPrefs(next);
    setSaveFailed(!savePreferences(next));
  };

  return (
    <div className="flex h-dvh flex-col">
      {route === 'today' ? (
        <Today now={now} />
      ) : (
        <Settings
          prefs={prefs}
          onChange={update}
          saveFailed={saveFailed}
          offlineReady={offlineReady}
          onUpdate={updateReady ? () => void updateServiceWorker(true) : undefined}
        />
      )}
      <TabBar route={route} />
    </div>
  );
}
