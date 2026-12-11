import { useEffect, useRef, useState } from 'react';
import { CloseOutlined } from '@ant-design/icons';
import { QRPage as CameraQRPage } from './QRPage.jsx';
import { getPeople, useDemoRevision, useDemoState } from './demo-store.js';
import { DetailPage } from './DetailPage.jsx';
import { SalesReportPage } from './SalesReportPage.jsx';
import { UsageStatement } from './UsageStatement.jsx';
import { StaffPage } from './StaffPage.jsx';
import { SystemPage } from './SystemPage.jsx';
import { ReportsPage } from './ReportsPage.jsx';
import { PaidActivityList } from './PaidActivityList.jsx';
import { RegistrationList } from './RegistrationList.jsx';
import { BatchExportPage } from './BatchExportPage.jsx';
import { StaffEditor } from './StaffEditor.jsx';
import { ReportDetail } from './ReportDetail.jsx';
import { SalesDetail } from './SalesDetail.jsx';
import { MerchandiseDetail } from './MerchandiseDetail.jsx';
import { RosterDetail } from './RosterDetail.jsx';
import * as XLSX from 'xlsx';

export function downloadExcel(name, columns, rows) {
  const sheet=XLSX.utils.aoa_to_sheet([columns,...rows]);
  const book=XLSX.utils.book_new();XLSX.utils.book_append_sheet(book,sheet,'報表');
  XLSX.writeFile(book,`${name}.xlsx`);
}

export const sections = {
  registrations: '名單與報到管理', 'batch-export': '活動名單批次匯出', merchandise: '商品管理', sales: '銷售紀錄', 'sales/report': '銷售統計報表', reports: '活動成效統計',
  'admin/units': '單位管理', 'admin/roles': '角色管理', 'admin/programs': '選單管理', 'admin/cross-platforms': '協作平台管理', 'admin/staff': '使用者管理', qrcodescan: 'QRCode掃描', 'usage-statement': '平台使用聲明',
};

export function downloadCSV(name, columns, rows) {
  const quote = value => `"${String(value ?? '').replaceAll('"', '""').replace(/^[=+@-]/, "'$&")}"`;
  const data = '\uFEFF' + [columns, ...rows].map(row => row.map(quote).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([data], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = `${name}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 500);
}

const configs = {
  'admin/units': { columns: ['單位名稱','CAS BU ID','金流商店代碼','金流商店 Token'], rows: [['行動發展部','1001','DEMO001','••••••••'],['經濟日報新聞部','1002','DEMO002','••••••••'],['經濟日報工服部','1003','DEMO003','••••••••']] },
  'admin/roles': { columns: ['角色名稱','說明','標籤','啟用狀態','備註'], rows: [['系統管理者','管理平台全部功能','admin','啟用',''],['活動管理者','活動及報名名單管理','manager','啟用',''],['報到人員','執行現場報到','checkin','啟用','']], extra:['選單管理','可見單位'] },
  'admin/programs': { columns: ['功能名稱','程式連結','啟用狀態','上層功能uid','排序','備註'], rows: [['活動管理','/activities','啟用','0','1',''],['名單與報到管理','/registrations','啟用','0','2',''],['商品管理','/merchandise','啟用','付費管理','3','']] },
  'admin/cross-platforms': { columns:['協作平台名稱','功能型態','啟用狀態'], rows:[['會員登入示範','會員登入','啟用'],['身分識別示範','身分識別','停用']], extra:['Lambda ARN','必填參數','備註'] },
  'admin/staff': { columns:['姓名','使用者帳號','單位','角色','管理活動數量'], rows:[['Demo 管理員','admin@example.com','行動發展部','系統管理者','20'],['Demo 工作人員','staff@example.com','經濟日報新聞部','活動管理者','6']], extra:['啟用狀態'] },
};

function Field({ label, value, onChange, required }) {
  const options = label === '啟用狀態' ? ['啟用','停用'] : label === '功能型態' ? ['會員登入','身分識別','報名成功通知'] : label === '角色' ? ['系統管理者','活動管理者','報到人員'] : null;
  return <label className="form-row"><span>{required && <em>* </em>}{label}</span>{options ? <select value={value || options[0]} onChange={e=>onChange(e.target.value)}>{options.map(o=><option key={o}>{o}</option>)}</select> : <input required={required} value={value || ''} onChange={e=>onChange(e.target.value)} placeholder={`請輸入${label}`} />}</label>;
}

export function Dialog({ title, close, children, className = '' }) {
  const dialog=useRef(null);const onClose=useRef(close);onClose.current=close;
  useEffect(()=>{const previous=document.activeElement;const buttons=()=>Array.from(dialog.current.querySelectorAll('button:not(:disabled),input:not(:disabled),select,textarea,[tabindex="0"]'));buttons()[0]?.focus();const keydown=e=>{if(e.key==='Escape'){e.preventDefault();onClose.current();}if(e.key==='Tab'){const list=buttons();const first=list[0],last=list.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}};document.addEventListener('keydown',keydown);return()=>{document.removeEventListener('keydown',keydown);previous?.focus?.();};},[]);
  return <div className="modal-backdrop" onMouseDown={close}><div ref={dialog} className={`modal page-dialog ${className}`} role="dialog" aria-modal="true" aria-label={title} onMouseDown={e=>e.stopPropagation()}><div className="dialog-title"><h2>{title}</h2><button type="button" className="icon-button" onClick={close} aria-label="關閉"><CloseOutlined /></button></div>{children}</div></div>;
}

export function DataTable({ columns, rows, actions, selectable, selected = [], setSelected }) {
  return <div className="table-card secondary-table"><div className="table-scroll"><table><thead><tr>{selectable && <th className="check-cell"><input aria-label="全選" type="checkbox" checked={rows.length > 0 && selected.length === rows.length} onChange={e=>setSelected(e.target.checked ? rows.map((_,i)=>i) : [])} /></th>}{columns.map(c=><th key={c}>{c}</th>)}{actions && <th>操作</th>}</tr></thead><tbody>{rows.map((row,i)=><tr key={i}>{selectable && <td className="check-cell"><input aria-label={`選取第 ${i+1} 筆`} type="checkbox" checked={selected.includes(i)} onChange={e=>setSelected(e.target.checked ? [...selected,i] : selected.filter(x=>x!==i))} /></td>}{row.map((v,j)=><td key={j}>{v}</td>)}{actions && <td><div className="row-actions">{actions(i)}</div></td>}</tr>)}{!rows.length && <tr><td className="empty-state" colSpan={columns.length+(actions?1:0)+(selectable?1:0)}>暫無資料</td></tr>}</tbody></table></div><div className="table-footer">總共 {rows.length} 項記錄</div></div>;
}

function AdminPage({ route, notify }) {
  const cfg = configs[route];
  const [rows,setRows] = useState(()=>{ try { return JSON.parse(localStorage.getItem(`demo:${route}`)) || cfg.rows; } catch { return cfg.rows; } });
  const [query,setQuery] = useState(''); const [search,setSearch] = useState(''); const [edit,setEdit] = useState(null); const [form,setForm] = useState({}); const [selected,setSelected] = useState([]); const [tab,setTab] = useState('樣本管理');
  const persist = next => {setRows(next); try {localStorage.setItem(`demo:${route}`,JSON.stringify(next));} catch {notify('瀏覽器未開放本機儲存，本次操作仍有效');}};
  const filtered = rows.filter(r=>r.join(' ').toLowerCase().includes(search.toLowerCase()));
  const storedFields = [...cfg.columns, ...(cfg.extra || [])];
  const fields = storedFields.filter(x=>x!=='管理活動數量');
  const open = index => {setEdit(index);setForm(Object.fromEntries(storedFields.map(f=>[f,index < 0 ? '' : rows[index][storedFields.indexOf(f)] || ''])));};
  const remove = () => {persist(rows.filter(r=>!selected.some(i=>filtered[i]===r)));setSelected([]);notify('已刪除所選示範資料');};
  return <><div className="page-heading"><h1>{sections[route]}</h1><button className="primary-button add-button" onClick={()=>open(-1)}>新增</button></div>
    <form className="simple-filters" onSubmit={e=>{e.preventDefault();setSearch(query);setSelected([]);}}><input placeholder={route==='admin/staff'?'搜尋姓名、帳號、單位、角色...':`搜尋${cfg.columns[0]}...`} value={query} onChange={e=>setQuery(e.target.value)} /><button className="primary-button">搜尋</button><button type="button" className="secondary-button" disabled={!selected.length} onClick={remove}>刪除</button></form>
    {tab==='發送紀錄'?<DataTable columns={['發送類型','報名者編號','平台紀錄編號','發送者','發送時間']} rows={[]} />:<DataTable columns={cfg.columns} rows={filtered.map(r=>r.slice(0,cfg.columns.length))} selectable selected={selected} setSelected={setSelected} actions={i=><button className="primary-button compact" onClick={()=>open(rows.indexOf(filtered[i]))}>編輯</button>} />}
    {edit!==null && <Dialog title={`${edit<0?'新增':'編輯'}${sections[route].replace('管理','')}`} close={()=>setEdit(null)}><form onSubmit={e=>{e.preventDefault();const row=storedFields.map(f=>form[f] || (f==='啟用狀態'?'啟用':f==='管理活動數量'?'0':''));persist(edit<0?[...rows,row]:rows.map((r,i)=>i===edit?row:r));setEdit(null);notify('已儲存');}}>{fields.map((f,i)=><Field key={f} label={f} value={form[f]} required={i===0} onChange={v=>setForm({...form,[f]:v})} />)}<div className="form-actions"><button type="button" className="secondary-button" onClick={()=>setEdit(null)}>取消</button><button className="primary-button">確認</button></div></form></Dialog>}
  </>;
}

function EventPages({ route, events, navigate, notify }) {
  useDemoRevision();
  const [query,setQuery]=useState('');const [search,setSearch]=useState('');const [selected,setSelected]=useState([]); const [unit,setUnit]=useState('全部單位');const [status,setStatus]=useState('全部狀態');const [start,setStart]=useState('');const [end,setEnd]=useState('');const [history,setHistory]=useState(false);const [logs,setLogs]=useDemoState('batch-exports',[]);
  const batch=route==='batch-export', reports=route==='reports';
  const list=events.filter(e=>(!['sales','merchandise'].includes(route)||e.type==='付費') && e.name.includes(search) && (status==='全部狀態'||e.status===status) && (unit==='全部單位'||(e.id>=687?'行動發展部':'經濟日報新聞部')===unit) && (!start||e.eventStart>=start) && (!end||e.eventStart<=end));
  const columns=batch?['活動 ID','活動狀態','活動名稱','單位名稱','報名時間','活動時間']:reports?['活動ID','活動名稱','活動類型','活動報到率(%)','報名總人數','報到總人數']:['活動狀態','活動ID','活動名稱','活動日期','報名時間',...(route==='registrations'?['活動類型','報名人數']:[])];
  const count=e=>getPeople(e.id).length;
  const checked=e=>getPeople(e.id).filter(p=>p.status==='已報到').length;
  const rows=list.map(e=>batch?[e.id,e.status,e.name,e.id>=687?'行動發展部':'經濟日報新聞部',`${e.signupStart} ～ ${e.signupEnd}`,`${e.eventStart} ～ ${e.eventEnd}`]:reports?[e.id,e.name,e.type,count(e)?(100*checked(e)/count(e)).toFixed(2):'0.00',count(e),checked(e)]:[e.status,e.id,e.name,`${e.eventStart} ～ ${e.eventEnd}`,`${e.signupStart} ～ ${e.signupEnd}`,...(route==='registrations'?[e.type,count(e)]:[])]);
  return <><div className="page-heading"><h1>{sections[route]}</h1></div><form className="simple-filters" onSubmit={e=>{e.preventDefault();setSearch(query);setSelected([]);}}><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="搜尋活動名稱..." />{batch && <><input aria-label="活動開始日（起）" type="date" value={start} onChange={e=>setStart(e.target.value)} /><span>～</span><input aria-label="活動開始日（迄）" type="date" value={end} onChange={e=>setEnd(e.target.value)} /><select value={unit} onChange={e=>setUnit(e.target.value)}>{['全部單位','行動發展部','經濟日報新聞部'].map(x=><option key={x}>{x}</option>)}</select><select value={status} onChange={e=>setStatus(e.target.value)}>{['全部狀態','報名中','未開放報名','活動已結束'].map(x=><option key={x}>{x}</option>)}</select></>}<button className="primary-button">搜尋</button></form>
  {batch && <div className="toolbar"><button className="primary-button" disabled={!selected.length} onClick={()=>{const exportColumns=['活動 ID','活動名稱','姓名','Email','報到序號','報到狀態'];const exportRows=selected.flatMap(i=>getPeople(list[i].id).map(p=>[list[i].id,list[i].name,p.name,p.email,p.code,p.status]));downloadExcel('活動名單',exportColumns,exportRows);setLogs(previous=>[{time:new Date().toLocaleString('zh-TW'),count:selected.length,columns:exportColumns,rows:exportRows},...previous]);notify('已下載 Excel 活動名單');}}>批次匯出 Excel（{selected.length}）</button><button className="secondary-button" onClick={()=>setHistory(true)}>查看匯出紀錄</button></div>}
  <DataTable columns={columns} rows={rows} selectable={batch} selected={selected} setSelected={setSelected} actions={batch?null:i=><button className="primary-button compact" onClick={()=>navigate(`${route}/${list[i].id}`)}>{reports?'查看':'管理'}</button>} />
  {history && <Dialog title="匯出紀錄" close={()=>setHistory(false)}><DataTable columns={['匯出時間','狀態','活動數','報名人數']} rows={logs.map(l=>[l.time,'完成',l.count,l.rows.length])} actions={i=><button className="primary-button compact" onClick={()=>downloadExcel('活動名單',logs[i].columns,logs[i].rows)}>下載</button>} /></Dialog>}</>;
}


export function OtherPages(props) {
  const {route}=props;
  if(route.startsWith('registrations/'))return <RosterDetail key={route} {...props}/>;
  if(route.startsWith('merchandise/'))return <MerchandiseDetail key={route} {...props}/>;
  if(route.startsWith('sales/')&&route!=='sales/report')return <SalesDetail key={route} {...props}/>;
  if(route.startsWith('reports/'))return <ReportDetail key={route} {...props}/>;
  if(route.startsWith('admin/staff/'))return <StaffEditor key={route} {...props}/>;
  if(route==='registrations')return <RegistrationList {...props}/>;
  if(route==='batch-export')return <BatchExportPage {...props}/>;
  if(route==='reports')return <ReportsPage {...props}/>;
  if(route==='sales'||route==='merchandise')return <PaidActivityList key={route} {...props}/>;
  if(route==='admin/staff')return <StaffPage {...props}/>;
  if(['admin/units','admin/cross-platforms','admin/roles','admin/programs'].includes(route))return <SystemPage key={route} {...props}/>;
  if(configs[route])return <AdminPage key={route} {...props} />;
  if(route==='sales/report')return <SalesReportPage {...props} />;
  if(route==='qrcodescan')return <CameraQRPage {...props} />;
  if(route==='usage-statement')return <UsageStatement/>;
  if(route.split('/').length===2 && !sections[route])return <DetailPage key={route} {...props}/>;
  return <EventPages key={route} {...props}/>;
}
