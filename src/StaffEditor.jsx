import { useState } from 'react';
import { DownOutlined, CloseOutlined } from '@ant-design/icons';
import { readDemo } from './demo-store.js';
import { useStaffData } from './useStaffData.js';

export function StaffEditor({ route, events, notify, navigate }) {
  const adding = route === 'admin/staff/new';
  const account = adding ? '' : decodeURIComponent(route.slice('admin/staff/edit/'.length));
  const {rows,setRows,details,setDetails} = useStaffData(events);
  const original = rows.find(row => row[1] === account);
  const [form, setForm] = useState(() => original ? [...original] : ['','','','','0','啟用']);
  const [scopes, setScopes] = useState(() => details[account]?.units || (original?.[2] ? [original[2]] : []));
  const [scopeOpen, setScopeOpen] = useState(false);
  const savedOptions = key => (readDemo(`${key}:records`, null) || readDemo(key, [])).map(record => (record.values || record)[0]).filter(Boolean);
  const units = [...new Set([...savedOptions('admin/units'),...rows.map(row => row[2]),...events.map(event => event.unit),'行動發展部','經濟日報新聞部',...scopes].filter(Boolean))];
  const roles = [...new Set([...savedOptions('admin/roles'),'系統管理者','平台使用者','進場管理','客服專員','名單管理人員','臨時人員',form[3]].filter(Boolean))];
  const managed = events.filter(event => details[account]?.activityIds?.includes(event.id));
  const update = (index,value) => setForm(previous => { const next=[...previous]; next[index]=value; return next; });
  const save = event => {
    event.preventDefault();
    if (Array.from(form[0].trim()).length < 3) { notify('姓名須超過 2 個字元'); return; }
    if (rows.some(row => row !== original && row[1].toLowerCase() === form[1].trim().toLowerCase())) { notify('使用者帳號已存在'); return; }
    const next = [...form]; next[0]=next[0].trim(); next[1]=next[1].trim();
    setRows(previous => adding ? [...previous,next] : previous.map(row => row[1] === account ? next : row));
    setDetails(previous => ({...previous,[next[1]]:{...previous[account],units:adding ? (form[2] ? [form[2]] : []) : scopes}}));
    notify('使用者資料已儲存'); navigate('admin/staff');
  };
  if (!adding && !original) return <div className="staff-editor"><h1>找不到使用者</h1><button className="secondary-button" onClick={() => navigate('admin/staff')}>返回使用者管理</button></div>;
  const select = (label,index,placeholder,options,required=false) => <label className="staff-editor-row"><span>{required && <em>* </em>}{label}</span><select required={required} value={form[index] || ''} className={!form[index] ? 'is-empty' : ''} onChange={event => update(index,event.target.value)}><option value="">{placeholder}</option>{options.map(option => <option key={option}>{option}</option>)}</select></label>;
  return <div className={`staff-editor ${adding ? 'staff-editor-new' : 'staff-editor-edit'}`}>
    <div className="staff-editor-heading"><h1>{adding ? '新增使用者資訊' : '編輯使用者'}</h1>{adding && <span>請輸入下列資訊：</span>}</div>
    <form onSubmit={save}>
      <section className="staff-editor-card" aria-label="使用者資訊"><div className="staff-editor-fields">
        <label className="staff-editor-row"><span>{adding && <em>* </em>}使用者帳號</span><input type={adding ? 'email' : 'text'} required disabled={!adding} placeholder="請使用Google帳號" value={form[1]} onChange={event => update(1,event.target.value)} /></label>
        <label className="staff-editor-row"><span><em>* </em>姓名</span><input required minLength="3" placeholder="須超過2個字元" value={form[0]} onChange={event => update(0,event.target.value)} /></label>
        {select('所屬單位',2,'請選擇單位',units)}
        {!adding && <hr />}
        {select('角色',3,'請選擇角色',roles,true)}
        {!adding && <div className="staff-editor-row"><span id="staff-scope-label">帳號所屬單位</span><div className="staff-scope-control"><div className="staff-scope-value">{scopes.map(unit => <span className="staff-scope-chip" key={unit}>{unit}<button type="button" aria-label={`移除${unit}`} onClick={() => setScopes(previous => previous.filter(value => value !== unit))}><CloseOutlined /></button></span>)}<button type="button" className="staff-scope-toggle" aria-labelledby="staff-scope-label" aria-expanded={scopeOpen} onClick={() => setScopeOpen(value => !value)}><DownOutlined /></button></div>{scopeOpen && <div className="staff-scope-options">{units.map(unit => <label key={unit}><input type="checkbox" checked={scopes.includes(unit)} onChange={event => setScopes(previous => event.target.checked ? [...previous,unit] : previous.filter(value => value !== unit))} />{unit}</label>)}</div>}</div></div>}
      </div></section>
      {!adding && <details className="staff-managed" open><summary>管理的活動（{managed.length}）<DownOutlined /></summary><div className="staff-managed-items">{managed.map(activity => <button type="button" className="staff-managed-item" key={activity.id} onClick={() => navigate(`activities/${activity.id}/edit`)}><span>{activity.unit || original[2] || '未指定單位'}</span><span>{activity.name}</span></button>)}{!managed.length && <p className="staff-managed-empty">尚無管理的活動</p>}</div></details>}
      <button type="submit" className="primary-button staff-editor-save">確定</button>
    </form>
  </div>;
}
