import { useState } from 'react';
import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import { getPeople, useDemoRevision } from './demo-store.js';

export function RegistrationList({ events, navigate }) {
  useDemoRevision();
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const list = events.filter(event => event.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  const totalPages = Math.max(1, Math.ceil(list.length / size));
  const current = Math.min(page, totalPages);
  const visible = list.slice((current - 1) * size, current * size);
  const numbers = Array.from({ length: totalPages }, (_, i) => i + 1).filter(value => totalPages <= 9 || value === 1 || value === totalPages || (current <= 4 ? value <= 6 : current >= totalPages - 3 ? value >= totalPages - 5 : Math.abs(value - current) <= 2));
  const dateRange = (start, end) => start && end ? `${start} ～ ${end}` : '尚未設定';
  return <div className="registration-list-page">
    <div className="page-heading"><h1>名單與報到管理</h1></div>
    <form className="registration-search" onSubmit={event => { event.preventDefault(); setQuery(draft); setPage(1); }}>
      <input aria-label="搜尋活動名稱" placeholder="搜尋活動名稱..." value={draft} onChange={event => setDraft(event.target.value)} />
      <button className="primary-button" type="submit">搜尋</button>
    </form>
    <section className="registration-list-card" aria-label="名單與報到管理活動列表">
      <div className="table-scroll"><table className="registration-list-table">
        <colgroup>{['status','id','name','event-date','signup-date','type','count','action'].map(name => <col key={name} className={`registration-col-${name}`} />)}</colgroup>
        <thead><tr>{['活動狀態','活動ID','活動名稱','活動日期','報名時間','活動類型','報名人數','操作'].map(label => <th key={label}>{label}</th>)}</tr></thead>
        <tbody>{visible.map(event => {
          const tone = event.status === '報名中' ? 'open' : ['活動未發布','未開放報名'].includes(event.status) ? 'unpublished' : event.status === '報名已截止' ? 'closed' : 'ended';
          return <tr key={event.id}>
            <td><span className={`status-badge ${tone}`}>{event.status}</span></td><td>{event.id}</td>
            <td title={event.name}>{event.name}</td><td>{dateRange(event.eventStart, event.eventEnd)}</td><td>{dateRange(event.signupStart, event.signupEnd)}</td>
            <td><span className={`type-badge ${event.type === '付費' ? 'paid' : ''}`}>{event.type}</span></td><td>{getPeople(event.id).length}</td>
            <td><button className="primary-button compact" onClick={() => navigate(`registrations/${event.id}`)}>管理</button></td>
          </tr>;
        })}{!visible.length && <tr><td colSpan="8" className="empty-state">暫無活動資料</td></tr>}</tbody>
      </table></div>
      <div className="table-footer registration-footer">
        <div>第 {list.length ? (current - 1) * size + 1 : 0} 到第 {Math.min(current * size, list.length)} 項記錄，總共 {list.length} 項記錄 每頁顯示 <select aria-label="每頁顯示筆數" value={size} onChange={event => { setSize(Number(event.target.value)); setPage(1); }}>{[10,20,50,100].map(value => <option key={value}>{value}</option>)}</select> 項記錄</div>
        <nav className="pagination" aria-label="名單與報到管理分頁">
          <button aria-label="上一頁" disabled={current === 1} onClick={() => setPage(current - 1)}><LeftOutlined /></button>
          {numbers.map((value, index) => <span className="registration-page-item" key={value}>{index > 0 && value - numbers[index - 1] > 1 && <span aria-hidden="true">…</span>}<button className={value === current ? 'active' : ''} aria-current={value === current ? 'page' : undefined} aria-label={`第 ${value} 頁`} onClick={() => setPage(value)}>{value}</button></span>)}
          <button aria-label="下一頁" disabled={current === totalPages} onClick={() => setPage(current + 1)}><RightOutlined /></button>
          <span className="jump-label">前往</span><input type="number" aria-label="前往頁碼" min="1" max={totalPages} value={current} onChange={event => setPage(Math.max(1, Math.min(totalPages, Number(event.target.value) || 1)))} /><span>頁</span>
        </nav>
      </div>
    </section>
  </div>;
}
