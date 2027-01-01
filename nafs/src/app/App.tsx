import { useEffect, useLayoutEffect, useState } from 'react';
import { AlertSettings } from '../screens/AlertSettings.tsx';
import { More } from '../screens/More.tsx';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { Notice } from '../components/Notice.tsx';
import { TabBar } from '../components/TabBar.tsx';
import { loadPreferences, savePreferences, type Preferences } from '../lib/preferences.ts';
import { isDayKey, logicalDay } from '../lib/days.ts';
import { resolveScene } from '../lib/scene.ts';
import { CheckinForm } from '../screens/Checkin.tsx';
import { Gate } from '../screens/Gate.tsx';
import { Help } from '../screens/Help.tsx';
import { Lapse, Situation } from '../screens/Moment.tsx';
import { Listen } from '../screens/Listen.tsx';
import { Plan } from '../screens/Plan.tsx';
import { EntryPage, FixedPage, GoalPage, Goals, Money, Month, SectionEdit, SectionPage } from '../screens/Money.tsx';
import { AllMoves, MoveLog, MovePage, Moves, Player, SessionEdit, SessionPage } from '../screens/Moves.tsx';
import { Program, ProgramDayPage } from '../screens/Program.tsx';
import { Settings } from '../screens/Settings.tsx';
import { Account, Conflicts, HelpSettings, ReminderSettings } from '../screens/SettingsPages.tsx';
import { Support } from '../screens/Support.tsx';
import { Today } from '../screens/Today.tsx';
import { Adhkar, Duas, Worship } from '../screens/Worship.tsx';
import { Activities, Log, Review, Week } from '../screens/Week.tsx';
import { hasDrafts, useGate } from './hooks.ts';
import { recital } from './recital.ts';
import { alerts } from '../data/alerts.ts';
import { useRoute } from './route.ts';
import { useNow } from './useNow.ts';

export function App() {
  const route = useRoute();
  const now = useNow();
  const [prefs, setPrefs] = useState(loadPreferences);
  const [saveFailed, setSaveFailed] = useState(false);
  const scene = resolveScene(prefs.appearance, now.getHours());
  const today = logicalDay(now);
  const sw = useRegisterSW({
    onRegisteredSW: (_, r) => {
      // التطبيق المثبّت قد يبقى مفتوحًا أيامًا، فيُسأل عن الأحدث كلما عاد
      document.addEventListener('visibilitychange', () => document.hidden || void r?.update().catch(() => {}));
    },
  });
  const fresh = sw.needRefresh[0];
  const covered = useCovered();
  const gate = useGate();
  // المساعدة لا تنتظر الرمز أبدًا
  const gated = gate !== 'open' && route[0] !== 'help';
  const path = route.join('/');
  // قسما المال والتمارين بخطّ الجهاز، وللمال ألوانه
  const section = !gated && (route[0] === 'money' || route[0] === 'move') ? route[0] : null;
  const onSky = gated || path === 'today' || route[0] === 'help';

  // النسخة الأحدث تُركَّب وهو عند القفل، ما دام لا شيء يُقطع
  useEffect(() => {
    if (fresh && gate === 'locked' && route[0] !== 'help' && !hasDrafts() && !recital.read().playing && !(document.activeElement instanceof HTMLInputElement)) void sw.updateServiceWorker(true);
  });
  useEffect(() => void (gate === 'open' && alerts.load()), [gate, now]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.scene = scene;
    if (section) root.dataset.section = section;
    else delete root.dataset.section;
    root.dataset.text = prefs.textSize;
    // لون شريط الحالة في iPhone يتبع أعلى الشاشة المعروضة
    const top = getComputedStyle(root).getPropertyValue(onSky ? '--sky' : '--surface');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', top.trim());
  }, [scene, prefs.textSize, onSky, section]);

  const update = (change: Partial<Preferences>) => {
    const next = { ...prefs, ...change };
    setPrefs(next);
    setSaveFailed(!savePreferences(next));
  };

  const refresh = fresh ? () => void sw.updateServiceWorker(true) : undefined;
  const [a, b, c, d] = route;
  const screen = () => {
    if (gated) return <Gate gate={gate} />;
    if (a === 'help') return <Help now={now} today={today} />;
    if (a === 'more') return <More update={refresh} />;
    if (a === 'support') return <Support />;
    if (a === 'checkin' && (b === 'morning' || b === 'evening'))
      return <CheckinForm kind={b} day={isDayKey(c) && c <= today ? c : today} today={today} />;
    if (a === 'plan') return <Plan />;
    if (a === 'worship') {
      if ((b === 'morning' || b === 'evening') && c === 'listen') return <Listen kind={b} today={today} prefs={prefs} onChange={update} />;
      if (b === 'morning' || b === 'evening') return <Adhkar kind={b} today={today} />;
      if (b === 'duas') return <Duas today={today} />;
      return <Worship now={now} today={today} day={isDayKey(b) && b <= today ? b : today} />;
    }
    if (a === 'money') {
      if (b === 'fixed') return <FixedPage today={today} />;
      if (b === 'goals') return c ? <GoalPage id={c} today={today} /> : <Goals />;
      const day = [b, c, d].find(isDayKey) ?? today;
      const past = day <= today ? day : today;
      if (b === 'details') return <Month today={today} day={past} />;
      if (b === 'entry' && c) return <EntryPage id={c} section={d} today={today} />;
      if (b === 'cat' && c) return <SectionPage id={c} today={today} day={past} />;
      if (b === 'section' && c) return <SectionEdit id={c} />;
      return <Money today={today} day={past} />;
    }
    if (a === 'move') {
      if (b === 's' && c) return <SessionPage id={c} />;
      if (b === 'all') return <AllMoves />;
      if (b === 'm' && c) return <MovePage id={c} />;
      if (b === 'play' && c) return <Player id={c} today={today} />;
      if (b === 'edit' && c) return <SessionEdit id={c} />;
      if (b === 'log' && c) return <MoveLog id={c} today={today} />;
      return <Moves today={today} />;
    }
    if (a === 'moment') return <Situation today={today} />;
    if (a === 'lapse') return <Lapse today={today} />;
    if (a === 'program') {
      const n = Number(b);
      return Number.isInteger(n) && n >= 1 && n <= 30 ? <ProgramDayPage day={n} today={today} /> : <Program today={today} />;
    }
    if (a === 'week') {
      if (b === 'review') return <Review today={today} />;
      if (b === 'activities') return <Activities />;
      if (b === 'log') return <Log />;
      return <Week today={today} />;
    }
    if (a === 'settings') {
      if (b === 'alerts') return <AlertSettings now={now} />;
      if (b === 'reminders') return <ReminderSettings />;
      if (b === 'help') return <HelpSettings />;
      if (b === 'account') return <Account />;
      if (b === 'conflicts') return <Conflicts />;
      return (
        <Settings
          prefs={prefs}
          onChange={update}
          saveFailed={saveFailed}
          offlineReady={sw.offlineReady[0]}
          onUpdate={refresh}
        />
      );
    }
    return <Today now={now} today={today} prefs={prefs} onChange={update} />;
  };

  return (
    <div className="flex h-dvh flex-col">
      {/* المفتاح يعيد بناء الشاشة، فيبدأ التمرير من أعلاها */}
      <div key={gated ? 'gate' : path} data-route={path} className="screen flex min-h-0 flex-1 flex-col">
        {screen()}
      </div>
      <Notice />
      {a !== 'help' && !(a === 'move' && b === 'play') && !gated && <TabBar active={a!} />}
      {covered && <div className="fixed inset-0 z-50 bg-linear-to-b from-sky to-horizon" data-testid="cover" />}
    </div>
  );
}

/** يغطّي الشاشة حين يذهب التطبيق إلى الخلفية، فلا يظهر محتواه في مبدّل التطبيقات. */
function useCovered() {
  const [covered, set] = useState(document.hidden);
  useEffect(() => {
    const sync = () => set(document.hidden);
    const hide = () => set(true);
    document.addEventListener('visibilitychange', sync);
    addEventListener('pagehide', hide);
    addEventListener('pageshow', sync);
    return () => {
      document.removeEventListener('visibilitychange', sync);
      removeEventListener('pagehide', hide);
      removeEventListener('pageshow', sync);
    };
  }, []);
  return covered;
}
