import test from 'node:test';
import assert from 'node:assert/strict';
import QRCode from 'qrcode';
import jsQR from 'jsqr';
import * as XLSX from 'xlsx';

const storage=new Map();
globalThis.localStorage={getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)};
const {checkIn,getPeople,readDemo,writeDemo}=await import('../src/demo-store.js');

test('check-in updates the shared activity roster and rejects repeat or wrong-activity codes',()=>{
  const result=checkIn(690,'DEMO690-001');
  assert.equal(result.message,'報到成功');
  assert.equal(getPeople(690).filter(p=>p.status==='已報到').length,1);
  assert.equal(checkIn(690,'DEMO690-001').message,'重複報到');
  assert.equal(checkIn(689,'DEMO690-001').ok,false);
  assert.equal(getPeople(689).filter(p=>p.status==='已報到').length,0);
  assert.equal(checkIn(690,'UNKNOWN').ok,false);
});

test('QR image decoder reads a rasterized demo registration code',()=>{
  const qr=QRCode.create('DEMO690-002',{errorCorrectionLevel:'M'});
  const scale=6,margin=4,size=(qr.modules.size+margin*2)*scale;
  const rgba=new Uint8ClampedArray(size*size*4).fill(255);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const col=Math.floor(x/scale)-margin,row=Math.floor(y/scale)-margin;
    if(row>=0&&col>=0&&row<qr.modules.size&&col<qr.modules.size&&qr.modules.get(row,col)){
      const p=(y*size+x)*4;rgba[p]=rgba[p+1]=rgba[p+2]=0;
    }
  }
  const decoded=jsQR(rgba,size,size);
  assert.equal(decoded?.data,'DEMO690-002');
  assert.equal(checkIn(690,decoded.data).message,'報到成功');
});

test('export snapshot survives later roster edits and round-trips through an Excel file',()=>{
  const columns=['活動 ID','姓名','Email','報到序號','報到狀態'];
  const rows=getPeople(690).map(p=>[690,p.name,p.email,p.code,p.status]);
  writeDemo('test-export',{columns,rows});
  writeDemo('people:690',[]);
  const saved=readDemo('test-export',null);
  assert.equal(saved.rows.length,2);
  const book=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book,XLSX.utils.aoa_to_sheet([saved.columns,...saved.rows]),'報表');
  const bytes=XLSX.write(book,{type:'buffer',bookType:'xlsx'});
  const loaded=XLSX.read(bytes,{type:'buffer'});
  assert.deepEqual(XLSX.utils.sheet_to_json(loaded.Sheets['報表'],{header:1}),[columns,...rows]);
});
