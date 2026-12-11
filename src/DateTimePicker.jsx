import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ClockCircleOutlined, CloseCircleOutlined, DoubleLeftOutlined, DoubleRightOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons';

const pad=value=>String(value).padStart(2,'0');
const ymd=date=>`${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}`;
const taipeiNow=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(Date.now());
const validDate=value=>/^\d{4}-\d{2}-\d{2}$/.test(value)&&!Number.isNaN(new Date(`${value}T00:00:00`).getTime())&&ymd(new Date(`${value}T00:00:00`))===value;
const normalizeTime=value=>{const match=/^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/.exec(value.trim());if(!match)return '';const [h,m,s=0]=match.slice(1).map(Number);return h<24&&m<60&&s<60?`${pad(h)}:${pad(m)}:${pad(s)}`:'';};

/** Date-time picker following the supplied screenshot (Ant Design DatePicker showTime anatomy). Value: "YYYY-MM-DD HH:mm:ss" or "". */
export function DateTimePicker({value,onChange,placeholder,defaultTime='00:00:00',label,bare=false}) {
  const field=useRef(null),panel=useRef(null);
  const [open,setOpen]=useState(false),[position,setPosition]=useState(null);
  const [date,setDate]=useState(''),[time,setTime]=useState(''),[dateText,setDateText]=useState(''),[view,setView]=useState(()=>new Date());
  const today=taipeiNow().slice(0,10);
  const show=()=>{const [d='',t='']=(value||'').split(' ');setDate(d);setDateText(d);setTime(t);setView(new Date(`${d||today}T00:00:00`));setOpen(true);};
  const place=()=>{const rect=field.current?.getBoundingClientRect();if(!rect)return;const height=panel.current?.offsetHeight||430,below=rect.bottom+10+height<=window.innerHeight;setPosition({left:Math.max(8,Math.min(rect.left,window.innerWidth-330)),top:below?rect.bottom+10:Math.max(8,rect.top-10-height)});};
  useLayoutEffect(()=>{if(open)place();},[open]);
  useEffect(()=>{
    if(!open)return undefined;
    const outside=event=>{if(!field.current?.contains(event.target)&&!panel.current?.contains(event.target))setOpen(false);};
    const key=event=>{if(event.key==='Escape'){event.stopImmediatePropagation();setOpen(false);}};
    document.addEventListener('mousedown',outside);document.addEventListener('keydown',key,true);window.addEventListener('resize',place);window.addEventListener('scroll',place,true);
    return()=>{document.removeEventListener('mousedown',outside);document.removeEventListener('keydown',key,true);window.removeEventListener('resize',place);window.removeEventListener('scroll',place,true);};
  },[open]);
  const pick=day=>{const next=ymd(day);setDate(next);setDateText(next);};
  const confirm=()=>{if(!date)return;onChange(`${date} ${normalizeTime(time)||defaultTime}`);setOpen(false);};
  const year=view.getFullYear(),month=view.getMonth(),first=new Date(year,month,1),start=new Date(year,month,1-first.getDay());
  const days=Array.from({length:42},(_,index)=>new Date(start.getFullYear(),start.getMonth(),start.getDate()+index));
  const shift=(years,months)=>setView(new Date(year+years,month+months,1));
  return <span className={`dt-picker-field ${bare?'bare':''} ${open?'open':''}`} ref={field}>
    {!bare&&<ClockCircleOutlined/>}
    <input readOnly aria-label={label} placeholder={placeholder} value={value} onClick={()=>open?setOpen(false):show()} onKeyDown={event=>{if(event.key==='Enter'||event.key===' '||event.key==='ArrowDown'){event.preventDefault();show();}}}/>
    {value&&<button type="button" className="dt-picker-clear" aria-label={`清除${label}`} onClick={()=>{onChange('');setOpen(false);}}><CloseCircleOutlined/></button>}
    {open&&createPortal(<div ref={panel} className="dt-picker-panel" role="dialog" aria-label={`${label}選擇器`} style={position?{left:position.left,top:position.top}:{visibility:'hidden'}} onMouseDown={event=>event.stopPropagation()}>
      <div className="dt-picker-inputs">
        <input placeholder="選擇日期" aria-label="日期" value={dateText} onChange={event=>{const next=event.target.value;setDateText(next);if(validDate(next)){setDate(next);setView(new Date(`${next}T00:00:00`));}}} onBlur={()=>setDateText(date)}/>
        <input placeholder="選擇時間" aria-label="時間" value={time} onChange={event=>setTime(event.target.value)} onBlur={()=>setTime(normalizeTime(time))} onKeyDown={event=>{if(event.key==='Enter'){event.preventDefault();confirm();}}}/>
      </div>
      <div className="dt-picker-header">
        <span><button type="button" aria-label="上一年" onClick={()=>shift(-1,0)}><DoubleLeftOutlined/></button><button type="button" aria-label="上個月" onClick={()=>shift(0,-1)}><LeftOutlined/></button></span>
        <strong>{year} 年&nbsp;&nbsp;{month+1} 月</strong>
        <span><button type="button" aria-label="下個月" onClick={()=>shift(0,1)}><RightOutlined/></button><button type="button" aria-label="下一年" onClick={()=>shift(1,0)}><DoubleRightOutlined/></button></span>
      </div>
      <div className="dt-picker-days" role="grid">
        <div className="dt-picker-week" role="row">{['日','一','二','三','四','五','六'].map(day=><span key={day} role="columnheader">{day}</span>)}</div>
        {Array.from({length:6},(_,row)=><div className="dt-picker-row" role="row" key={row}>{days.slice(row*7,row*7+7).map(day=>{const key=ymd(day);return <span role="gridcell" key={key}><button type="button" className={[day.getMonth()!==month&&'other',key===today&&'today',key===date&&'selected'].filter(Boolean).join(' ')} aria-pressed={key===date} onClick={()=>pick(day)}>{day.getDate()}</button></span>;})}</div>)}
      </div>
      <div className="dt-picker-footer"><button type="button" className="dt-picker-now" onClick={()=>{onChange(taipeiNow());setOpen(false);}}>現在</button><button type="button" className="dt-picker-ok" disabled={!date} onClick={confirm}>確認</button></div>
    </div>,document.body)}
  </span>;
}
