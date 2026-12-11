import { useEffect, useRef, useState } from 'react';
import { CaretUpOutlined, CaretDownOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons';
import { Dialog } from './pages.jsx';
import { useStaffData } from './useStaffData.js';
import { getStaffView, staffColumns } from './staff-data.js';

function SelectionCheckbox({checked,mixed,onChange,label}) {
  const ref=useRef(null);
  useEffect(()=>{ref.current.indeterminate=mixed;},[mixed]);
  return <input ref={ref} type="checkbox" checked={checked} onChange={onChange} aria-label={label} aria-checked={mixed?'mixed':checked}/>;
}

export function StaffPage({notify,navigate,events}) {
  const {rows,setRows}=useStaffData(events);
  const [draft,setDraft]=useState('');const [query,setQuery]=useState('');
  const [sort,setSort]=useState({column:null,direction:'ascending'});
  const [selected,setSelected]=useState([]);const [page,setPage]=useState(1);const [pageSize,setPageSize]=useState(20);
  const [confirmDelete,setConfirmDelete]=useState(false);
  const view=getStaffView(rows,{query,...sort});
  const pageCount=Math.max(1,Math.ceil(view.length/pageSize));const currentPage=Math.min(page,pageCount);
  const visible=view.slice((currentPage-1)*pageSize,currentPage*pageSize);
  const selectedOnPage=visible.filter(({id})=>selected.includes(id)).length;
  const toggleSort=column=>{setSort(previous=>previous.column!==column?{column,direction:'ascending'}:previous.direction==='ascending'?{column,direction:'descending'}:{column:null,direction:'ascending'});setPage(1);};
  const open=id=>navigate(id<0?'admin/staff/new':`admin/staff/edit/${encodeURIComponent(rows[id][1])}`);
  const pages=pageCount<=7?Array.from({length:pageCount},(_,i)=>i+1):[1,...(currentPage>4?['before']:[]),...Array.from({length:5},(_,i)=>Math.max(2,Math.min(currentPage-2,pageCount-5))+i).filter(p=>p<pageCount),...(currentPage<pageCount-3?['after']:[]),pageCount];
  return <div className="staff-page">
    <div className="page-heading"><h1>使用者管理</h1><div className="staff-heading-actions"><button className="primary-button" onClick={()=>open(-1)}>新增</button><button className="staff-delete-button" disabled={!selected.length} onClick={()=>setConfirmDelete(true)}>刪除</button></div></div>
    <form className="staff-search" onSubmit={e=>{e.preventDefault();setQuery(draft);setPage(1);setSelected([]);}}><input aria-label="搜尋使用者" placeholder="搜尋姓名、帳號、單位、角色..." value={draft} onChange={e=>setDraft(e.target.value)}/><button className="primary-button">搜尋</button></form>
    <section className="staff-table-card" aria-label="使用者列表"><div className="table-scroll"><table className="staff-table"><colgroup><col className="staff-check-col"/><col className="staff-name-col"/><col className="staff-account-col"/><col className="staff-unit-col"/><col className="staff-role-col"/><col className="staff-count-col"/><col className="staff-action-col"/></colgroup><thead><tr><th><SelectionCheckbox checked={visible.length>0&&selectedOnPage===visible.length} mixed={selectedOnPage>0&&selectedOnPage<visible.length} label="選取本頁全部使用者" onChange={e=>setSelected(previous=>e.target.checked?[...new Set([...previous,...visible.map(r=>r.id)])]:previous.filter(id=>!visible.some(r=>r.id===id)))}/></th>{staffColumns.map((label,index)=><th key={label} aria-sort={sort.column===index?sort.direction:'none'}><button type="button" className="staff-sort-button" onClick={()=>toggleSort(index)} aria-label={`依${label}排序`} title="點擊切換升冪、降冪與原始順序"><span>{label}</span><span className="staff-sort-icons" aria-hidden="true"><CaretUpOutlined className={sort.column===index&&sort.direction==='ascending'?'active':''}/><CaretDownOutlined className={sort.column===index&&sort.direction==='descending'?'active':''}/></span></button></th>)}<th>操作</th></tr></thead>
    <tbody>{visible.map(({id,row})=><tr key={id} className={selected.includes(id)?'selected':''}><td><input type="checkbox" aria-label={`選取使用者 ${row[1]}`} checked={selected.includes(id)} onChange={e=>setSelected(previous=>e.target.checked?[...previous,id]:previous.filter(value=>value!==id))}/></td>{row.slice(0,5).map((value,index)=><td key={index}>{value}</td>)}<td><button className="secondary-button compact" onClick={()=>open(id)}>編輯</button></td></tr>)}{!visible.length&&<tr><td colSpan="7" className="empty-state">暫無資料</td></tr>}</tbody></table></div>
    <div className="table-footer staff-footer"><div>第 {view.length?(currentPage-1)*pageSize+1:0} 到第 {Math.min(currentPage*pageSize,view.length)} 項記錄，總共 {view.length} 項記錄 每頁顯示 <select value={pageSize} onChange={e=>{setPageSize(Number(e.target.value));setPage(1);}} aria-label="使用者每頁顯示筆數">{[10,20,50,100].map(n=><option key={n}>{n}</option>)}</select> 項記錄</div><div className="pagination" aria-label="使用者分頁"><button aria-label="上一頁" disabled={currentPage===1} onClick={()=>setPage(currentPage-1)}><LeftOutlined/></button>{pages.map(p=>typeof p==='number'?<button key={p} className={currentPage===p?'active':''} onClick={()=>setPage(p)} aria-current={currentPage===p?'page':undefined}>{p}</button>:<span key={p}>…</span>)}<button aria-label="下一頁" disabled={currentPage===pageCount} onClick={()=>setPage(currentPage+1)}><RightOutlined/></button><span className="jump-label">前往</span><input type="number" min="1" max={pageCount} value={currentPage} onChange={e=>setPage(Math.max(1,Math.min(pageCount,Number(e.target.value)||1)))} aria-label="使用者前往頁碼"/><span>頁</span></div></div>
    </section>
    {confirmDelete&&<Dialog title="刪除使用者" close={()=>setConfirmDelete(false)}><p>確定刪除已選取的 {selected.length} 位使用者？</p><div className="form-actions"><button className="secondary-button" onClick={()=>setConfirmDelete(false)}>取消</button><button className="staff-delete-button" onClick={()=>{setRows(previous=>previous.filter((_,id)=>!selected.includes(id)));setSelected([]);setConfirmDelete(false);notify('已刪除選取的使用者');}}>確認刪除</button></div></Dialog>}
  </div>;
}
