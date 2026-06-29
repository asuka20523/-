import React, { useState, useCallback } from 'react';
import './App.css';
import {
  MEDIA_LABELS, MEDIA_BADGE_CLASS, MEDIA_ICON, MEDIA_ICON_STYLE,
  VIEW_TITLES, ACCENT_BAR_COLOR, WEEKDAYS, MEDIA_LIST,
  SEED_TASKS, today, weekEnd, fmtDate, isUrgent,
} from './constants';

/* ───────────────────────────────────────────
   小コンポーネント
─────────────────────────────────────────── */

function DatePill({ date, urgent }) {
  if (!date) return null;
  return (
    <span className={`date-pill${urgent ? ' urgent' : ''}`}>
      <i className="ti ti-flag-2" />
      {fmtDate(date)}
    </span>
  );
}

function StartPill({ date }) {
  if (!date) return null;
  return (
    <span className="date-pill">
      <i className="ti ti-calendar-event" />
      {fmtDate(date)}
    </span>
  );
}

function MediaBadge({ media }) {
  return (
    <span className={`badge ${MEDIA_BADGE_CLASS[media]}`}>
      {MEDIA_LABELS[media]}
    </span>
  );
}

/* ───────────────────────────────────────────
   タスク行（今日/今週/媒体別ビュー）
─────────────────────────────────────────── */
function TaskRow({ task, onToggle, onDelete }) {
  const urgent = isUrgent(task.end) && !task.done;
  return (
    <div className={`task-row${task.done ? ' done' : ''}`}>
      <input
        type="checkbox"
        className="task-cb"
        checked={task.done}
        onChange={() => onToggle(task.id)}
      />
      <span className={`task-name${task.done ? ' done' : ''}`}>{task.name}</span>
      <div className="task-meta">
        <MediaBadge media={task.media} />
        <StartPill date={task.start} />
        <DatePill date={task.end} urgent={urgent} />
      </div>
      <button className="del-btn" onClick={() => onDelete(task.id)}>
        <i className="ti ti-x" />
      </button>
    </div>
  );
}

/* ───────────────────────────────────────────
   タスク行（すべてビュー）
─────────────────────────────────────────── */
function AllTaskRow({ task, onToggle, onDelete }) {
  const urgent = isUrgent(task.end) && !task.done;
  const iconStyle = MEDIA_ICON_STYLE[task.media];
  return (
    <div className={`all-row${task.done ? ' done' : ''}`}>
      <input
        type="checkbox"
        className="task-cb"
        checked={task.done}
        onChange={() => onToggle(task.id)}
      />
      <span className="all-icon" style={iconStyle}>
        <i className={`ti ${MEDIA_ICON[task.media]}`} />
      </span>
      <span className={`all-name${task.done ? ' done' : ''}`}
        style={task.done ? { textDecoration: 'line-through', color: '#A0A8BB' } : {}}>
        {task.name}
      </span>
      <div className="all-right">
        <MediaBadge media={task.media} />
        <StartPill date={task.start} />
        <DatePill date={task.end} urgent={urgent} />
        <button className="del-btn" onClick={() => onDelete(task.id)}>
          <i className="ti ti-x" />
        </button>
      </div>
    </div>
  );
}

/* ───────────────────────────────────────────
   追加モーダル
─────────────────────────────────────────── */
function AddModal({ onClose, onSave }) {
  const [name, setName] = useState('');
  const [media, setMedia] = useState('rakuten');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');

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
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            placeholder="例：商品ページ改善"
          />
        </div>
        <div className="form-row">
          <label>媒体</label>
          <select value={media} onChange={(e) => setMedia(e.target.value)}>
            {MEDIA_LIST.map((m) => (
              <option key={m} value={m}>{MEDIA_LABELS[m]}</option>
            ))}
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

/* ───────────────────────────────────────────
   サイドバー
─────────────────────────────────────────── */
const NAV_VIEWS = [
  { id: 'today', label: '今日',   icon: 'ti-sun',           cls: 'nav-today',   hasCount: true },
  { id: 'week',  label: '今週',   icon: 'ti-calendar-week', cls: 'nav-week',    hasCount: true },
  { id: 'all',   label: 'すべて', icon: 'ti-list',          cls: 'nav-all',     hasCount: true },
];
const NAV_MEDIA = [
  { id: 'rakuten', label: '楽天',   icon: 'ti-shopping-cart',  cls: 'nav-rakuten' },
  { id: 'amazon',  label: 'Amazon', icon: 'ti-box',            cls: 'nav-amazon'  },
  { id: 'yahoo',   label: 'Yahoo',  icon: 'ti-search',         cls: 'nav-yahoo'   },
  { id: 'tiktok',  label: 'TikTok', icon: 'ti-brand-tiktok',   cls: 'nav-tiktok'  },
  { id: 'other',   label: 'その他', icon: 'ti-dots',           cls: 'nav-other'   },
];

function Sidebar({ tab, counts, onTabChange }) {
  return (
    <div className="sidebar">
      <div className="nav-section">ビュー</div>
      {NAV_VIEWS.map(({ id, label, icon, cls, hasCount }) => (
        <button
          key={id}
          className={`nav-item ${cls}${tab === id ? ' active' : ''}`}
          onClick={() => onTabChange(id)}
        >
          <span className="nav-icon"><i className={`ti ${icon}`} /></span>
          <span className="nav-label">{label}</span>
          {hasCount && <span className="nav-count">{counts[id] ?? 0}</span>}
        </button>
      ))}
      <div className="nav-section">媒体</div>
      {NAV_MEDIA.map(({ id, label, icon, cls }) => (
        <button
          key={id}
          className={`nav-item ${cls}${tab === id ? ' active' : ''}`}
          onClick={() => onTabChange(id)}
        >
          <span className="nav-icon"><i className={`ti ${icon}`} /></span>
          <span className="nav-label">{label}</span>
        </button>
      ))}
    </div>
  );
}

/* ───────────────────────────────────────────
   メインアプリ
─────────────────────────────────────────── */
export default function App() {
  const [tasks, setTasks] = useState(SEED_TASKS());
  const [tab, setTab] = useState('today');
  const [sort, setSort] = useState('deadline');
  const [showModal, setShowModal] = useState(false);
  const [nextId, setNextId] = useState(10);

  const t = today();
  const w = weekEnd();

  // カウント
  const counts = {
    today: tasks.filter((x) => x.start === t || x.end === t).length,
    week:  tasks.filter((x) => (x.start >= t && x.start <= w) || (x.end >= t && x.end <= w)).length,
    all:   tasks.length,
  };

  // 統計
  const remaining = tasks.filter((x) => !x.done).length;
  const doneCount = tasks.filter((x) => x.done).length;
  const urgentCount = tasks.filter((x) => !x.done && isUrgent(x.end)).length;

  // フィルタ＆ソート
  const filtered = useCallback(() => {
    let list = [...tasks];
    if (tab === 'today') list = list.filter((x) => x.start === t || x.end === t);
    else if (tab === 'week') list = list.filter((x) => (x.start >= t && x.start <= w) || (x.end >= t && x.end <= w));
    else if (MEDIA_LIST.includes(tab)) list = list.filter((x) => x.media === tab);

    if (sort === 'deadline') list.sort((a, b) => (a.end || '9999') > (b.end || '9999') ? 1 : -1);
    else if (sort === 'start') list.sort((a, b) => (a.start || '9999') > (b.start || '9999') ? 1 : -1);
    else list.sort((a, b) => b.ts - a.ts);
    return list;
  }, [tasks, tab, sort, t, w]);

  const handleToggle = (id) => {
    setTasks((prev) => prev.map((x) => x.id === id ? { ...x, done: !x.done } : x));
  };
  const handleDelete = (id) => {
    setTasks((prev) => prev.filter((x) => x.id !== id));
  };
  const handleSave = ({ name, media, start, end }) => {
    setTasks((prev) => [{ id: nextId, name, media, start, end, done: false, ts: Date.now() }, ...prev]);
    setNextId((n) => n + 1);
  };

  // ツールバーサブテキスト
  const viewSub = (() => {
    if (tab === 'today') {
      const d = new Date();
      return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日（${WEEKDAYS[d.getDay()]}）`;
    }
    if (tab === 'week') return `今週: ${fmtDate(t)} 〜 ${fmtDate(w)}`;
    return '';
  })();

  const list = filtered();
  const active = list.filter((x) => !x.done);
  const done = list.filter((x) => x.done);

  return (
    <>
      <div className="app">
        {/* トップバー */}
        <div className="topbar">
          <div className="app-title">
            <i className="ti ti-layout-kanban" />
            EC タスク
          </div>
          <div className="stats-row">
            <div className="sc sc-all"><b>{remaining}</b> 残り</div>
            <div className="sc sc-done"><b>{doneCount}</b> 完了</div>
            <div className="sc sc-urg"><b>{urgentCount}</b> 期限切れ</div>
          </div>
        </div>

        <div className="body">
          {/* サイドバー */}
          <Sidebar tab={tab} counts={counts} onTabChange={setTab} />

          {/* メインエリア */}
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
                    <i className="ti ti-plus" /> 追加
                  </button>
                </div>
              </div>
            </div>

            <div className="task-scroll">
              {list.length === 0 && (
                <div className="empty-state">
                  <i className="ti ti-inbox" />
                  <span>タスクがありません</span>
                </div>
              )}

              {tab === 'all' ? (
                list.map((task) => (
                  <AllTaskRow key={task.id} task={task} onToggle={handleToggle} onDelete={handleDelete} />
                ))
              ) : (
                <>
                  {active.map((task) => (
                    <TaskRow key={task.id} task={task} onToggle={handleToggle} onDelete={handleDelete} />
                  ))}
                  {done.length > 0 && (
                    <>
                      <div className="sec-label">完了 ({done.length})</div>
                      {done.map((task) => (
                        <TaskRow key={task.id} task={task} onToggle={handleToggle} onDelete={handleDelete} />
                      ))}
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 追加モーダル */}
      {showModal && (
        <AddModal onClose={() => setShowModal(false)} onSave={handleSave} />
      )}
    </>
  );
}
