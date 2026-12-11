import { MinusOutlined, PlusOutlined } from '@ant-design/icons';
import { Dialog } from './pages.jsx';

export function ProgramDialog({ id, values, setValues, close, save }) {
  const update = (index,value) => setValues(previous => {const next=[...previous];next[index]=value;return next;});
  const input = (label,index,{required=false,placeholder='',type='text',minLength}={}) => <label className="program-form-row"><span>{required && <em>* </em>}{label}</span><input required={required} type={type} minLength={minLength} placeholder={placeholder} value={values[index] ?? ''} onChange={event => update(index,event.target.value)} /></label>;
  return <Dialog className="program-dialog" title={id < 0 ? '新增功能資訊' : '編輯功能資訊'} close={close}>
    <form onSubmit={event => {event.preventDefault();save();}}>
      {id >= 0 && <label className="program-form-row"><span>ID</span><input disabled value={id} /></label>}
      <div className="program-form-row"><span id="program-status-label">啟用狀態</span><button className="program-status-switch" type="button" role="switch" aria-labelledby="program-status-label" aria-checked={values[2] === '啟用'} onClick={() => update(2,values[2] === '啟用' ? '停用' : '啟用')}><span /></button></div>
      {input('功能名稱',0,{required:true,placeholder:'須超過2個字元',minLength:3})}
      {input('標籤',6,{placeholder:'須超過2個字元',minLength:3})}
      {input('程式連結',1,{placeholder:'須超過2個字元',minLength:3})}
      {input('描述',7)}
      {input('上層功能 uid',3,{type:'number'})}
      <div className="program-form-row"><label htmlFor="program-order">排序</label><div className="program-order"><button type="button" aria-label="減少排序" onClick={() => update(4,String(Number(values[4] || 0)-1))}><MinusOutlined /></button><input id="program-order" type="number" value={values[4] ?? 0} onChange={event => update(4,event.target.value)} /><button type="button" aria-label="增加排序" onClick={() => update(4,String(Number(values[4] || 0)+1))}><PlusOutlined /></button></div></div>
      <label className="program-form-row program-notes"><span>備註</span><textarea value={values[5] || ''} onChange={event => update(5,event.target.value)} /></label>
      <div className="program-dialog-actions"><button type="button" className="secondary-button" onClick={close}>取消</button><button type="submit" className="primary-button">確定</button></div>
    </form>
  </Dialog>;
}
