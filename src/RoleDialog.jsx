import { useState } from 'react';
import { DownOutlined, CloseOutlined } from '@ant-design/icons';
import { Dialog } from './pages.jsx';
import { readDemo } from './demo-store.js';

export function RoleDialog({id, values, close, save}) {
  const records = readDemo('admin/programs:records', null);
  const menus = [...new Set((records ? records.map(record => record.values[0]) : ['活動管理','名單與報到管理','活動名單批次匯出','付費管理','商品管理','銷售紀錄','銷售統計報表','活動成效統計','單位管理','系統管理','協作平台管理','角色管理','選單管理','使用者管理','QR Code 報到','平台使用聲明']).filter(Boolean))];
  const [form,setForm] = useState(() => [...values]);
  const [selected,setSelected] = useState(() => Array.isArray(values[5]) ? values[5] : values[5] ? String(values[5]).split(/[,，]/).filter(Boolean) : id >= 0 && values[2] === 'super_admin' ? menus : []);
  const [restricted,setRestricted] = useState(values[7] === true || values[7] === 'true');
  const [expanded,setExpanded] = useState(false);
  const update = (index,value) => setForm(previous => {const next=[...previous];next[index]=value;return next;});
  const toggle = (label,checked,index) => <div className="program-form-row"><span id={`role-switch-${index}`}>{label}</span><button type="button" role="switch" className="program-status-switch" aria-labelledby={`role-switch-${index}`} aria-checked={checked} onClick={() => index === 3 ? update(3,checked ? '停用' : '啟用') : setRestricted(!checked)}><span /></button></div>;
  const input = (label,index,required=false) => <label className="program-form-row"><span>{required && <em>* </em>}{label}</span><input required={required} minLength={required ? 3 : undefined} placeholder={required ? '須超過2個字元' : ''} value={form[index] || ''} onChange={event => update(index,event.target.value)} /></label>;
  return <Dialog className="program-dialog role-dialog" title={id < 0 ? '新增角色資訊' : '編輯角色資訊'} close={close}><form onSubmit={event => {event.preventDefault();const next=[...form];next[5]=selected;next[7]=restricted;save(next);}}>
    {id >= 0 && <label className="program-form-row"><span>ID</span><input disabled value={id} /></label>}
    {toggle('啟用狀態',form[3] === '啟用',3)}
    {input('角色名稱',0,true)}{input('說明',1)}{input('標籤',2,true)}
    <div className="program-form-row"><span id="role-menu-label">選單管理</span><div className="role-menu-control"><div className="role-menu-value">{selected.length ? <><span className="staff-scope-chip">{selected[0]}<button type="button" aria-label={`移除${selected[0]}`} onClick={() => setSelected(previous => previous.slice(1))}><CloseOutlined /></button></span>{selected.length > 1 && <span className="staff-scope-chip">+ {selected.length-1}</span>}</> : <span className="role-menu-placeholder">請選擇可見選單</span>}<button type="button" className="staff-scope-toggle" aria-labelledby="role-menu-label" aria-expanded={expanded} onClick={() => setExpanded(value => !value)}><DownOutlined /></button></div>{expanded && <div className="staff-scope-options">{[...new Set([...menus,...selected])].map(menu => <label key={menu}><input type="checkbox" checked={selected.includes(menu)} onChange={event => setSelected(previous => event.target.checked ? [...previous,menu] : previous.filter(value => value !== menu))} />{menu}</label>)}</div>}</div></div>
    {toggle('限制可見單位',restricted,7)}
    <label className="program-form-row program-notes"><span>備註</span><textarea value={form[4] || ''} onChange={event => update(4,event.target.value)} /></label>
    <div className="program-dialog-actions"><button type="button" className="secondary-button" onClick={close}>取消</button><button type="submit" className="primary-button">確定</button></div>
  </form></Dialog>;
}
