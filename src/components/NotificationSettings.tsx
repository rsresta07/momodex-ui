'use client';

import { useEffect, useState } from 'react';
import { fetchNotificationPrefs, sendTestPush, setNotificationPref } from '@/lib/api';
import { useInstall } from '@/lib/install';
import { pushError, pushState, turnOffPush, turnOnPush, type PushState } from '@/lib/push';
import { NotificationKind, NotificationPref } from '@/types';

const LABELS: Record<NotificationKind, string> = {
  spots: 'A new momo spot is added',
  reviews: 'The critic goes back to a spot you rated',
  ratings: 'Someone rates a spot',
};

const HINT: Record<PushState, string> = {
  on: 'On for this device, also when Momodex is closed.',
  off: 'Get a message on this device, also when Momodex is closed.',
  blocked: "Blocked for this site. Allow notifications in your browser's settings, then reload.",
  'needs-install': 'On iPhone and iPad, install Momodex first, then open it from your Home Screen.',
  unsupported: 'This browser cannot receive notifications.',
};

const BUTTON =
  'px-4 py-2.5 bg-slate-950 border border-slate-800 hover:border-amber-500/50 text-white text-xs font-bold rounded-xl transition-all disabled:opacity-50';

const messageOf = (err: unknown) => (err instanceof Error ? err.message : 'Something went wrong. Please try again.');

export default function NotificationSettings() {
  const [state, setState] = useState<PushState>(pushState);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);
  const [prefs, setPrefs] = useState<NotificationPref[]>([]);
  const { available, install, guide } = useInstall();

  useEffect(() => {
    fetchNotificationPrefs().then(setPrefs, () => {});
  }, []);

  const run = async (work: () => Promise<void>, explain: (err: unknown) => string) => {
    setBusy(true);
    setMessage(null);
    try {
      await work();
    } catch (err) {
      setMessage({ text: explain(err), bad: true });
    } finally {
      setBusy(false);
    }
  };
  const toggle = () =>
    run(async () => {
      if (state === 'on') await turnOffPush();
      else await turnOnPush(); // asks for permission, so it must be the first thing after the tap
      setState(pushState());
    }, pushError);
  const test = () =>
    run(async () => {
      await sendTestPush();
      setMessage({ text: 'Sent. It should arrive within a few seconds.' });
    }, messageOf);
  const choose = (pref: NotificationPref) =>
    run(async () => {
      await setNotificationPref(pref);
      setPrefs((old) => old.map((p) => (p.category === pref.category ? pref : p)));
    }, messageOf);

  return (
    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1 basis-60">
          <h2 className="text-sm font-bold text-white">On this device</h2>
          <p className="text-xs text-slate-400 mt-0.5">{HINT[state]}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {available && (
            <button type="button" onClick={install} className={BUTTON}>Install app</button>
          )}
          {state === 'on' && (
            <button type="button" onClick={test} disabled={busy} className={BUTTON}>Send a test</button>
          )}
          {(state === 'on' || state === 'off') && (
            <button
              type="button"
              onClick={toggle}
              disabled={busy}
              className={
                state === 'on'
                  ? BUTTON
                  : 'px-4 py-2.5 bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 text-xs font-extrabold rounded-xl disabled:opacity-50'
              }
            >
              {state === 'on' ? 'Turn off' : busy ? 'Turning on...' : 'Turn on'}
            </button>
          )}
        </div>
      </div>

      {message && (
        <p role="status" className={`text-sm ${message.bad ? 'text-red-400' : 'text-amber-400'}`}>{message.text}</p>
      )}

      {guide && (
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm">
          <h3 className="font-bold text-white">{guide.title}</h3>
          <p className="text-slate-400 text-xs mt-0.5">{guide.intro}</p>
          <ol className="list-decimal pl-5 mt-2 space-y-1 text-slate-300">
            {guide.steps.map((step) => (
              <li key={step.title}>
                <span className="font-bold">{step.title}.</span> {step.text}
              </li>
            ))}
          </ol>
        </div>
      )}

      {state === 'on' && prefs.length > 0 && (
        <fieldset>
          <legend className="text-xs text-slate-400 mb-1">Send me a message when</legend>
          {prefs.map((pref) => (
            <label key={pref.category} className="flex items-center gap-3 min-h-11 text-sm text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={pref.push_enabled}
                disabled={busy}
                onChange={(e) => void choose({ ...pref, push_enabled: e.target.checked })}
                className="w-5 h-5 shrink-0 accent-amber-500"
              />
              {LABELS[pref.category]}
            </label>
          ))}
          <p className="text-[11px] text-slate-400 mt-1">What you switch off is still listed on this page.</p>
        </fieldset>
      )}
    </section>
  );
}
