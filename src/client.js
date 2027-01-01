const $=id=>document.getElementById(id); let deck=[];
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tabs button').forEach(x=>x.classList.remove('active'));document.querySelectorAll('.view').forEach(x=>x.classList.remove('active'));b.classList.add('active');$(b.dataset.tab).classList.add('active')});
async function api(path,body,method='POST'){const headers={'Content-Type':'application/json'};const r=await fetch('/api'+path,{method,headers,...(body?{body:JSON.stringify(body)}:{})});const j=await r.json();if(!r.ok)throw Error(j.error||'API error');return j}
async function init(){
 try{const d=await api('/tarot/deck',null,'GET');deck=d.cards;$('cardSelect').innerHTML=deck.map((c,i)=>`<option value="${i}">${c.name}</option>`).join('')}catch(e){$('tarotOut').textContent=e.message}
 const p=JSON.parse(localStorage.getItem('xingming_profile')||'{}');
 $('name').value=p.name||'';$('birth').value=p.birthDate||'';$('time').value=p.birthTime||'';$('place').value=p.birthPlace||'';$('gender').value=p.gender||'';
 $('profileOut').textContent='免會員模式：命盤資料僅保存在此裝置。';
}
window.saveProfile=()=>{const p={name:$('name').value,birthDate:$('birth').value,birthTime:$('time').value,birthPlace:$('place').value,gender:$('gender').value};localStorage.setItem('xingming_profile',JSON.stringify(p));$('profileOut').textContent='已儲存於此裝置，無需註冊或登入。'};
window.loadProfile=()=>{const p=JSON.parse(localStorage.getItem('xingming_profile')||'{}');$('name').value=p.name||'';$('birth').value=p.birthDate||'';$('time').value=p.birthTime||'';$('place').value=p.birthPlace||'';$('gender').value=p.gender||'';$('profileOut').textContent='已從此裝置讀取命盤資料。'};
window.convertLunar=async()=>{try{const [year,month,day]=$('solarDate').value.split('-').map(Number);const r=await api('/calendar/lunar',{year,month,day});$('calendarOut').textContent=JSON.stringify(r,null,2)}catch(e){$('calendarOut').textContent=e.message}};
window.ziweiChart=async()=>{try{const b=$('birth').value.split('-').map(Number);const [hour,minute]=($('time').value||'12:00').split(':').map(Number);const r=await api('/ziwei/chart',{year:b[0],month:b[1],day:b[2],hour,minute,gender:$('gender').value,place:$('place').value});$('ziweiOut').textContent=JSON.stringify(r,null,2)}catch(e){$('ziweiOut').textContent=e.message}};
window.fiveGrid=async()=>{try{const r=await api('/name/five-grid',{surname:$('surname').value,givenName:$('given').value,strokes:JSON.parse($('strokes').value)});$('nameOut').textContent=JSON.stringify(r,null,2)}catch(e){$('nameOut').textContent=e.message}};
window.showCard=()=>{const c=deck[Number($('cardSelect').value)];$('tarotOut').textContent=c?`${c.name}\n正位：${c.upright}\n逆位：${c.reversed}\n牌組：${c.arcana}${c.suit?' / '+c.suit:''}`:'牌庫載入中'};
window.randomTarot=()=>{if(!deck.length)return;const c=deck[Math.floor(Math.random()*deck.length)],rev=Math.random()<.3;$('tarotOut').textContent=`${c.name}（${rev?'逆位':'正位'}）\n${rev?c.reversed:c.upright}`};
const profilePayload=()=>({name:$('name').value,birthDate:$('birth').value,birthTime:$('time').value,birthPlace:$('place').value,gender:$('gender').value});
window.forecast=async()=>{try{const period=$('period').value;const r=await api('/forecasts',{profile:profilePayload(),period,date:new Date().toISOString().slice(0,10)});$('forecastOut').textContent=r.forecast}catch(e){$('forecastOut').textContent=e.message}};
window.aiReading=async()=>{try{const r=await api('/ai/reading',{profile:{...profilePayload(),question:$('question').value},topic:$('topic').value,systems:{}});$('aiOut').textContent=r.reading}catch(e){$('aiOut').textContent=e.message}};
init();
