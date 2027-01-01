const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/index.html','utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
class Element{
  constructor(){this.children=[];this.attrs={};this.style={};this.events={};this.classes=new Set();this.classList={add:c=>this.classes.add(c),toggle:(c,on)=>on?this.classes.add(c):this.classes.delete(c)}}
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
const context=vm.createContext({document,URL,setInterval:()=>0,localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v}});
vm.runInContext(script,context);
assert.equal(elements.petals.children.length,12);
assert.equal(elements.numbers.children.length,12);
assert.equal(elements.title.textContent,'Присутствие');
elements.numbers.children[5].events.click();
assert.equal(elements.practiceDialog.open,true);
assert.equal(elements.title.textContent,'Благодарность');
assert.equal(elements.steps.children.length,3);
elements.next.onclick();assert.equal(elements.title.textContent,'Намерение');
elements.prev.onclick();assert.equal(elements.title.textContent,'Благодарность');
assert.equal(elements.checks.children.length,12);
elements.checks.children[0].children[0].checked=true;
elements.checks.children[0].children[0].events.change();
assert.equal(elements.progressText.textContent,'1 из 12');
elements.timerStart.onclick();assert.equal(elements.timerStart.textContent,'Пауза');
elements.timerStart.onclick();assert.equal(elements.timerStart.textContent,'Продолжить');
elements.timerReset.onclick();assert.equal(elements.clock.textContent,'05:00');
elements.channelUrl.value='https://t.me/example';elements.liveUrl.value='';
elements.saveLinks.onclick();
assert.equal(elements.channel.href,'https://t.me/example');
assert.equal(elements.channel.hidden,false);
assert.equal(elements.live.hidden,true);
console.log('OK: 12 paths, dialog, tracker, timer and invitation links');
