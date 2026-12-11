import { useEffect, useRef, useState } from 'react';
import { CalendarOutlined, CaretUpOutlined, CaretDownOutlined, LeftOutlined, RightOutlined, CheckCircleFilled } from '@ant-design/icons';
import { Dialog } from './pages.jsx';
import { BatchExportHistory } from './BatchExportHistory.jsx';
import { getPeople, useDemoState } from './demo-store.js';

export function BatchExportPage({ events, notify }) {
  const [draft, setDraft] = useState({name:'', start:'', end:'', unit:'', status:''});
  const [filter, setFilter] = useState(draft);
  const [selected, setSelected] = useState([]);
  const [sort, setSort] = useState({field:null, direction:1});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [history, setHistory] = useState(false);
  const [confirmation,setConfirmation] = useState(null);
  const [success,setSuccess] = useState(false);
  const timer=useRef(null);
  useEffect(()=>()=>window.clearTimeout(timer.current),[]);
  const [logs, setLogs] = useDemoState('batch-exports', []);
  const selectAll = useRef(null);
  const unitOf = event => event.unit || (event.id >= 687 ? '行動發展部' : '經濟日報新聞部');
  const units = [...new Set(events.map(unitOf))];
  const statuses = [...new Set(['報名中','活動未發布','未開放報名','報名已截止','活動已結束',...events.map(event => event.status)])];
  const list = events.filter(event => event.name.toLocaleLowerCase().includes(filter.name.trim().toLocaleLowerCase()) && (!filter.unit || unitOf(event) === filter.unit) && (!filter.status || event.status === filter.status) && (!filter.start || event.eventStart >= filter.start) && (!filter.end || event.eventStart <= filter.end));
  if (sort.field) list.sort((a,b) => String(a[sort.field] || '').localeCompare(String(b[sort.field] || '')) * sort.direction || b.id - a.id);
  const pages = Math.max(1, Math.ceil(list.length / size));
  const current = Math.min(page, pages);
  const visible = list.slice((current - 1) * size, current * size);
  const selectedOnPage = visible.filter(event => selected.includes(event.id)).length;
  useEffect(() => { if (selectAll.current) selectAll.current.indeterminate = selectedOnPage > 0 && selectedOnPage < visible.length; }, [selectedOnPage, visible.length]);
  const numbers = Array.from({length:pages}, (_,i) => i+1).filter(value => pages <= 9 || value === 1 || value === pages || (current <= 4 ? value <= 6 : current >= pages - 3 ? value >= pages - 5 : Math.abs(value-current) <= 2));
  const update = (field, value) => setDraft(previous => ({...previous, [field]:value}));
  const sortBy = field => { setSort(previous => ({field, direction:previous.field === field ? -previous.direction : 1})); setPage(1); };
  const range = (start,end) => start && end ? `${start} ～ ${end}` : '尚未設定';
  const exportSelected = () => {
    const activities = confirmation || [];
    if(!activities.length)return;
    const columns = ['活動 ID','活動名稱','姓名','Email','報到序號','報到狀態'];
    const createdAt=Date.now();
    let rows=[],status='完成';
    try{rows=activities.flatMap(event => getPeople(event.id).map(person => [event.id,event.name,person.name,person.email,person.code,person.status]));}catch{status='失敗';}
    setLogs(previous => [{id:Math.max(previous.length,...previous.map(log=>Number(log.id)||0))+1,createdAt,time:new Date(createdAt).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'}),operator:'charlie.chen@gmail.com',status,count:activities.length,activityIds:activities.map(activity=>activity.id),columns,rows},...previous]);
    setConfirmation(null);setSelected([]);setSuccess(true);
    window.clearTimeout(timer.current);timer.current=window.setTimeout(()=>setSuccess(false),5000);
  };
  return <div className="batch-export-page">
    {success&&<div className="sales-export-success" role="status"><CheckCircleFilled/><span>匯出作業已建立，請稍後至「查看匯出紀錄」下載</span></div>}
    <div className="page-heading"><h1>活動名單批次匯出</h1></div>
    <form className="batch-export-search" onSubmit={event => { event.preventDefault(); setFilter({...draft}); setPage(1); }}>
      <input aria-label="搜尋活動名稱" placeholder="搜尋活動名稱" value={draft.name} onChange={event => update('name',event.target.value)} />
      <div className="date-range"><CalendarOutlined /><label><span>{draft.start || '活動開始日（起）'}</span><input type="date" aria-label="活動開始日（起）" value={draft.start} onChange={event => update('start',event.target.value)} /></label><span className="range-mark">～</span><label><span>{draft.end || '活動開始日（迄）'}</span><input type="date" aria-label="活動開始日（迄）" value={draft.end} min={draft.start || undefined} onChange={event => update('end',event.target.value)} /></label></div>
      <select aria-label="單位" value={draft.unit} onChange={event => update('unit',event.target.value)}><option value="">全部單位</option>{units.map(unit => <option key={unit}>{unit}</option>)}</select>
      <select aria-label="活動狀態" value={draft.status} onChange={event => update('status',event.target.value)}><option value="">全部狀態</option>{statuses.map(status => <option key={status}>{status}</option>)}</select>
      <button className="primary-button" type="submit">搜尋</button>
    </form>
    <div className="batch-export-actions"><button className="primary-button" disabled={!selected.length} onClick={()=>setConfirmation(events.filter(event=>selected.includes(event.id)))}>批次匯出 Excel</button><button className="secondary-button" onClick={() => {setSuccess(false);setHistory(true);}}>查看匯出紀錄</button></div>
    <section className="registration-list-card batch-export-card" aria-label="批次匯出活動列表"><div className="table-scroll"><table className="batch-export-table">
      <colgroup>{['check','id','status','name','unit','signupStart','eventStart'].map(field => <col key={field} className={`batch-col-${field}`} />)}</colgroup>
      <thead><tr><th><input ref={selectAll} type="checkbox" aria-label="全選本頁活動" checked={visible.length > 0 && selectedOnPage === visible.length} onChange={event => setSelected(previous => event.target.checked ? [...new Set([...previous,...visible.map(activity => activity.id)])] : previous.filter(id => !visible.some(activity => activity.id === id)))} /></th>{[['活動 ID',null],['活動狀態',null],['活動名稱',null],['單位名稱',null],['報名時間','signupStart'],['活動時間','eventStart']].map(([label,field]) => <th key={label} aria-sort={field ? sort.field === field ? sort.direction === 1 ? 'ascending' : 'descending' : 'none' : undefined}>{field ? <button className="staff-sort-button" onClick={() => sortBy(field)} aria-label={`依${label}排序`}><span>{label}</span><span className="staff-sort-icons" aria-hidden="true"><CaretUpOutlined className={sort.field === field && sort.direction === 1 ? 'active' : ''}/><CaretDownOutlined className={sort.field === field && sort.direction === -1 ? 'active' : ''}/></span></button> : label}</th>)}</tr></thead>
      <tbody>{visible.map(event => <tr key={event.id}><td><input type="checkbox" aria-label={`選取活動 ${event.id}`} checked={selected.includes(event.id)} onChange={change => setSelected(previous => change.target.checked ? [...previous,event.id] : previous.filter(id => id !== event.id))} /></td><td>{event.id}</td><td><span className={`status-badge ${event.status === '報名中' ? 'open' : ['活動未發布','未開放報名'].includes(event.status) ? 'unpublished' : event.status === '報名已截止' ? 'closed' : 'ended'}`}>{event.status}</span></td><td title={event.name}>{event.name}</td><td title={unitOf(event)}>{unitOf(event)}</td><td>{range(event.signupStart,event.signupEnd)}</td><td>{range(event.eventStart,event.eventEnd)}</td></tr>)}{!visible.length && <tr><td colSpan="7" className="empty-state">暫無活動資料</td></tr>}</tbody>
    </table></div>
    <div className="table-footer registration-footer"><div>第 {list.length ? (current-1)*size+1 : 0} 到第 {Math.min(current*size,list.length)} 項記錄，總共 {list.length} 項記錄 每頁顯示 <select aria-label="每頁顯示筆數" value={size} onChange={event => {setSize(Number(event.target.value));setPage(1);}}>{[10,20,50,100].map(value => <option key={value}>{value}</option>)}</select> 項記錄</div><nav className="pagination" aria-label="批次匯出分頁"><button aria-label="上一頁" disabled={current === 1} onClick={() => setPage(current-1)}><LeftOutlined /></button>{numbers.map((value,index) => <span key={value} className="registration-page-item">{index > 0 && value-numbers[index-1] > 1 && <span>…</span>}<button aria-label={`第 ${value} 頁`} aria-current={current === value ? 'page' : undefined} className={current === value ? 'active' : ''} onClick={() => setPage(value)}>{value}</button></span>)}<button aria-label="下一頁" disabled={current === pages} onClick={() => setPage(current+1)}><RightOutlined /></button><span className="jump-label">前往</span><input aria-label="前往頁碼" type="number" min="1" max={pages} value={current} onChange={event => setPage(Math.max(1,Math.min(pages,Number(event.target.value)||1)))} /><span>頁</span></nav></div>
    </section>
    {confirmation&&<Dialog className="program-dialog batch-confirm-dialog" title="批次匯出 Excel" close={()=>setConfirmation(null)}><p>即將匯出以下 <strong>{confirmation.length}</strong> 個活動的報名名單：</p><ul>{confirmation.map(activity=><li key={activity.id}>{activity.name}</li>)}</ul><div className="program-dialog-actions"><button className="secondary-button" onClick={()=>setConfirmation(null)}>取消</button><button className="primary-button" onClick={exportSelected}>確認匯出</button></div></Dialog>}
    {history && <BatchExportHistory logs={logs} close={()=>setHistory(false)}/>}
  </div>;
}
