import { useState } from 'react';
import { ReloadOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons';
import { Dialog, downloadExcel } from './pages.jsx';

export function SalesExportHistory({logs,columns,close}) {
  const [page,setPage]=useState(1),[size,setSize]=useState(20),[,refresh]=useState(0);
  const pages=Math.max(1,Math.ceil(logs.length/size)),current=Math.min(page,pages),visible=logs.slice((current-1)*size,current*size);
  const expired=log=>Boolean(log.createdAt&&Date.now()-log.createdAt>=86400000);
  const time=log=>log.createdAt?new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(log.createdAt):log.time;
  return <Dialog className="program-dialog sales-history-dialog" title="匯出紀錄" close={close}>
    <div className="sales-history-refresh"><button type="button" aria-label="重新整理匯出紀錄" onClick={()=>refresh(value=>value+1)}><ReloadOutlined/></button></div>
    <div className="table-scroll"><table className="sales-history-table"><colgroup><col style={{width:70}}/><col/><col style={{width:210}}/><col style={{width:110}}/><col style={{width:110}}/></colgroup><thead><tr>{['id','匯出人員','匯出時間','狀態','下載'].map(label=><th key={label}>{label}</th>)}</tr></thead><tbody>{visible.map((log,index)=>{
      const complete=!log.status||log.status==='完成';
      return <tr key={log.id??`${log.createdAt}-${index}`}><td>{log.id??logs.length-((current-1)*size+index)}</td><td>{log.exporter||'尚未記錄'}</td><td>{time(log)}</td><td><span className={`sales-export-status ${complete?'complete':'processing'}`}>{log.status||'完成'}</span></td><td>{complete&&!expired(log)&&<a className="sales-report-download" href="#" onClick={event=>{event.preventDefault();if(!expired(log))downloadExcel('銷售統計報表',columns,log.rows||[]);}}>下載報表</a>}</td></tr>;
    })}{!visible.length&&<tr><td colSpan="5" className="empty-state">暫無匯出紀錄</td></tr>}</tbody></table></div>
    <div className="table-footer sales-history-footer"><div>第 {logs.length?(current-1)*size+1:0} 到第 {Math.min(current*size,logs.length)} 項記錄，總共 {logs.length} 項記錄 每頁顯示 <select value={size} aria-label="每頁顯示筆數" onChange={event=>{setSize(Number(event.target.value));setPage(1);}}>{[10,20,50,100].map(value=><option key={value}>{value}</option>)}</select></div><nav className="pagination" aria-label="匯出紀錄分頁"><button aria-label="上一頁" disabled={current===1} onClick={()=>setPage(current-1)}><LeftOutlined/></button><button className="active" aria-current="page">{current}</button><button aria-label="下一頁" disabled={current===pages} onClick={()=>setPage(current+1)}><RightOutlined/></button><span>前往</span><input type="number" aria-label="前往頁碼" min="1" max={pages} value={current} onChange={event=>setPage(Math.max(1,Math.min(pages,Number(event.target.value)||1)))}/><span>頁</span></nav></div>
  </Dialog>;
}
