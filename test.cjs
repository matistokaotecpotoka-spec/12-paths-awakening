const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
class Element{
  constructor(){this.children=[];this.attrs={};this.style={};this.events={};this.value='';this.classes=new Set();this.classList={add:c=>this.classes.add(c),toggle:(c,on)=>on?this.classes.add(c):this.classes.delete(c)}}
  setAttribute(k,v){this.attrs[k]=v}
  removeAttribute(k){delete this.attrs[k]}
  append(...els){this.children.push(...els)}
  replaceChildren(...els){this.children=els}
  addEventListener(k,f){this.events[k]=f}
  showModal(){this.open=true}
  close(){this.open=false}
}
const elements={};
const document={getElementById:id=>elements[id]??=(new Element()),createElement:()=>new Element(),createElementNS:()=>new Element()};
const storage={};
let now=new Date(2027,0,1,12).getTime(),tick;
class TestDate extends Date{
  constructor(...args){super(...(args.length?args:[now]))}
  static now(){return now}
}
const context=vm.createContext({document,URL,Date:TestDate,setInterval:f=>{tick=f},localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v}});
vm.runInContext(script,context);
assert.equal(elements.petals.children.length,12);
assert.equal(elements.numbers.children.length,12);
assert.equal(elements.title.textContent,'Смирение');
elements.numbers.children[5].events.click();
assert.equal(elements.practiceDialog.open,true);
assert.equal(elements.title.textContent,'Управление');
assert.equal(elements.steps.children.length,3);
elements.next.onclick();assert.equal(elements.title.textContent,'Укрепление');
elements.prev.onclick();assert.equal(elements.title.textContent,'Управление');
assert.equal(elements.calendar.children.length,21);
assert.equal(elements.calendar.children[0].disabled,false);
assert.equal(elements.calendar.children[1].disabled,true);
elements.calendar.children[0].onclick();
assert.equal(elements.progressText.textContent,'1 из 21 дней');
elements.calendar.children[0].onclick();
assert.equal(elements.progressText.textContent,'0 из 21 дней');
elements.calendar.children[0].onclick();
now=new Date(2027,0,2,12).getTime();tick();
assert.equal(elements.calendar.children[1].disabled,false);
elements.calendar.children[1].onclick();
assert.equal(elements.progressText.textContent,'2 из 21 дней');
assert.equal(JSON.parse(storage['paths-calendar-v1']).done['2027-01-02'],true);
elements.bodyNote.value='Тепло в ладонях';
elements.feelNote.value='Спокойствие';
elements.mindNote.value='Внимание ясное';
elements.saveJournal.onclick();
assert.equal(JSON.parse(storage['paths-calendar-v1']).journal['2027-01-02'].body,'Тепло в ладонях');
elements.journalDate.value='2027-01-01';elements.journalDate.onchange();
assert.equal(elements.bodyNote.value,'');
elements.journalDate.value='2027-01-02';elements.journalDate.onchange();
assert.equal(elements.feelNote.value,'Спокойствие');
assert.equal(elements.mindNote.value,'Внимание ясное');
elements.timerStart.onclick();assert.equal(elements.timerStart.textContent,'Пауза');
elements.timerStart.onclick();assert.equal(elements.timerStart.textContent,'Продолжить');
elements.timerReset.onclick();assert.equal(elements.clock.textContent,'05:00');
elements.channelUrl.value='https://t.me/example';elements.liveUrl.value='';
elements.saveLinks.onclick();
assert.equal(elements.channel.href,'https://t.me/example');
assert.equal(elements.channel.hidden,false);
assert.equal(elements.live.hidden,true);
console.log('OK: paths, calendar, daily journal, timer and invitation links');
