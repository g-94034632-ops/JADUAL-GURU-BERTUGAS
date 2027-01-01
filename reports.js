/* BARSA: dashboard and 17-item daily reports. Data only via authenticated Apps Script methods. */
(function(){
'use strict';
var reports=[],loaded=false,serverSupported=true;
var $r=function(id){return document.getElementById(id);};
var E=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','"':'&quot;',"'":'&#39;'}[c];});};
var names=['Ahad','Isnin','Selasa','Rabu','Khamis','Jumaat','Sabtu'];
function weekday(d){var x=new Date(d+'T12:00:00');return isNaN(x)?'':names[x.getDay()];}
function todayMY(){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}
function schedules(){return Array.isArray(window.BARSA&&window.BARSA.db&&window.BARSA.db.history)?window.BARSA.db.history:[];}
function k(date,group){return String(date)+'|'+String(group).trim();}
function latestSchedules(){var m=new Map();schedules().forEach(function(s){if(!s||!s.date||s.group==null)return;var key=k(s.date,s.group);var old=m.get(key);if(!old||String(s.saved||'')>String(old.saved||''))m.set(key,s);});return Array.from(m.values()).sort(function(a,b){return b.date.localeCompare(a.date);});}
function reportFor(s){return reports.find(function(r){return r.date===s.date&&String(r.group)===String(s.group);});}
function status(s){if(reportFor(s))return 'Dihantar';return s.date<todayMY()?'Belum dihantar':s.date===todayMY()?'Hari ini':'Akan datang';}
function setMsg(message,error){var el=$r('dailyReportMessage');if(el){el.className='notice '+(error?'bad':'info');el.textContent=message;el.hidden=!message;}}
function banner(message,error){var el=$r('homeMessage');el.className='notice '+(error?'bad':'info');el.textContent=message;el.hidden=!message;}
async function refresh(){
 const token=authToken;
 if(!token){banner('Memuatkan jadual dan status laporan…',false);}
 try{var response=await rpc('listDailyReports',token);
 if(token!==authToken)return;
 if(!token){
  if(!Array.isArray(response.schedules))throw Error('Sila kemas kini Code.gs.');
  db.history=response.schedules;
  db.groups=Object.fromEntries(db.history.map(s=>[s.group,[]]));
  fillOptions();autofill();
 }
 reports=Array.isArray(response)?response:Array.isArray(response.reports)?response.reports:[];loaded=true;serverSupported=true;setMsg('',false);banner('',false);}
 catch(e){if(token!==authToken)return;loaded=false;serverSupported=false;reports=[];var msg='Status belum dapat dimuatkan. Semak sambungan Google dan tekan Segarkan status. ('+e.message+')';setMsg(msg,true);banner(msg,true);}
 renderHome();renderList();
}
function renderHome(){
 var all=latestSchedules(),month=$r('homeMonth').value,filter=$r('homeStatus').value;
 var relevant=all.filter(function(s){return !month||s.date.slice(0,7)===month;});
 var counts={total:relevant.length,sent:0,pending:0,upcoming:0};
 if(loaded)relevant.forEach(function(s){var st=status(s);if(st==='Dihantar')counts.sent++;else if(st==='Belum dihantar')counts.pending++;else counts.upcoming++;});
 $r('homeCountAll').textContent=String(counts.total);
 $r('homeCountSent').textContent=loaded?String(counts.sent):'—';
 $r('homeCountPending').textContent=loaded?String(counts.pending):'—';
 $r('homeCountFuture').textContent=loaded?String(counts.upcoming):'—';
 var list=relevant.filter(function(s){return !filter||(loaded&&status(s)===filter);});
 $r('homeReportRows').innerHTML=list.map(function(s){
 var st=loaded?status(s):'Belum disahkan';
 return '<tr><td>'+E(weekday(s.date))+'<br><strong>'+E(s.date)+'</strong></td><td>'+E(s.chief||'—')+'</td><td>Kumpulan '+E(s.group)+'</td><td><span class="daily-pill '+(st==='Dihantar'?'ok':st==='Belum dihantar'?'warn':'')+'">'+E(st)+'</span></td><td><button class="small" data-home-edit="'+E(s.date)+'" data-home-group="'+E(s.group)+'" '+(!serverSupported||(!authToken&&st==='Dihantar')?'disabled':'')+'>'+(st==='Dihantar'?(authToken?'Lihat / Kemas kini':'Dihantar'):'Isi laporan')+'</button></td></tr>';
 }).join('')||'<tr><td colspan="5" class="muted">Tiada jadual yang disahkan untuk pilihan ini.</td></tr>';
}
function fillOptions(){
 var sel=$r('dailyGroup'),value=sel.value;
 sel.innerHTML='<option value="">— Pilih kumpulan —</option>'+Object.keys(window.BARSA.db.groups||{}).map(function(g){return '<option value="'+E(g)+'">Kumpulan '+E(g)+'</option>';}).join('');
 sel.value=value;
}
function autofill(){
 var date=$r('dailyDate').value,group=$r('dailyGroup').value,s=latestSchedules().find(function(x){return x.date===date&&String(x.group)===group;});
 $r('dailyDay').value=weekday(date);if(s){$r('dailyChief').value=s.chief||'';$r('dailyChief').readOnly=true;$r('dailyMatch').textContent='✓ Ketua dan kumpulan dipadankan dengan jadual yang disahkan.';}else {$r('dailyChief').readOnly=false;$r('dailyMatch').textContent='Belum ada jadual disahkan untuk tarikh/kumpulan ini. Sahkan jadual terlebih dahulu sebelum simpan.';}
}
var fields=['specialActivity','teacherSpeech','adminSpeech','canteenClean','foodQuality','foodNote','toiletQuality','toiletNote','cheerSafety','disciplineLevel','seriousCase','absentTeachers','visitors','remarks','reporter'];
function clearForm(){
 $r('dailyReportForm').reset();$r('dailyId').value='';$r('dailyDate').value=todayMY();$r('dailyDay').value=weekday($r('dailyDate').value);$r('dailyChief').value='';$r('dailyChief').readOnly=false;setMsg('',false);autofill();
}
function loadForm(r){
 clearForm();$r('dailyId').value=r.id||'';$r('dailyDate').value=r.date||'';$r('dailyGroup').value=String(r.group||'');autofill();fields.forEach(function(f){if($r('daily_'+f))$r('daily_'+f).value=r[f]||'';});$r('dailyDay').value=weekday(r.date);if(r.chief)$r('dailyChief').value=r.chief; 
}
function open(date,group){
 document.querySelector('[data-tab="dailyReports"]').click();clearForm();$r('dailyDate').value=date;$r('dailyGroup').value=String(group);autofill();var existing=reports.find(function(r){return k(r.date,r.group)===k(date,group);});if(existing)loadForm(existing);$r('dailyReportForm').scrollIntoView({behavior:'smooth',block:'start'});
}
function renderList(){
 $r('privateList').hidden=!authToken;
 if(!authToken){$r('dailyReportRows').textContent='';return;}
 var month=$r('dailyListMonth').value||'',query=($r('dailySearch').value||'').toLowerCase();
 var filtered=reports.filter(function(r){return (!month||r.date.slice(0,7)===month)&&(!query||(r.chief+' '+r.reporter+' '+r.group+' '+r.date).toLowerCase().includes(query));}).sort(function(a,b){return b.date.localeCompare(a.date);});
 $r('dailyReportRows').innerHTML=filtered.map(function(r){return '<tr><td>'+E(r.date)+'</td><td>'+E(r.chief)+'</td><td>Kumpulan '+E(r.group)+'</td><td>'+E(r.reporter)+'</td><td><button type="button" data-report-edit="'+E(r.id||'')+'" data-date="'+E(r.date)+'" data-group="'+E(r.group)+'">Buka</button></td></tr>';}).join('')||'<tr><td colspan="5" class="muted">'+(loaded?'Tiada laporan direkodkan.':'Belum dapat memuatkan laporan daripada pelayan.')+'</td></tr>';
}
async function save(ev){
 ev.preventDefault();if(!serverSupported)throw Error('Fungsi laporan belum dipasang pada Google Apps Script.');
 var date=$r('dailyDate').value,group=$r('dailyGroup').value,s=latestSchedules().find(function(h){return h.date===date&&String(h.group)===group;});
 if(!s)throw Error('Sahkan jadual bagi tarikh dan kumpulan ini sebelum menghantar laporan.');
 var rec={date:date,day:weekday(date),group:group,chief:s.chief,id:$r('dailyId').value};
 fields.forEach(function(f){rec[f]=$r('daily_'+f).value.trim();});
 if(!rec.reporter)throw Error('Sila isi nama guru pelapor.');
 if(!rec.canteenClean||!rec.foodQuality||!rec.toiletQuality||!rec.cheerSafety||!rec.disciplineLevel)throw Error('Sila lengkapkan semua tahap penilaian.');
 if(!authToken&&reportFor(s))throw Error('Laporan sudah dihantar. Hubungi Ketua Kumpulan atau ADMIN untuk pembetulan.');
 var btn=$r('saveDailyBtn');btn.disabled=true;try{const token=authToken;await rpc('saveDailyReport',token,rec);if(token!==authToken)return;if(!token)clearForm();await refresh();if(token!==authToken)return;var found=reports.find(function(r){return k(r.date,r.group)===k(date,group);});if(found)$r('dailyId').value=found.id||'';setMsg('✓ Laporan berjaya dihantar dan disimpan dalam storan pelayan.',false);}finally{btn.disabled=false;}
}
function init(){
 $r('homeMonth').value=todayMY().slice(0,7);$r('dailyListMonth').value=todayMY().slice(0,7);
 $r('homeMonth').addEventListener('change',renderHome);$r('homeStatus').addEventListener('change',renderHome);
 $r('dailyListMonth').addEventListener('change',renderList);$r('dailySearch').addEventListener('input',renderList);
 $r('homeReportRows').addEventListener('click',function(e){var b=e.target.closest('[data-home-edit]');if(b)open(b.dataset.homeEdit,b.dataset.homeGroup);});
 $r('dailyReportRows').addEventListener('click',function(e){var b=e.target.closest('[data-report-edit]');if(!b)return;open(b.dataset.date,b.dataset.group);});
 $r('dailyGroup').addEventListener('change',autofill);$r('dailyDate').addEventListener('change',autofill);
 $r('newDailyReport').addEventListener('click',clearForm);
 $r('dailyReportForm').addEventListener('submit',function(e){save(e).catch(function(error){setMsg(error.message,true);});});
 clearForm();renderHome();renderList();refresh();
}
window.BarsaReports={resetGuest:function(){reports=[];loaded=false;clearForm();renderList();renderHome();},init:init,refresh:refresh,renderHome:renderHome,fillOptions:fillOptions,show:function(tab){if(tab==='home')renderHome();if(tab==='dailyReports'){fillOptions();renderList();}}};
document.addEventListener('DOMContentLoaded',init);
})();