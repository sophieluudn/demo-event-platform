import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { checkIn, getPeople, useDemoState } from './demo-store.js';

export function QRPage({notify,events}) {
  const [code,setCode]=useState('');const [logs,setLogs]=useDemoState('checkin-logs',[]);const [sessionCount,setSessionCount]=useState(0);
  const [camera,setCamera]=useState(false);const [pending,setPending]=useState(false);const [error,setError]=useState('');
  const video=useRef(null);const stream=useRef(null);const request=useRef(0);const active=useRef(true);const frame=useRef(0);const lastScan=useRef({code:'',time:0});
  const stop=()=>{request.current++;cancelAnimationFrame(frame.current);stream.current?.getTracks().forEach(track=>track.stop());stream.current=null;if(video.current)video.current.srcObject=null;setCamera(false);setPending(false);};
  useEffect(()=>{active.current=true;return()=>{active.current=false;request.current++;cancelAnimationFrame(frame.current);stream.current?.getTracks().forEach(track=>track.stop());};},[]);
  const submit=raw=>{const normalized=raw.trim().replace(/^DEMO001$/,'DEMO690-001').replace(/^DEMO002$/,'DEMO690-002');const activity=events.find(event=>getPeople(event.id).some(person=>person.code===normalized))?.id || 690;const result=checkIn(activity,normalized);setLogs(previous=>[[String(activity),result.code,result.name,result.message,new Date().toLocaleString('zh-TW')],...previous]);setSessionCount(count=>count+1);notify(result.message);setCode('');};
  useEffect(()=>{
    if(!camera)return;
    const canvas=document.createElement('canvas');const context=canvas.getContext('2d',{willReadFrequently:true});let iterations=0;
    const tick=()=>{if(!stream.current)return;const el=video.current;if(el?.readyState>=2 && ++iterations%8===0){canvas.width=Math.min(640,el.videoWidth);canvas.height=Math.round(canvas.width*el.videoHeight/el.videoWidth);context.drawImage(el,0,0,canvas.width,canvas.height);const pixels=context.getImageData(0,0,canvas.width,canvas.height);const result=jsQR(pixels.data,pixels.width,pixels.height);if(result?.data && (result.data!==lastScan.current.code || Date.now()-lastScan.current.time>5000)){lastScan.current={code:result.data,time:Date.now()};submit(result.data);}}frame.current=requestAnimationFrame(tick);};frame.current=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame.current);
  },[camera,events]);
  const start=async()=>{setError('');setPending(true);const token=++request.current;try{if(!navigator.mediaDevices?.getUserMedia)throw new Error('此環境無法存取相機，請透過 localhost 預覽或使用下方序號報到。');const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});if(!active.current||token!==request.current){media.getTracks().forEach(t=>t.stop());return;}stream.current=media;setCamera(true);setPending(false);}catch(e){if(active.current){setPending(false);setError(e.name==='NotAllowedError'?'未取得相機權限，請允許相機或改用序號報到。':e.message);}}};
  useEffect(()=>{if(camera&&video.current){video.current.srcObject=stream.current;video.current.play().catch(()=>setError('相機播放失敗，請重新開啟相機。'));}},[camera]);
  return <div className="qr-checkin-page">
    <h1>QR code 報到</h1>
    <section className="qr-camera-card" aria-label="相機掃描">
      <div className="qr-camera-control"><span className={!camera?'selected':''}>關閉相機</span><input className="qr-camera-switch" type="checkbox" role="switch" aria-label="開啟相機掃描" aria-busy={pending} checked={camera||pending} onChange={e=>e.target.checked?start():stop()}/><span className={camera?'selected':''}>{pending?'正在開啟相機…':'開啟相機掃描'}</span></div>
      {camera&&<video className="camera-video" ref={video} muted playsInline/>}
      {error&&<p className="field-error" role="alert">{error}</p>}
    </section>
    <section className="qr-registration-card" aria-label="序號報到">
      <form onSubmit={e=>{e.preventDefault();submit(code);}}><label htmlFor="qr-registration-code">輸入報名序號</label><div className="qr-registration-controls"><input id="qr-registration-code" required placeholder="輸入報名序號..." value={code} onChange={e=>setCode(e.target.value)}/><button className="primary-button">確認報到</button></div></form>
    </section>
    {sessionCount>0&&<section className="qr-session-records"><h2>本次掃描紀錄（{sessionCount} 筆）</h2><div className="table-card secondary-table"><div className="table-scroll"><table><thead><tr>{['活動 ID','序號','姓名','結果','時間'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{logs.slice(0,sessionCount).map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table></div></div></section>}
  </div>;
}
