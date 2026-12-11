import test from 'node:test';
import assert from 'node:assert/strict';
import { getStaffView, mockStaffActivities } from '../src/staff-data.js';

test('mock managed activities stay at five or fewer and match list counts without replacing user data',()=>{
  const events=Array.from({length:8},(_,i)=>({id:100+i}));
  const users=[['User A','a@example.com','Unit A','Admin','14','停用'],['User B','b@example.com','Unit B','User','0','啟用'],['User C','c@example.com','','User','2','啟用']];
  const copy=structuredClone(users);
  const result=mockStaffActivities(users,{'c@example.com':{units:['Unit C'],activityIds:[101,103,999,101]}},events);
  assert.deepEqual(result.rows.map(row=>row[4]),['5','0','2']);
  for(const row of result.rows){
    assert.equal(result.details[row[1]].activityIds.length,Number(row[4]));
    assert.ok(result.details[row[1]].activityIds.every(id=>events.some(event=>event.id===id)));
  }
  assert.deepEqual(result.details['c@example.com'].activityIds,[101,103]);
  assert.deepEqual(result.details['c@example.com'].units,['Unit C']);
  assert.deepEqual(result.rows[0].slice(0,4),users[0].slice(0,4));
  assert.equal(result.rows[0][5],'停用');
  assert.deepEqual(users,copy);
  assert.deepEqual(mockStaffActivities(result.rows,result.details,events),result);
  assert.equal(mockStaffActivities(users,{},[]).rows[0][4],'0');
});

const rows=[
  ['User 10','B@example.com','單位二','平台使用者','2'],
  ['User 2','a@example.com','','系統管理者','14'],
  ['User 1','C@example.com','單位一','平台使用者','0'],
];

test('all data columns sort both ways without mutating users',()=>{
  const copy=structuredClone(rows);
  for(let column=0;column<5;column++){
    const ascending=getStaffView(rows,{column});
    const descending=getStaffView(rows,{column,direction:'descending'});
    const compare=column===4?(a,b)=>Number(a)-Number(b):new Intl.Collator('zh-Hant',{numeric:true,sensitivity:'base'}).compare;
    assert.ok(ascending.slice(1).every((entry,i)=>compare(ascending[i].row[column],entry.row[column])<=0));
    assert.ok(descending.slice(1).every((entry,i)=>compare(descending[i].row[column],entry.row[column])>=0));
  }
  assert.deepEqual(rows,copy);
});

test('activity count sorting is numeric and text sorting is natural',()=>{
  assert.deepEqual(getStaffView(rows,{column:4}).map(x=>x.row[4]),['0','2','14']);
  assert.deepEqual(getStaffView(rows,{column:0}).map(x=>x.row[0]),['User 1','User 2','User 10']);
});

test('filter and sort retain source identity for edit and selection',()=>{
  const view=getStaffView(rows,{query:'平台使用者',column:0});
  assert.deepEqual(view.map(x=>x.id),[2,0]);
  assert.equal(rows[view[0].id][1],'C@example.com');
  const selected=new Set([0]);
  assert.deepEqual(view.filter(x=>selected.has(x.id)).map(x=>x.row[1]),['B@example.com']);
  assert.deepEqual(getStaffView(rows,{query:'A@EXAMPLE.COM'}).map(x=>x.id),[1]);
  assert.deepEqual(getStaffView(rows).map(x=>x.id),[0,1,2]);
  assert.deepEqual(getStaffView(rows,{query:'no match'}),[]);
});
