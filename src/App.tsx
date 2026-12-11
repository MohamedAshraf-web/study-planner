import React, { useEffect, useRef, useState } from 'react';
import { useLocalState } from './useLocalState';

type Task = { id: number; text: string; done: boolean; sessions: number };
type Stats = { day: string; count: number };

const MODES = [
    { id: 'focus', label: 'تركيز', min: 25 },
    { id: 'long', label: 'تركيز طويل', min: 45 },
    { id: 'break', label: 'راحة', min: 5 },
] as const;

const SEED: Task[] = [
    { id: 1, text: 'مراجعة useState في React', done: false, sessions: 0 },
    { id: 2, text: 'تمرين CSS Grid', done: false, sessions: 0 },
    { id: 3, text: 'حل ٣ مسائل JavaScript', done: false, sessions: 0 },
];

const nf = new Intl.NumberFormat('ar-EG');
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
const clock = (s: number) => `${nf.format(Math.floor(s / 60)).padStart(2, '٠')}:${nf.format(s % 60).padStart(2, '٠')}`;

function Ring({ ratio }: { ratio: number }) {
    const r = 92, c = 2 * Math.PI * r;
    return <svg className="s-ring" viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r={r} className="s-ring-bg" />
        <circle cx="100" cy="100" r={r} className="s-ring-fg" strokeDasharray={c} strokeDashoffset={c * (1 - ratio)} transform="rotate(-90 100 100)" />
    </svg>;
}

export function App() {
    const [tasks, setTasks, savedTasks] = useLocalState<Task[]>('study.tasks.v1', SEED);
    const [stats, setStats, savedStats] = useLocalState<Stats>('study.stats.v1', { day: today(), count: 0 });
    const [mode, setMode] = useState<(typeof MODES)[number]['id']>('focus');
    const total = MODES.find((m) => m.id === mode)!.min * 60;
    const [left, setLeft] = useState(total);
    const [running, setRunning] = useState(false);
    const [active, setActive] = useState<number | null>(null);
    const [draft, setDraft] = useState('');
    const [msg, setMsg] = useState('');
    const endRef = useRef(0);
    const ready = savedTasks.ready && savedStats.ready;

    const todayCount = stats.day === today() ? stats.count : 0;

    useEffect(() => { setRunning(false); setLeft(total); }, [mode]);

    useEffect(() => {
        if (!running) return;
        const id = window.setInterval(() => {
            const remain = Math.max(0, Math.round((endRef.current - Date.now()) / 1000));
            setLeft(remain);
            if (remain === 0) { setRunning(false); window.clearInterval(id); finish(); }
        }, 250);
        return () => window.clearInterval(id);
    });

    function finish() {
        if (mode === 'break') { setMsg('خلصت الراحة. جاهز لجلسة جديدة؟'); return; }
        setStats({ day: today(), count: todayCount + 1 });
        if (active !== null) setTasks((ts) => ts.map((t) => t.id === active ? { ...t, sessions: t.sessions + 1 } : t));
        setMsg('خلصت جلسة تركيز. خد راحة قصيرة.');
    }

    function toggle() {
        if (running) { setRunning(false); return; }
        if (left === 0) setLeft(total);
        endRef.current = Date.now() + (left === 0 ? total : left) * 1000;
        setMsg('');
        setRunning(true);
    }
    function reset() { setRunning(false); setLeft(total); setMsg(''); }

    function add() {
        const text = draft.trim();
        if (!text || !ready) return;
        setTasks((ts) => [...ts, { id: Date.now(), text, done: false, sessions: 0 }]);
        setDraft('');
    }
    const doneCount = tasks.filter((t) => t.done).length;

    return <main className="s-root" dir="rtl" lang="ar">
        <header className="s-head">
            <h1>مخطط المذاكرة</h1>
            <p>اختار مهمة، ابدأ جلسة تركيز، وشوف تقدمك.</p>
        </header>

        <section className="s-stats" aria-label="إحصائيات">
            <div><b>{nf.format(todayCount)}</b><span>جلسات اليوم</span></div>
            <div><b>{nf.format(todayCount * 25)}</b><span>دقيقة تقريباً</span></div>
            <div><b>{nf.format(doneCount)}/{nf.format(tasks.length)}</b><span>مهام خلصت</span></div>
        </section>

        <section className="s-timer" aria-label="المؤقت">
            <div className="s-modes" role="group" aria-label="نوع الجلسة">
                {MODES.map((m) => <button key={m.id} type="button" className="s-mode" aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>{m.label} <bdi>{nf.format(m.min)}</bdi> د</button>)}
            </div>
            <div className="s-dial">
                <Ring ratio={total ? left / total : 0} />
                <div className="s-time" role="timer" aria-live="off">{clock(left)}</div>
            </div>
            <p className="s-now">{active !== null ? <>المهمة الحالية: <strong>{tasks.find((t) => t.id === active)?.text ?? 'لا يوجد'}</strong></> : 'مفيش مهمة مختارة. تقدر تبدأ من غير مهمة.'}</p>
            <div className="s-actions">
                <button type="button" className="s-btn s-primary" onClick={toggle}>{running ? 'إيقاف مؤقت' : left < total && left > 0 ? 'كمّل' : 'ابدأ'}</button>
                <button type="button" className="s-btn" onClick={reset} disabled={!running && left === total}>إعادة</button>
            </div>
            <p className="s-msg" role="status">{msg}</p>
        </section>

        <section className="s-tasks" aria-label="المهام">
            <h2>المهام</h2>
            <div className="s-add">
                <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') add(); }} placeholder="اكتب مهمة جديدة" aria-label="مهمة جديدة" maxLength={80} />
                <button type="button" className="s-btn s-primary" onClick={add} disabled={!draft.trim() || !ready}>إضافة</button>
            </div>
            {tasks.length === 0 && <p className="s-empty">مفيش مهام. ضيف أول مهمة من فوق.</p>}
            <ul className="s-list">
                {tasks.map((t) => <li key={t.id} className={'s-task' + (t.done ? ' is-done' : '') + (active === t.id ? ' is-active' : '')}>
                    <button type="button" className="s-check" role="checkbox" aria-checked={t.done} aria-label={`تم: ${t.text}`} onClick={() => setTasks((ts) => ts.map((x) => x.id === t.id ? { ...x, done: !x.done } : x))}>{t.done ? '✓' : ''}</button>
                    <div className="s-text"><span>{t.text}</span>{t.sessions > 0 && <small>{nf.format(t.sessions)} جلسة</small>}</div>
                    <button type="button" className="s-btn s-small" aria-pressed={active === t.id} onClick={() => setActive(active === t.id ? null : t.id)}>{active === t.id ? 'مختارة' : 'اختار'}</button>
                    <button type="button" className="s-del" aria-label={`حذف: ${t.text}`} onClick={() => { setTasks((ts) => ts.filter((x) => x.id !== t.id)); if (active === t.id) setActive(null); }}>×</button>
                </li>)}
            </ul>
            <p className="s-note">{ready ? <>المهام والجلسات بتتحفظ على جهازك. {savedTasks.message}</> : 'جاري التحميل...'}</p>
        </section>
    </main>;
}
