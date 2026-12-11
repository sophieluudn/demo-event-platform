import { useState } from 'react';
import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import { Dialog, downloadExcel } from './pages.jsx';

export function BatchExportHistory({logs,close}) {
  const [page,setPage]=useState(1),[,refresh]=useState(0);
  const recent=logs.slice(0,50),size=20,pages=Math.max(1,Math.ceil(recent.length/size)),current=Math.min(page,pages);
  const time=log=>log.createdAt?new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(log.createdAt):log.time;
  return <Dialog className="program-dialog batch-history-dialog" title="匯出紀錄（最近 50 筆）" close={close}>
    <div className="batch-history-scroll"><div className="table-scroll"><table className="batch-history-table"><colgroup><col style={{width:70}}/><col/><col style={{width:80}}/><col style={{width:90}}/><col style={{width:170}}/><col style={{width:100}}/></colgroup><thead><tr>{['ID','操作員','活動數','狀態','觸發時間','下載'].map(label=><th key={label}>{label}</th>)}</tr></thead><tbody>{recent.slice((current-1)*size,current*size).map((log,index)=>{
      const status=log.status||'完成';
      return <tr key={log.id??`${log.createdAt}-${index}`}><td>{log.id??logs.length-((current-1)*size+index)}</td><td>{log.operator||'尚未記錄'}</td><td>{log.count}</td><td><span className={`batch-export-status ${status==='完成'?'complete':status==='失敗'?'failed':'processing'}`}>{status}</span></td><td>{time(log)}</td><td>{status==='完成'&&Array.isArray(log.rows)?<button className="batch-export-download" onClick={()=>downloadExcel('活動名單',log.columns,log.rows)}>下載</button>:'—'}</td></tr>;
    })}{!recent.length&&<tr><td className="empty-state" colSpan="6">暫無匯出紀錄</td></tr>}</tbody></table></div>
    <div className="table-footer batch-history-pagination"><span>總共 {recent.length} 項記錄</span><nav className="pagination" aria-label="批次匯出紀錄分頁"><button aria-label="上一頁" disabled={current===1} onClick={()=>setPage(current-1)}><LeftOutlined/></button>{Array.from({length:pages},(_,index)=>index+1).map(value=><button key={value} aria-current={current===value?'page':undefined} className={current===value?'active':''} onClick={()=>setPage(value)}>{value}</button>)}<button aria-label="下一頁" disabled={current===pages} onClick={()=>setPage(current+1)}><RightOutlined/></button><span>前往</span><input type="number" aria-label="前往頁碼" min="1" max={pages} value={current} onChange={event=>setPage(Math.max(1,Math.min(pages,Number(event.target.value)||1)))}/><span>頁</span></nav></div></div>
    <div className="program-dialog-actions"><button type="button" className="secondary-button" onClick={close}>關閉</button><button type="button" className="secondary-button" onClick={()=>refresh(value=>value+1)}>重新整理</button></div>
  </Dialog>;
}
