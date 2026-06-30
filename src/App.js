import React, { useState, useCallback } from 'react';
import './App.css';
import {
  IconLayoutKanban, IconSun, IconCalendarWeek, IconList,
  IconShoppingCart, IconBox, IconSearch, IconBrandTiktok, IconDots,
  IconCalendarEvent, IconFlag2, IconPlus, IconX, IconInbox,
} from '@tabler/icons-react';
import {
  MEDIA_LABELS, MEDIA_BADGE_CLASS, MEDIA_ICON_STYLE,
  VIEW_TITLES, ACCENT_BAR_COLOR, WEEKDAYS, MEDIA_LIST,
  SEED_TASKS, today, weekEnd, fmtDate, isUrgent,
} from './constants';

/* アイコンマップ */
const MEDIA_ICON_CMP = {
  rakuten: <IconShoppingCart size={15} />,
  amazon:  <IconBox size={15} />,
  yahoo:   <IconSearch size={15} />,
  tiktok:  <IconBrandTiktok size={15} />,
  other:   <IconDots size={15} />,
};

/* ───────── 小コンポーネント ───────── */
function DatePill({ date, urgent }) {
  if (!date) return null;
  return (
    <span className={`date-pill${urgent ? ' urgent' : ''}`}>
      <IconFlag2 size={13} />
      {fmtDate(date)}
    </span>
  );
}
function StartPill({ date }) {
  if (!date) return null;
  return (
    <span className="date-pill">
      <IconCalendarEvent size={13} />
      {fmtDate(date)}
    </span>
  );
}
function MediaBadge({ media }) {
  return <span className={`badge ${MEDIA_BADGE_CLASS[media]}`}>{MEDIA_LABELS[media]}</span>;
}

/* ───────── タスク行（通常ビュー） ───────── */
function TaskRow({ task, onToggle, onDelete }) {
  const urgent = isUrgent(task.end) && !task.done;
  return (
    <div className={`task-row${task.done ? ' done' : ''}`}>
      <input type="checkbox" className="task-cb" checked={task.done} onChange={() => onToggle(task.id)} />
      <span className={`task-name${task.done ? ' done' : ''}`}>{task.name}</span>
      <div className="task-meta">
        <MediaBadge media={task.media} />
        <StartPill date={task.start} />
        <DatePill date={task.end} urgent={urgent} />
      </div>
      <button className="del-btn" onClick={() => onDelete(task.id)}><IconX size={14} /></button>
    </div>
  );
}

/* ───────── タスク行（すべてビュー） ───────── */
function AllTaskRow({ task, onToggle, onDelete }) {
  const urgent = isUrgent(task.end) && !task.done;
  return (
    <div className={`all-row${task.done ? ' done' : ''}`}>
      <input type="checkbox" className="task-cb" checked={task.done} onChange={() => onToggle(task.id)} />
      <span className="all-icon" style={MEDIA_ICON_STYLE[task.media]}>
        {MEDIA_ICON_CMP[task.media]}
      </span>
      <span className="all-name" style={task.done ? { textDecoration: 'line-through', color: '#A0A8BB' } : {}}>
        {task.name}
      </span>
      <div className="all-right">
        <MediaBadge media={task.media} />
        <StartPill date={task.start} />
        <DatePill date={task.end} urgent={urgent} />
        <button className="del-btn" onClick={() => onDelete(task.id)}><IconX size={14} /></button>
      </div>
    </div>
  );
}

/* ───────── 追加モーダル ───────── */
function AddModal({ onClose, onSave }) {
  const [name, setName]   = useState('');
  const [media, setMedia] = useState('rakuten');
  const [start, setStart] = useState('');
  const [end, setEnd]     = useState('');

  const handleSave = () => {
    if (!name.trim()) return;
    onSave({ name: name.trim(), media, start, end });
    onClose();
  };

  return (
    <div className="modal-overlay open" onClick={(e) => e.target.classList.contains('modal-overlay') && onClose()}>
      <div className="modal-sheet">
        <h3>タスクを追加</h3>
        <div className="form-row">
          <label>タスク名</label>
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()} placeholder="例：商品ページ改善" />
        </div>
        <div className="form-row">
          <label>媒体</label>
          <select value={media} onChange={(e) => setMedia(e.target.value)}>
            {MEDIA_LIST.map((m) => <option key={m} value={m}>{MEDIA_LABELS[m]}</option>)}
          </select>
        </div>
        <div className="form-date-grid">
          <div className="form-row">
            <label>着手予定日</label>
            <input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
          </div>
          <div className="form-row">
            <label>〆切日</label>
            <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
          </div>
        </div>
        <div className="modal-actions">
          <button className="btn-ghost" onClick={onClose}>キャンセル</button>
          <button className="btn-primary" onClick={handleSave}>保存</button>
        </div>
      </div>
    </div>
  );
}

/* ───────── サイドバー ───────── */
const NAV_VIEWS = [
  { id: 'today', label: '今日',   Icon: IconSun,          cls: 'nav-today', hasCount: true },
  { id: 'week',  label: '今週',   Icon: IconCalendarWeek, cls: 'nav-week',  hasCount: true },
  { id: 'all',   label: 'すべて', Icon: IconList,         cls: 'nav-all',   hasCount: true },
];
const NAV_MEDIA = [
  { id: 'rakuten', label: '楽天',   Icon: IconShoppingCart, cls: 'nav-rakuten' },
  { id: 'amazon',  label: 'Amazon', Icon: IconBox,          cls: 'nav-amazon'  },
  { id: 'yahoo',   label: 'Yahoo',  Icon: IconSearch,       cls: 'nav-yahoo'   },
  { id: 'tiktok',  label: 'TikTok', Icon: IconBrandTiktok,  cls: 'nav-tiktok'  },
  { id: 'other',   label: 'その他', Icon: IconDots,         cls: 'nav-other'   },
];

function Sidebar({ tab, counts, onTabChange }) {
  return (
    <div className="sidebar">
      <div className="nav-section">ビュー</div>
      {NAV_VIEWS.map(({ id, label, Icon, cls, hasCount }) => (
        <button key={id} className={`nav-item ${cls}${tab === id ? ' active' : ''}`} onClick={() => onTabChange(id)}>
          <span className="nav-icon"><Icon size={16} /></span>
          <span className="nav-label">{label}</span>
          {hasCount && <span className="nav-count">{counts[id] ?? 0}</span>}
        </button>
      ))}
      <div className="nav-section">媒体</div>
      {NAV_MEDIA.map(({ id, label, Icon, cls }) => (
        <button key={id} className={`nav-item ${cls}${tab === id ? ' active' : ''}`} onClick={() => onTabChange(id)}>
          <span className="nav-icon"><Icon size={16} /></span>
          <span className="nav-label">{label}</span>
        </button>
      ))}
    </div>
  );
}

/* ───────── メインアプリ ───────── */
export default function App() {
  const [tasks, setTasks]       = useState(SEED_TASKS());
  const [tab, setTab]           = useState('today');
  const [sort, setSort]         = useState('deadline');
  const [showModal, setShowModal] = useState(false);
  const [nextId, setNextId]     = useState(10);

  const t = today();
  const w = weekEnd();

  const counts = {
    today: tasks.filter((x) => x.start === t || x.end === t).length,
    week:  tasks.filter((x) => (x.start >= t && x.start <= w) || (x.end >= t && x.end <= w)).length,
    all:   tasks.length,
  };
  const remaining   = tasks.filter((x) => !x.done).length;
  const doneCount   = tasks.filter((x) => x.done).length;
  const urgentCount = tasks.filter((x) => !x.done && isUrgent(x.end)).length;

  const filtered = useCallback(() => {
    let list = [...tasks];
    if (tab === 'today')              list = list.filter((x) => x.start === t || x.end === t);
    else if (tab === 'week')          list = list.filter((x) => (x.start >= t && x.start <= w) || (x.end >= t && x.end <= w));
    else if (MEDIA_LIST.includes(tab)) list = list.filter((x) => x.media === tab);

    if (sort === 'deadline')     list.sort((a, b) => (a.end   || '9999') > (b.end   || '9999') ? 1 : -1);
    else if (sort === 'start')   list.sort((a, b) => (a.start || '9999') > (b.start || '9999') ? 1 : -1);
    else                         list.sort((a, b) => b.ts - a.ts);
    return list;
  }, [tasks, tab, sort, t, w]);

  const handleToggle = (id) => setTasks((p) => p.map((x) => x.id === id ? { ...x, done: !x.done } : x));
  const handleDelete = (id) => setTasks((p) => p.filter((x) => x.id !== id));
  const handleSave   = ({ name, media, start, end }) => {
    setTasks((p) => [{ id: nextId, name, media, start, end, done: false, ts: Date.now() }, ...p]);
    setNextId((n) => n + 1);
  };

  const viewSub = (() => {
    if (tab === 'today') {
      const d = new Date();
      return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日（${WEEKDAYS[d.getDay()]}）`;
    }
    if (tab === 'week') return `今週: ${fmtDate(t)} 〜 ${fmtDate(w)}`;
    return '';
  })();

  const list   = filtered();
  const active = list.filter((x) => !x.done);
  const done   = list.filter((x) => x.done);

  return (
    <>
      <div className="app">
        <div className="topbar">
          <div className="app-title"><IconLayoutKanban size={20} />EC タスク</div>
          <div className="stats-row">
            <div className="sc sc-all"><b>{remaining}</b> 残り</div>
            <div className="sc sc-done"><b>{doneCount}</b> 完了</div>
            <div className="sc sc-urg"><b>{urgentCount}</b> 期限切れ</div>
          </div>
        </div>

        <div className="body">
          <Sidebar tab={tab} counts={counts} onTabChange={setTab} />

          <div className="main">
            <div className="toolbar">
              <div className="toolbar-top">
                <div>
                  <div className="view-title-row">
                    <div className="accent-bar" style={{ background: ACCENT_BAR_COLOR[tab] || '#A0A8BB' }} />
                    <span className="view-title">{VIEW_TITLES[tab] || tab}</span>
                  </div>
                  {viewSub && <div className="view-sub">{viewSub}</div>}
                </div>
                <div className="toolbar-actions">
                  <span className="sort-label">並び順</span>
                  <select className="sort-select" value={sort} onChange={(e) => setSort(e.target.value)}>
                    <option value="deadline">〆切日</option>
                    <option value="start">着手日</option>
                    <option value="new">新着</option>
                  </select>
                  <button className="add-btn" onClick={() => setShowModal(true)}>
                    <IconPlus size={15} /> 追加
                  </button>
                </div>
              </div>
            </div>

            <div className="task-scroll">
              {list.length === 0 && (
                <div className="empty-state"><IconInbox size={40} /><span>タスクがありません</span></div>
              )}
              {tab === 'all' ? (
                list.map((task) => <AllTaskRow key={task.id} task={task} onToggle={handleToggle} onDelete={handleDelete} />)
              ) : (
                <>
                  {active.map((task) => <TaskRow key={task.id} task={task} onToggle={handleToggle} onDelete={handleDelete} />)}
                  {done.length > 0 && (
                    <>
                      <div className="sec-label">完了 ({done.length})</div>
                      {done.map((task) => <TaskRow key={task.id} task={task} onToggle={handleToggle} onDelete={handleDelete} />)}
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      {showModal && <AddModal onClose={() => setShowModal(false)} onSave={handleSave} />}
    </>
  );
}
