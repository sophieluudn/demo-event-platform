import { useState } from 'react';
import { CaretUpOutlined, CaretDownOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons';
import { getPeople, getSales, useDemoRevision } from './demo-store.js';

export function SalesDetail({route,events}) {
  useDemoRevision();
  const [draft,setDraft]=useState(''),[query,setQuery]=useState(''),[sort,setSort]=useState({field:'id',direction:'descending'}),[page,setPage]=useState(1),[size,setSize]=useState(20);
  const id=Number(route.split('/')[1]),activity=events.find(event=>event.id===id);
  if(!activity)return <><h1>找不到活動</h1><a href="#/sales">返回銷售紀錄</a></>;
  const people=getPeople(id);
  const emailOf=order=>order.email || order.payerEmail || people.find(person=>person.name===order.name)?.email || '';
  const list=getSales().filter(order=>Number(order.activityId)===id).map(order=>({...order,email:emailOf(order)})).filter(order=>[order.id,order.email,order.product].some(value=>String(value||'').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())));
  const collator=new Intl.Collator('zh-Hant',{numeric:true,sensitivity:'base'});
  list.sort((a,b)=>{const compared=sort.field==='amount'?Number(a.amount)-Number(b.amount):collator.compare(String(a[sort.field]||''),String(b[sort.field]||''));return sort.direction==='ascending'?compared:-compared;});
  const pages=Math.max(1,Math.ceil(list.length/size)),current=Math.min(page,pages),visible=list.slice((current-1)*size,current*size);
  const columns=[['訂單編號','id'],['購買商品',null],['支付方式',null],['訂單金額','amount'],['交易狀態',null],['交易訊息',null],['交易時間','date'],['付款者電子郵件','email']];
  const numbers=Array.from({length:pages},(_,i)=>i+1).filter(value=>pages<=9||value===1||value===pages||Math.abs(value-current)<=2);
  const changeSort=field=>{setSort(previous=>({field,direction:previous.field===field&&previous.direction==='ascending'?'descending':'ascending'}));setPage(1);};
  return <div className="sales-detail-page"><div className="page-heading"><h1>銷售紀錄</h1></div><form className="staff-search sales-detail-search" onSubmit={event=>{event.preventDefault();setQuery(draft);setPage(1);}}><input aria-label="搜尋訂單編號、Email、商品名稱" placeholder="搜尋訂單編號、Email、商品名稱" value={draft} onChange={event=>setDraft(event.target.value)}/><button className="primary-button">搜尋</button></form>
    <section className="sales-detail-card" aria-label="活動銷售紀錄"><div className="table-scroll"><table className="sales-detail-table"><colgroup>{['id','product','method','amount','status','message','date','email'].map(field=><col key={field} className={`sales-detail-col-${field}`}/>)}</colgroup><thead><tr>{columns.map(([label,field])=><th key={label} aria-sort={field?sort.field===field?sort.direction:'none':undefined}>{field?<button className="staff-sort-button" aria-label={`依${label}排序`} onClick={()=>changeSort(field)}><span>{label}</span><span className="staff-sort-icons" aria-hidden="true"><CaretUpOutlined className={sort.field===field&&sort.direction==='ascending'?'active':''}/><CaretDownOutlined className={sort.field===field&&sort.direction==='descending'?'active':''}/></span></button>:label}</th>)}</tr></thead><tbody>{visible.map(order=>{
      const successful=order.status==='付款完成'||order.status==='SUCCESS';
      return <tr key={order.id}><td>{order.id}</td><td>{order.product}</td><td>{order.method}</td><td>{order.amount}</td><td><span className={`sales-transaction-status ${successful?'success':order.status==='待付款'?'pending':'failed'}`}>{order.transactionStatus || (successful?'SUCCESS':order.status==='待付款'?'PENDING':order.status)}</span></td><td>{order.message || order.transactionMessage || (successful?'授權成功':order.status==='待付款'?'等待付款':'—')}</td><td>{String(order.date||'').replace('T',' ')}</td><td>{order.email || '尚未提供'}</td></tr>;
    })}{!visible.length&&<tr><td className="empty-state" colSpan="8">暫無銷售紀錄</td></tr>}</tbody></table></div>
    <div className="table-footer staff-footer"><div>第 {list.length?(current-1)*size+1:0} 到第 {Math.min(current*size,list.length)} 項記錄，總共 {list.length} 項記錄 每頁顯示 <select value={size} aria-label="每頁顯示筆數" onChange={event=>{setSize(Number(event.target.value));setPage(1);}}>{[10,20,50,100].map(value=><option key={value}>{value}</option>)}</select> 項記錄</div><nav className="pagination" aria-label="銷售紀錄分頁"><button aria-label="上一頁" disabled={current===1} onClick={()=>setPage(current-1)}><LeftOutlined/></button>{numbers.map((value,index)=><span className="registration-page-item" key={value}>{index>0&&value-numbers[index-1]>1&&<span>…</span>}<button className={current===value?'active':''} aria-current={current===value?'page':undefined} onClick={()=>setPage(value)}>{value}</button></span>)}<button aria-label="下一頁" disabled={current===pages} onClick={()=>setPage(current+1)}><RightOutlined/></button><span className="jump-label">前往</span><input type="number" aria-label="前往頁碼" min="1" max={pages} value={current} onChange={event=>setPage(Math.max(1,Math.min(pages,Number(event.target.value)||1)))}/><span>頁</span></nav></div>
    </section>
  </div>;
}
