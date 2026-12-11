import { useState } from 'react';
import { CalendarOutlined, ClockCircleOutlined, TagOutlined, FormOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons';
import { getPeople, getSales, readDemo, useDemoRevision } from './demo-store.js';

function dateTime(value,end=false) {
  return value ? value.length === 10 ? `${value} ${end ? '23:59:59' : '00:00:00'}` : value.replace('T',' ') : '尚未設定';
}

function Distribution({title,items,total}) {
  return <section className="report-detail-panel"><h2>{title}</h2><div className="report-distribution">{items.map(([label,count,color]) => <div className="report-distribution-row" key={label}><span>{label}</span><div className="report-distribution-track"><div style={{width:`${total ? count/total*100 : 0}%`,background:color || '#409eff'}} /></div><span>{count}</span></div>)}</div></section>;
}

export function ReportDetail({route,events}) {
  useDemoRevision();
  const [page,setPage] = useState(1), [size,setSize] = useState(20);
  const event = events.find(item => item.id === Number(route.split('/')[1]));
  if (!event) return <div className="report-detail"><h1>找不到活動</h1><a href="#/reports">返回活動成效統計</a></div>;
  const people = getPeople(event.id), checked = people.filter(person => person.status === '已報到').length;
  const rate = people.length ? Number((checked/people.length*100).toFixed(2)) : 0;
  const channels = ['Web','電話','現場','Email','其他'].map(label => [label,people.filter(person => {const source=person.source || person.channel || 'Web';return label === '其他' ? !['Web','電話','現場','Email'].includes(source) : source === label;}).length]);
  const members = people.filter(person => person.identity === 'udn 會員' || person.memberType === 'udn' || person.isMember === true).length;
  const orders = getSales().filter(order => Number(order.activityId) === event.id && order.status === '付款完成');
  const products = event.type === '付費' ? readDemo(`products:${event.id}`,[{id:'DEMO-001',name:'Demo 活動票券',price:1000}]) : [];
  const entries = products.flatMap(product => {const paid=orders.filter(order => order.product === product.name);return paid.length ? [{...product,count:paid.length,total:paid.reduce((sum,order) => sum+Number(order.amount || 0),0)}] : [];});
  const pages=Math.max(1,Math.ceil(entries.length/size)), current=Math.min(page,pages);
  const visible=entries.slice((current-1)*size,current*size);
  const info=(Icon,label,value) => <div className="report-detail-info-item"><Icon /><div><span>{label}</span><div>{value}</div></div></div>;
  return <div className="report-detail"><div className="report-detail-heading"><h1>活動成效統計</h1></div>
    <section className="report-detail-info" aria-label="活動資訊">
      {info(CalendarOutlined,'活動名稱',event.name)}{info(ClockCircleOutlined,'活動日期',`${dateTime(event.eventStart)} ～ ${dateTime(event.eventEnd,true)}`)}
      {info(TagOutlined,'活動類型',<span className={`type-badge ${event.type === '付費' ? 'paid' : ''}`}>{event.type}</span>)}{info(FormOutlined,'報名時間',`${dateTime(event.signupStart)} ～ ${dateTime(event.signupEnd,true)}`)}
    </section>
    <div className="report-detail-metrics"><div><strong>{people.length}</strong><span>報名總人數</span></div><div><strong>{checked}</strong><span>報到總人數</span></div><div className="report-detail-rate"><strong>{rate}%</strong><span>報到率</span><div className="report-rate-track" role="progressbar" aria-label="報到率" aria-valuemin="0" aria-valuemax="100" aria-valuenow={rate}><div style={{width:`${rate}%`}} /></div></div></div>
    <div className="report-detail-distributions"><Distribution title="報名途徑分布" items={channels} total={people.length} /><Distribution title="報名身分分布" items={[["udn 會員",members,'#409eff'],['直接報名',people.length-members,'#909399']]} total={people.length} /></div>
    <section className="report-detail-panel report-detail-products"><h2>購買商品統計</h2><div className="report-detail-product-body"><div className="table-scroll"><table className="report-detail-product-table"><colgroup><col/><col style={{width:100}}/><col style={{width:120}}/><col style={{width:100}}/><col style={{width:140}}/></colgroup><thead><tr>{['商品名稱','商品ID','單價','數量','總價'].map(label => <th key={label}>{label}</th>)}</tr></thead><tbody>{visible.map(product => <tr key={product.id}><td>{product.name}</td><td>{product.id}</td><td>{product.price}</td><td>{product.count}</td><td>{product.total}</td></tr>)}{!visible.length && <tr><td className="empty-state" colSpan="5">尚無已完成的商品交易</td></tr>}<tr className="report-product-total"><td>合計</td><td/><td/><td>{entries.reduce((sum,product) => sum+product.count,0)}</td><td>{entries.reduce((sum,product) => sum+product.total,0)}</td></tr></tbody></table></div>
    <div className="table-footer staff-footer"><div>第 {entries.length ? (current-1)*size+1 : 0} 到第 {Math.min(current*size,entries.length)} 項記錄，總共 {entries.length} 項記錄 每頁顯示 <select value={size} aria-label="每頁顯示筆數" onChange={change => {setSize(Number(change.target.value));setPage(1);}}>{[10,20,50,100].map(value => <option key={value}>{value}</option>)}</select> 項記錄</div><nav className="pagination" aria-label="商品統計分頁"><button disabled={current === 1} aria-label="上一頁" onClick={() => setPage(current-1)}><LeftOutlined /></button>{Array.from({length:pages},(_,index) => index+1).map(value => <button className={current === value ? 'active' : ''} key={value} aria-current={current === value ? 'page' : undefined} onClick={() => setPage(value)}>{value}</button>)}<button disabled={current === pages} aria-label="下一頁" onClick={() => setPage(current+1)}><RightOutlined /></button><span>前往</span><input type="number" aria-label="前往頁碼" min="1" max={pages} value={current} onChange={change => setPage(Math.max(1,Math.min(pages,Number(change.target.value)||1)))} /><span>頁</span></nav></div>
    </div></section>
  </div>;
}
