import { useState } from 'react';
import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import { getPeople, getSales, readDemo, useDemoRevision } from './demo-store.js';

const columns=['活動ID','活動名稱','活動類型','活動報到率(%)','報名總人數','報到總人數','詳細資訊','商品名','商品單價','被購買數量','總計'];

export function ReportsPage({events,navigate}) {
  useDemoRevision();
  const [draft,setDraft]=useState('');const [query,setQuery]=useState('');const [page,setPage]=useState(1);const [size,setSize]=useState(20);
  const filtered=events.filter(event=>event.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  const pages=Math.max(1,Math.ceil(filtered.length/size));const current=Math.min(page,pages);const visible=filtered.slice((current-1)*size,current*size);
  const sales=getSales();
  return <div className="report-page"><div className="page-heading"><h1>活動成效統計</h1></div>
    <form className="staff-search report-search" onSubmit={event=>{event.preventDefault();setQuery(draft);setPage(1);}}><input value={draft} onChange={event=>setDraft(event.target.value)} aria-label="搜尋活動名稱" placeholder="搜尋活動名稱..."/><button className="primary-button">搜尋</button></form>
    <section className="report-table-card" aria-label="活動成效統計列表"><div className="table-scroll"><table className="report-table"><colgroup>{columns.map((label,index)=><col key={label} className={`report-col-${index}`}/>)}</colgroup><thead><tr>{columns.map(label=><th key={label}>{label}</th>)}</tr></thead><tbody>
      {visible.flatMap((event,eventIndex)=>{
        const people=getPeople(event.id);const checked=people.filter(person=>person.status==='已報到').length;const rate=people.length?Number((checked/people.length*100).toFixed(2)):0;
        const orders=sales.filter(order=>order.activityId===event.id&&order.status==='付款完成');
        const products=event.type==='付費'?readDemo(`products:${event.id}`,[{id:'DEMO-001',name:'Demo 活動票券',price:1000}]):[];
        const entries=products.filter(product=>orders.some(order=>order.product===product.name)).map(product=>{const paid=orders.filter(order=>order.product===product.name);return [product.name,product.price,paid.length,paid.reduce((total,order)=>total+Number(order.amount),0)];});
        const productRows=entries.length?entries:[['','','','']];
        return productRows.map((product,index)=><tr className={eventIndex%2?'report-stripe':''} key={`${event.id}-${index}`}>
          {index===0&&<><td rowSpan={productRows.length}>{event.id}</td><td rowSpan={productRows.length} className="report-event-name" title={event.name}>{event.name}</td><td rowSpan={productRows.length}>{event.type}</td><td rowSpan={productRows.length}>{rate}</td><td rowSpan={productRows.length}>{people.length}</td><td rowSpan={productRows.length}>{checked}</td><td rowSpan={productRows.length}><button className="secondary-button compact" onClick={()=>navigate(`reports/${event.id}`)}>查看</button></td></>}
          {product.map((value,column)=><td key={column} className={column===0?'report-product-name':''}>{value}</td>)}
        </tr>);
      })}
      {!visible.length&&<tr><td colSpan="11" className="empty-state">暫無資料</td></tr>}
    </tbody></table></div><div className="table-footer staff-footer"><div>第 {filtered.length?(current-1)*size+1:0} 到第 {Math.min(current*size,filtered.length)} 項記錄，總共 {filtered.length} 項記錄 每頁顯示 <select aria-label="每頁顯示筆數" value={size} onChange={event=>{setSize(Number(event.target.value));setPage(1);}}>{[10,20,50,100].map(value=><option key={value}>{value}</option>)}</select> 項記錄</div><div className="pagination" aria-label="活動成效統計分頁"><button aria-label="上一頁" disabled={current===1} onClick={()=>setPage(current-1)}><LeftOutlined/></button>{Array.from({length:pages},(_,index)=>index+1).map(value=><button key={value} className={current===value?'active':''} onClick={()=>setPage(value)}>{value}</button>)}<button aria-label="下一頁" disabled={current===pages} onClick={()=>setPage(current+1)}><RightOutlined/></button><span className="jump-label">前往</span><input aria-label="前往頁碼" type="number" min="1" max={pages} value={current} onChange={event=>setPage(Math.max(1,Math.min(pages,Number(event.target.value)||1)))}/><span>頁</span></div></div></section>
  </div>;
}
