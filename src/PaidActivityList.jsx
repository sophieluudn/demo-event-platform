import { useState } from 'react';
import { CaretUpOutlined, CaretDownOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons';

function displayTime(value,end=false) {
  if(!value)return '';
  return value.length===10?`${value} ${end?'23:59:59':'00:00:00'}`:value.replace('T',' ');
}

export function PaidActivityList({route,events,navigate}) {
  const merchandise=route==='merchandise';const title=merchandise?'商品管理':'銷售紀錄';
  const [draft,setDraft]=useState('');const [query,setQuery]=useState('');const [sort,setSort]=useState({field:'id',direction:'descending'});const [page,setPage]=useState(1);const [size,setSize]=useState(20);
  const filtered=events.filter(event=>(merchandise||event.type==='付費')&&event.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  const list=[...filtered];const collator=new Intl.Collator('zh-Hant',{numeric:true,sensitivity:'base'});
  if(sort.field)list.sort((a,b)=>{const comparison=sort.field==='id'?Number(a.id)-Number(b.id):collator.compare(String(a[sort.field]??''),String(b[sort.field]??''));return (sort.direction==='ascending'?comparison:-comparison)||b.id-a.id;});
  const pages=Math.max(1,Math.ceil(list.length/size));const current=Math.min(page,pages);const visible=list.slice((current-1)*size,current*size);
  const changeSort=field=>{setSort(previous=>previous.field!==field?{field,direction:'ascending'}:previous.direction==='ascending'?{field,direction:'descending'}:{field:null,direction:'ascending'});setPage(1);};
  const columns=[['活動狀態','status'],[merchandise?'活動 ID':'活動ID','id'],['活動名稱','name'],['活動時間','eventStart'],['報名時間','signupStart'],['操作',null]];
  const sortable=merchandise?['status','id','name']:['id','name','eventStart'];
  return <div className={`paid-list-page ${merchandise?'merchandise-list':'sales-list'}`}><div className="page-heading"><h1>{title}</h1></div><form className="staff-search paid-list-search" onSubmit={event=>{event.preventDefault();setQuery(draft);setPage(1);}}><input placeholder="搜尋活動名稱" aria-label="搜尋活動名稱" value={draft} onChange={event=>setDraft(event.target.value)}/><button className="primary-button">搜尋</button></form>
    <section className="paid-list-card" aria-label={`${title}活動列表`}><div className="table-scroll"><table className="paid-list-table"><colgroup>{columns.map(([,field],index)=><col key={field||'action'} className={`paid-list-col-${index}`}/>)}</colgroup><thead><tr>{columns.map(([label,field])=><th key={label} aria-sort={sortable.includes(field)?sort.field===field?sort.direction:'none':undefined}>{sortable.includes(field)?<button className="staff-sort-button" onClick={()=>changeSort(field)} aria-label={`依${label}排序`}><span>{label}</span><span className="staff-sort-icons" aria-hidden="true"><CaretUpOutlined className={sort.field===field&&sort.direction==='ascending'?'active':''}/><CaretDownOutlined className={sort.field===field&&sort.direction==='descending'?'active':''}/></span></button>:label}</th>)}</tr></thead><tbody>{visible.map(event=>{
      const tone=event.status==='報名中'?'open':event.status==='未開放報名'?'pending':event.status==='報名已截止'?'closed':event.status==='活動未發布'?'unpublished':'ended';
      return <tr key={event.id}><td><span className={`status-badge ${tone}`}>{event.status}</span></td><td>{event.id}</td><td className="paid-list-name" title={event.name}>{event.name}</td><td>{displayTime(event.eventStart)} ～ {displayTime(event.eventEnd,true)}</td><td>{displayTime(event.signupStart)} ～ {displayTime(event.signupEnd,true)}</td><td><button className="secondary-button compact" onClick={()=>navigate(`${route}/${event.id}`)}>{merchandise?'管理':'查看'}</button></td></tr>;
    })}{!visible.length&&<tr><td colSpan="6" className="empty-state">暫無活動資料</td></tr>}</tbody></table></div><div className="table-footer staff-footer"><div>第 {list.length?(current-1)*size+1:0} 到第 {Math.min(current*size,list.length)} 項記錄，總共 {list.length} 項記錄 每頁顯示 <select aria-label="每頁顯示筆數" value={size} onChange={event=>{setSize(Number(event.target.value));setPage(1);}}>{[10,20,50,100].map(value=><option key={value}>{value}</option>)}</select> 項記錄</div><div className="pagination" aria-label={`${title}分頁`}><button aria-label="上一頁" disabled={current===1} onClick={()=>setPage(current-1)}><LeftOutlined/></button>{Array.from({length:pages},(_,index)=>index+1).map(value=><button key={value} className={current===value?'active':''} onClick={()=>setPage(value)}>{value}</button>)}<button aria-label="下一頁" disabled={current===pages} onClick={()=>setPage(current+1)}><RightOutlined/></button><span className="jump-label">前往</span><input type="number" aria-label="前往頁碼" min="1" max={pages} value={current} onChange={event=>setPage(Math.max(1,Math.min(pages,Number(event.target.value)||1)))}/><span>頁</span></div></div></section>
  </div>;
}
