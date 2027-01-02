const SEED={groups:{},timetables:{}};
let SCHOOL_LOGO=null;
const logoReady=fetch('./school-logo.png?v=2').then(r=>{if(!r.ok)throw Error('Logo sekolah tidak dapat dimuatkan.');return r.blob()}).then(blob=>new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>{SCHOOL_LOGO=r.result;resolve()};r.onerror=reject;r.readAsDataURL(blob)})).catch(()=>{});
const DAYS=['ISNIN','SELASA','RABU','KHAMIS','JUMAAT'];
const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=s=>s.replace(/\s*\((?:P?K)\)?/g,'').trim().replace(/\s+/g,' ');
const norm=s=>clean(s).toUpperCase().replace(/[^A-Z0-9]/g,'');
function isUnwell(n){return db.unwell?.[norm(n)]===true;}
function sex(n){let value=db.genderOverrides?.[norm(n)];if(value==='L'||value==='P')return value;return /\b(BINTI|BT)\b|A\s*\/\s*P\b|ANAK PEREMPUAN/i.test(n)?'P':/\b(BIN)\b|A\s*\/\s*L\b|ANAK LELAKI/i.test(n)?'L':'?'}
const roles=[
 ['kabin','Waktu awal','Kelas kabin',1,'Mengawal murid yang datang awal di kabin sehingga guru bertugas lain tiba.'],
 ['turun','Waktu hadir','Tempat turun kenderaan',2,'Mengawal lalu lintas kereta, van dan bas di Pintu B.'],
 ['dewan','Waktu hadir','Dewan terbuka',2,'Mengawal murid; program Anakku Gemilang dan solat Zohor.'],
 ['padewan','Waktu hadir','PA sistem dewan',1,'Memegang mikrofon dan mengetuai kawalan murid di dewan. Mengurus PA sistem dewan.'],
 ['gelanggang','Waktu hadir','Gelanggang',3,'Mengawal murid; program Anakku Gemilang dan solat Zohor.'],
 ['pagelanggang','Waktu hadir','PA sistem gelanggang',1,'Memegang mikrofon dan mengetuai kawalan murid. Mengurus PA sistem gelanggang.'],
 ['moral','Waktu hadir','Murid Moral',1,'Menjaga murid Moral di kantin semasa murid Islam berkumpul.'],
 ['r1kantin','Rehat 1','Kantin dan RMT',2,'Mengawal murid Tahun 1; memastikan murid RMT mengambil makanan dan kebersihan kantin.'],
 ['r1dewan','Rehat 1','Dewan terbuka',2,'Mengumpulkan dan mengawal murid Tahun 1 di dewan.'],
 ['r2dewan','Rehat 2','Dewan terbuka (Tahun 3)',2,'Mengumpulkan dan mengawal murid Tahun 3.'],
 ['r2gelanggang','Rehat 2','Gelanggang (Tahun 2)',2,'Mengumpulkan dan mengawal murid Tahun 2.'],
 ['r2kantin','Rehat 2','Kantin',3,'Mengawal murid Tahun 2 dan 3; makanan RMT dan kebersihan kantin.'],
 ['balikpa','Waktu balik','Arahan PA sistem',1,'Memberi arahan pergerakan balik dan memastikan murid beratur mengikut pintu.'],
 ['tanggakantin','Waktu balik','Tangga kantin',1,'Mengawal pergerakan balik murid di tangga kantin.'],
 ['pintua','Waktu balik','Pintu A',3,'Mengawal murid; membenarkan murid keluar apabila penjaga hadir.'],
 ['tanggasurau','Waktu balik','Tangga surau',1,'Mengawal pergerakan balik murid di tangga surau.'],
 ['pintub','Waktu balik','Pintu B',1,'Mengawal pergerakan balik murid di Pintu B.'],
 ['bas','Waktu balik','Pondok tunggu bas',3,'Memastikan murid menunggu bas atau van dalam keadaan terkawal.'],
 ['akhir','Tunggu akhir','Pondok menunggu',1,'Menunggu dan mengawal murid sehingga semua murid pulang.'],
 ['laporan','Laporan','Laporan bertugas',1,'Menyediakan laporan bertugas harian.']
].map(([id,phase,label,count,desc])=>({id,phase,label,count,desc}));
const DEFAULT_TIMES={normal:{'Waktu awal':['11:30','12:00'],'Waktu hadir':['12:00','13:30'],'Rehat 1':['15:10','15:30'],'Rehat 2':['15:40','16:00'],'Waktu balik':['18:10','18:20'],'Tunggu akhir':['18:10','19:00']},friday:{'Waktu awal':['11:30','12:00'],'Waktu hadir':['12:00','13:30'],'Rehat 1':['15:30','15:50'],'Rehat 2':['16:00','16:20'],'Waktu balik':['18:20','18:40'],'Tunggu akhir':['18:20','19:00']}};
const clone=x=>JSON.parse(JSON.stringify(x));
let db={schema:1,templateRevision:2,groups:{},timetables:{},availability:{},aliases:{},quotas:Object.fromEntries(roles.map(r=>[r.id,r.count])),times:clone(DEFAULT_TIMES),history:[],submissions:[],version:'',uploadDate:'',pending:null};
let authToken='',authRole='',serverRevision=0,saveChain=Promise.resolve(),saveFailed=false;
function decodeResponse(raw){
 if(typeof raw!=='string'||!raw.trim())throw Error('Respons pelayan kosong. Pastikan Code.gs dan Index.html versi terkini telah disimpan, kemudian Deploy > Manage deployments > Edit > New version > Deploy. Buka semula pautan /exec.');
 let response;try{response=JSON.parse(raw)}catch(e){throw Error('Respons pelayan tidak sah. Kemas kini kedua-dua fail dan terbitkan New version.');}
 if(!response||response.ok!==true){throw Error(response?.error||'Pelayan tidak memulangkan data yang sah.');}
 if(response.data===null||response.data===undefined)throw Error('Data pelayan kosong. Sila buka semula pautan /exec selepas deployment dikemas kini.');
 return response.data;
}
function rpc(method,...args){return window.BarsaBridge.call(method,args).then(decodeResponse);}
function checkedStateResponse(x){if(!x||typeof x!=='object'||!x.state||!x.state.groups||!x.state.timetables||!Array.isArray(x.state.history)||!Array.isArray(x.state.submissions)||!Number.isInteger(x.revision))throw Error('Data konfigurasi pelayan tidak lengkap. Kemas kini Code.gs dan Index.html serta deployment, kemudian log masuk semula.');return x;}
function cloudStatus(text,bad=false){$('cloudStatus').textContent=text;$('cloudStatus').style.color=bad?'#b44030':'#24745b';}
async function refreshCloud(){await saveChain;if(saveFailed)throw Error('Simpanan terdahulu gagal. Muat semula halaman dan log masuk semula.');let x=checkedStateResponse(await rpc('loadState',authToken));readReceipts(x);db=x.state;serverRevision=x.revision;db.aliases??={};return x;}
db.aliases??={};
if(db.templateRevision!==2){db.quotas=Object.fromEntries(roles.map(r=>[r.id,r.count]));db.templateRevision=2;db.availability={};}
const canonical=n=>norm(n).replace(/MOHAMMAD|MOHAMAD|MUHAMAD|MUHAMMAD|MOHD|MUHD/g,'MUHAMMAD').replace(/^NOOR/,'NUR');
const knownNames={};
let current=null,mode='auto',activeTab='leader';
function save(){if(authRole!=='admin')throw Error('Hanya ADMIN boleh mengubah tetapan.');let snapshot=clone(db);cloudStatus('Sedang menyimpan ke Google Sheets…');let operation=saveChain.then(async()=>{if(saveFailed)throw Error('Simpanan sebelumnya gagal. Muat semula halaman.');let r=await rpc('saveConfig',authToken,snapshot,serverRevision);serverRevision=r.revision;cloudStatus('✓ Tetapan disimpan dalam Google Sheets');});saveChain=operation.catch(e=>{saveFailed=true;cloudStatus('Simpanan gagal: '+e.message,true);say(e.message,true);});return operation;}
function say(msg,error=false){$('notice').className='notice '+(error?'bad':'good');$('notice').textContent=msg;$('notice').hidden=false;}
function safe(fn){return async(...a)=>{try{await fn(...a)}catch(e){say(e.message,true)}}}
function isLongLeave(name){return db.longLeave?.[norm(name)]===true;}
function activeMembers(group){return (db.groups[group]||[]).filter(n=>!isLongLeave(n));}
function leaveNames(group){return (db.groups[group]||[]).filter(isLongLeave);}
function members(){return activeMembers($('group').value)}
function dayOf(date){let d=new Date(date+'T12:00:00').getDay();return DAYS[d-1]||null}
function weekOf(date){let d=new Date(date+'T12:00:00');d.setDate(d.getDate()-((d.getDay()+6)%7));return d.toISOString().slice(0,10)}
function lastSchedule(date,group){return generationValue('lastSchedule:'+JSON.stringify([date,group]),()=>lastScheduleUncached(date,group));}
function lastScheduleUncached(date,group){let week=weekOf(date),day=dayOf(date);return db.history.filter(h=>h.group===group&&weekOf(h.date)<week&&dayOf(h.date)===day).sort((a,b)=>b.date.localeCompare(a.date)||b.saved.localeCompare(a.saved))[0]}
function previousRole(name,id,date=$('date').value,group=$('group').value){return generationValue('previousRole:'+JSON.stringify([name,id,date,group]),()=>previousRoleUncached(name,id,date,group));}
function previousRoleUncached(name,id,date=$('date').value,group=$('group').value){if(['kabin','akhir','laporan'].includes(id))return false;return lastSchedule(date,group)?.assign[id]?.includes(name)||false}
function minute(s){let [h,m]=s.split(':').map(Number);return h*60+m}
function matchTT(name,tt=db.timetables){let key=Object.keys(tt).find(k=>norm(k)===norm(name))||db.aliases?.[norm(name)];if(key&&tt[key])return tt[key];let alias=knownNames[name];if(alias&&tt[alias])return tt[alias];let candidates=Object.keys(tt).filter(k=>canonical(k)===canonical(name));return candidates.length===1?tt[candidates[0]]:null}
function restPlan_(times,day){
 if(day==='JUMAAT')return times.friday;
 if((day==='RABU'||day==='KHAMIS')&&times.wedThu)return times.wedThu;
 return times.normal;
}
function inference(name,day,rest,tt=db.timetables){let t=matchTT(name,tt);if(!t||!Array.isArray(t.busy?.[day]))return '?';let time=restPlan_(db.times,day)['Rehat '+rest];let a=minute(time[0]),b=minute(time[1]);return t.busy[day].some(([s,e])=>s<b&&e>a)?'busy':'free'}
function availability(name,day,rest){return generationValue('availability:'+JSON.stringify([name,day,rest]),()=>availabilityUncached(name,day,rest));}
function availabilityUncached(name,day,rest){const status=inference(name,day,rest),manual=db.availability?.[norm(name)]?.[day]?.[rest];
 if(status==='busy'||manual==='busy')return 'busy';
 return status==='free'||manual==='free'?'free':'?'}
function setAv(name,day,rest,value){let k=norm(name);db.availability[k]??={};db.availability[k][day]??={};db.availability[k][day][rest]=value}
function invalidate(){current=null;$('result').hidden=true;}
function init(){
 const old=$('group').value; $('group').innerHTML=Object.keys(db.groups).map(k=>`<option value="${esc(k)}">Kumpulan ${esc(k)} · ${activeMembers(k).length} guru aktif</option>`).join('');if(db.groups[old])$('group').value=old;
 $('adminGroup').innerHTML=$('group').innerHTML;
 $('version').textContent=db.version;$('uploadDate').textContent=db.uploadDate;
 refreshMembers();if(authRole==='admin'){renderQuotas();renderTimes();renderGroups();renderSubmissions();renderPending();}renderHistory();window.BarsaReports?.fillOptions();window.BarsaReports?.renderHome();
}
function renderCabin(){for(let [role,id] of [['kabin','cabinChoices'],['akhir','lateChoices'],['laporan','reportChoices']]){let picked=[...document.querySelectorAll('[data-fixed="'+role+'"]')].map(x=>x.value);$(id).innerHTML=Array.from({length:db.quotas[role]},(_,i)=>`<label><span>${role==='kabin'?'Petugas kelas kabin':role==='akhir'?'Petugas tunggu akhir':'Petugas laporan bertugas'}${db.quotas[role]>1?' '+(i+1):''}</span><select data-fixed="${role}" aria-label="${role==='kabin'?'Petugas kelas kabin':role==='akhir'?'Petugas tunggu akhir':'Petugas laporan bertugas'} ${i+1}" style="width:100%"><option value="">— Pilih nama guru —</option>${members().map(n=>`<option value="${esc(n)}" ${picked[i]===n?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`).join('')||'<small>Tiada petugas ditetapkan oleh ADMIN.</small>';}}
function refreshMembers(){let a=members();renderCabin();$('chief').innerHTML=a.map(n=>`<option>${esc(n)}</option>`).join('');$('memberlist').innerHTML=a.map(n=>`<span class="member"><i class="dot ${sex(n)==='L'?'male':''}"></i>${esc(n)} <small>${sex(n)==='?'?'Jantina belum dikenal pasti':sex(n)==='L'?'L':'P'}</small></span>`).join('');$('teacherCount').textContent=a.length;$('memberCount').textContent=a.length+' ahli';invalidate();if(authRole==='admin')renderReview();}
function renderGroups(){let k=$('adminGroup').value||Object.keys(db.groups)[0];$('groupText').value=(db.groups[k]||[]).join('\n');renderTeacherStatus(k);}
function renderTeacherStatus(group){$('teacherStatusList').innerHTML=(db.groups[group]||[]).map((n,i)=>{let gender=db.genderOverrides?.[norm(n)]||'';return '<div class="teacher-status-row"><span class="teacher-status-name">'+(i+1)+'. '+esc(n)+'</span><label><span>Status bertugas</span><select data-teacher-status="'+esc(n)+'" aria-label="Status '+esc(n)+'"><option value="active" '+(!isLongLeave(n)?'selected':'')+'>Aktif</option><option value="leave" '+(isLongLeave(n)?'selected':'')+'>CUTI PANJANG</option></select></label><label><span>Kesihatan</span><select data-teacher-health="'+esc(n)+'" aria-label="Kesihatan '+esc(n)+'"><option value="healthy" '+(!isUnwell(n)?'selected':'')+'>Sihat</option><option value="unwell" '+(isUnwell(n)?'selected':'')+'>Tidak sihat</option></select></label><label><span>Jantina</span><select data-teacher-gender="'+esc(n)+'" aria-label="Jantina '+esc(n)+'"><option value="" '+(!gender?'selected':'')+'>Automatik (ikut nama)</option><option value="L" '+(gender==='L'?'selected':'')+'>Lelaki</option><option value="P" '+(gender==='P'?'selected':'')+'>Perempuan</option></select></label></div>';}).join('');}
$('teacherStatusList').onchange=safe(async e=>{let name=e.target.dataset.teacherStatus||e.target.dataset.teacherGender||e.target.dataset.teacherHealth;if(!name)return;let select=e.target;select.disabled=true;let genderChange=e.target.dataset.teacherGender!==undefined,healthChange=e.target.dataset.teacherHealth!==undefined;if(healthChange){db.unwell??={};if(select.value==='unwell')db.unwell[norm(name)]=true;else delete db.unwell[norm(name)];}else if(genderChange){db.genderOverrides??={};if(select.value)db.genderOverrides[norm(name)]=select.value;else delete db.genderOverrides[norm(name)];}else{db.longLeave??={};if(select.value==='leave')db.longLeave[norm(name)]=true;else delete db.longLeave[norm(name)];}try{await save();invalidate();refreshMembers();auditCapacity();say((healthChange?'Kesihatan ':genderChange?'Jantina ':'Status ')+name+' disimpan. Jana semula jadual menggunakan tetapan terkini.');}finally{select.disabled=false;}});

function renderQuotas(){$('quotaTable').innerHTML=roles.map(r=>`<tr><td><small>${r.phase}</small><br>${r.label}</td><td><input aria-label="Bilangan ${r.label}" type="number" min="0" max="50" value="${db.quotas[r.id]}" data-quota="${r.id}"></td></tr>`).join('')}
const dutyDays={monTue:'Isnin & Selasa',wedThu:'Rabu & Khamis',fri:'Jumaat'};
const standardHours={
 monTue:['12:00','18:40','11:50','18:45'],
 wedThu:['12:00','18:15','11:50','18:45'],
 fri:['13:40','18:40','13:30','18:45']
};
const hourLabels=['Guru bertugas','Guru tunggu awal dan akhir'];
function validHours(v){
 return Array.isArray(v)&&v.length===4&&v.every(t=>typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t))&&v[2]<=v[0]&&v[0]<v[1]&&v[1]<=v[3];
}
function dutyHours(date){
 const key=({ISNIN:'monTue',SELASA:'monTue',RABU:'wedThu',KHAMIS:'wedThu',JUMAAT:'fri'})[dayOf(date)];
 if(!key)return null;
 const saved=db.dutyHours?.[key];
 return [...(validHours(saved)?saved:standardHours[key])];
}
function clock(t){
 const [h,m]=t.split(':');
 return (+h%12||12)+'.'+m+' '+(+h<12?'pagi':+h===12?'tgh':'ptg');
}
function hoursSummary(v){
 if(!validHours(v))return '';
 return hourLabels.map((label,i)=>'<div><b>'+label+'</b><br>Datang '+clock(v[i*2])+' · Balik '+clock(v[i*2+1])+'</div>').join('');
}
function showDayHours(){
 const box=$('dayHours');if(!box)return;
 const v=dutyHours($('date').value);
 box.hidden=!v;box.innerHTML=hoursSummary(v);
}
const restKeys={monTue:'normal',wedThu:'wedThu',fri:'friday'};
function renderTimes(){
 $('timeSettings').innerHTML=Object.entries(dutyDays).map(([key,title])=>{
  const v=validHours(db.dutyHours?.[key])?db.dutyHours[key]:standardHours[key];
  const part=restKeys[key],recess=db.times[part]||db.times.normal;
  const point=(i,label)=>'<label class="slot21"><span>'+label+'</span><input type="time" aria-label="'+title+' '+label+'" data-duty="'+key+'|'+i+'" value="'+v[i]+'"></label>';
  const interval=(n,year)=>{
   const phase='Rehat '+n;
   return '<div class="slot21"><span>'+phase+'<small>'+year+'</small></span><div class="range21">'+[0,1].map(j=>'<input type="time" aria-label="'+title+' '+phase+(j?' tamat':' mula')+'" data-time="'+part+'|'+phase+'|'+j+'" value="'+esc(recess[phase][j])+'">').join('<small>hingga</small>')+'</div></div>';
  };
  return '<fieldset class="hourset"><legend>'+title+'</legend>'+
   point(2,'Tunggu awal · Datang')+point(0,'Guru bertugas · Datang')+
   interval(1,'Tahun 1')+interval(2,'Tahun 2 dan 3')+
   point(1,'Guru bertugas · Balik')+point(3,'Tunggu akhir · Balik')+'</fieldset>';
 }).join('');
}
function renderReview(){if(!$('reviewTable'))return;let a=db.groups[$('reviewGroup')?.value]||members();$('reviewGroup').innerHTML=Object.keys(db.groups).map(k=>`<option ${a===db.groups[k]?'selected':''} value="${esc(k)}">Kumpulan ${esc(k)}</option>`).join('');
 $('reviewTable').innerHTML='<thead><tr><th>Guru</th>'+DAYS.map(d=>`<th>${d}<br><small>Rehat 1 / Rehat 2</small></th>`).join('')+'</tr></thead><tbody>'+a.map(n=>`<tr><td>${esc(n)}${matchTT(n)?'':`<br><b class="danger">Tiada padanan jadual</b><select style="font-size:10px;max-width:190px;margin-top:6px" aria-label="Padankan jadual ${esc(n)}" data-match="${esc(n)}"><option value="">Pilih nama dalam PDF…</option>${Object.keys(db.timetables).sort().map(t=>`<option value="${esc(t)}">${esc(t)}</option>`).join('')}</select>`}</td>`+DAYS.map(d=>`<td><div class="avpair">`+[1,2].map(r=>{let v=availability(n,d,r),hint=inference(n,d,r);return `<select aria-label="${esc(n)} ${d} rehat ${r}" data-av="${esc(n)}|${d}|${r}" class="${v}"><option value="?" ${v==='?'?'selected':''}>? Semak</option><option value="free" ${hint==='busy'?'disabled':''} ${v==='free'?'selected':''}>Lapang</option><option value="busy" ${v==='busy'?'selected':''}>Mengajar</option></select><small>PDF: ${hint==='free'?'lapang':hint==='busy'?'mengajar':'tiada data'}</small>`}).join('')+'</div></td>').join('')+'</tr>').join('')+'</tbody>';
}
function renderPending(){let p=db.pending;$('pending').hidden=false;$('activateTT').disabled=!p;$('pendingText').textContent=p?`${p.name} · ${Object.keys(p.data).length} jadual guru dikenal pasti. Tekan Aktifkan versi baharu untuk menggantikan jadual lama. Kekosongan rehat akan dikira semula; sejarah giliran dikekalkan.`:'Belum ada fail baharu untuk diaktifkan. Pilih fail jadual waktu di atas dan tunggu sehingga bacaan serta simpanan selesai.';}
function summary(){let rows=Object.keys(db.groups).length;$('statGroups').textContent=rows;}
function renderHistory(){
 summary();
 const rows=db.history.slice().sort((a,b)=>String(b.saved||'').localeCompare(String(a.saved||''))||b.date.localeCompare(a.date));
 const items=rows.map(h=>'<div class="history-row"><div><strong>'+esc(h.date)+'</strong><br><small>Kumpulan '+esc(h.group)+' · '+esc(h.chief)+'<br>Disimpan '+esc(h.saved?new Date(h.saved).toLocaleString('ms-MY',{timeZone:'Asia/Kuala_Lumpur'}):'—')+'<br>'+esc(receiptText(h))+'</small></div><button type="button" class="ghost" data-open="'+esc(h.id)+'">Buka</button></div>').join('');
 $('history').innerHTML=items||'<p class="muted">Belum ada jadual disahkan.</p>';
 $('history').scrollTop=0;
}

let receipts=[],canReceive=false;
function readReceipts(x){
 canReceive=Array.isArray(x.state.receipts);
 receipts=canReceive?x.state.receipts:[];
}
function receiptOf(h){return receipts.find(t=>t.key===String(h.group)+'|'+h.date+'|'+h.saved)}
function myStamp(value){return new Date(value).toLocaleString('ms-MY',{timeZone:'Asia/Kuala_Lumpur'})}
function receiptText(h){
 const t=receiptOf(h);
 return t?'✓ Diterima ADMIN · '+myStamp(t.at):'Menunggu pengesahan ADMIN';
}
function pdfFor(h){
 return db.submissions.slice().reverse().find(p=>String(p.group)===String(h.group)&&p.chief===h.chief&&
 (String(p.date).slice(0,10)===h.date||new Date(new Date(p.date).getTime()+28800000).toJSON()?.slice(0,10)===h.date)&&Date.parse(p.sent)>=Date.parse(h.saved));
}
function renderSubmissions(){
 const panel=$('submissions');
 if(authRole!=='admin'){panel.innerHTML='';return}
 const rows=db.history.slice().sort((a,b)=>Number(!!receiptOf(a))-Number(!!receiptOf(b))||String(b.saved).localeCompare(String(a.saved)));
 const pending=rows.filter(h=>!receiptOf(h)).length;
 panel.innerHTML='<p><b>'+pending+' menunggu pengesahan · '+(rows.length-pending)+' diterima</b></p>'+
 (!canReceive?'<p class="notice info">Untuk menerima jadual, kemas kini Code.gs dan Bridge.html versi 24 dan terbitkan versi baharu.</p>':'')+
 rows.map(h=>{
  const pdf=pdfFor(h),done=receiptOf(h);
  const link=pdf&&/^https:\/\/drive\.google\.com\//.test(pdf.pdfUrl)?'<a target="_blank" rel="noopener" href="'+esc(pdf.pdfUrl)+'">Buka PDF</a>':pdf?'PDF dihantar':'Tiada PDF untuk versi ini';
  const detail=roles.map(r=>'<p><b>'+esc(r.label)+' · '+esc(getTime(h,r.phase))+'</b><br>'+esc((h.assign?.[r.id]||[]).join(', ')||'Tiada petugas')+'</p>').join('');
  return '<article style="border-top:1px solid #cbdedb;padding:14px 0"><b>'+esc(h.date)+' · Kumpulan '+esc(h.group)+'</b><br>'+esc(h.chief)+'<br><small>Disimpan '+esc(myStamp(h.saved))+' · '+link+'</small><p class="notice '+(done?'good':'info')+'">'+esc(receiptText(h))+'</p><details><summary>Semak jadual</summary>'+detail+'</details>'+
  (done?'':'<button type="button" class="primary" style="margin-top:10px" data-accept="'+esc(h.id)+'" data-version="'+esc(h.saved)+'" '+(canReceive?'':'disabled')+'>Sah dan Terima</button>')+'</article>';
 }).join('')+'<details><summary>Sejarah penghantaran PDF ('+db.submissions.length+')</summary>'+db.submissions.slice().reverse().map(p=>'<p>Kumpulan '+esc(p.group)+' · '+esc(p.chief)+'<br>'+esc(myStamp(p.sent))+'</p>').join('')+'</details>';
}
$('submissions').onclick=async e=>{
 const b=e.target.closest('[data-accept]');
 if(!b||b.disabled||authRole!=='admin'||!canReceive)return;
 const token=authToken,h=db.history.find(x=>x.id===b.dataset.accept&&x.saved===b.dataset.version);
 if(!h||!window.confirm('Sah dan terima jadual '+h.date+' untuk Kumpulan '+h.group+' di bawah ketua '+h.chief+'?'))return;
 const status=$('acceptStatus')||$('notice');
 b.disabled=true;b.textContent='Mengesahkan…';status.hidden=false;status.className='notice info';status.textContent='Menyimpan penerimaan…';
 try{
  await rpc('acceptSchedule',token,h.id,h.saved);
  const x=checkedStateResponse(await rpc('loadState',token));
  if(token!==authToken)return;
  readReceipts(x);db.history=x.state.history;db.submissions=x.state.submissions;
  renderHistory();renderSubmissions();window.BarsaReports?.renderHome();
  if(!receiptOf(h)||!db.history.some(v=>v.id===h.id&&v.saved===h.saved))throw Error('Versi ini belum dapat disahkan. Semak rekod terkini.');
  status.className='notice good';status.textContent='✓ Jadual '+h.date+' · Kumpulan '+h.group+' diterima oleh ADMIN.';
 }catch(err){if(token===authToken){status.className='notice bad';status.textContent=err.message;b.disabled=false;b.textContent='Sah dan Terima'}}
 if(token===authToken)status.scrollIntoView({block:'nearest'});
};

const FLEX_LOCATIONS=['gelanggang','r1dewan','r2kantin','r2gelanggang','pintua'];
function groupQuotas(group){return generationValue('groupQuotas:'+JSON.stringify([group]),()=>groupQuotasUncached(group));}
function groupQuotasUncached(group){let q=clone(db.quotas);if((db.groups[group]||[]).length===13){q.gelanggang+=1;q.pintua+=1;}for(let r of roles){if(FLEX_LOCATIONS.includes(r.id)&&q[r.id]>5)q[r.id]=5;}return q;}
function roleCapacity(c,id){return FLEX_LOCATIONS.includes(id)&&db.quotas[id]>0?5:groupQuotas(c.group)[id];}
function adaptRestQuotas(c){if(c.mode==='manual')return;if((db.groups[c.group]||[]).length===13)roles.filter(r=>r.phase.startsWith('Rehat')&&FLEX_LOCATIONS.includes(r.id)).forEach(r=>c.quotas[r.id]=Math.min(db.quotas[r.id],c.assign[r.id].length));}
function scheduleDensity(n,date){let tt=matchTT(n);return (tt?.busy?.[dayOf(date)]||[]).reduce((sum,[a,b])=>sum+b-a,0);}
function sectionKey(phase){return phase==='Waktu hadir'?'hadir':phase.startsWith('Rehat')?'rehat':phase==='Waktu balik'?'balik':null;}
function editSection(r){
 if(r.id==='kabin')return 'hadir';
 if(r.id==='akhir')return 'balik';
 return sectionKey(r.phase);
}
function assignedElsewhere(c,r,n){
 const key=editSection(r);
 return key?roles.filter(o=>o.id!==r.id&&editSection(o)===key&&c.assign[o.id]?.includes(n)):[];
}
function restStatus(n,day,slot){
 if(isLongLeave(n))return 'leave';
 return availability(n,day,slot);
}
const restLabels={free:'Lapang',busy:'Mengajar',leave:'Cuti panjang','?':'Belum disahkan'};
function restBadge(n,day,slot){
 const status=restStatus(n,day,slot);
 const color=status==='free'?'#11654b':status==='busy'?'#a13324':'#67501d';
 return '<small style="display:inline-block;font-weight:bold;color:'+color+'">'+(restLabels[status]||restLabels['?'])+'</small>';
}
function restAllowed(c,r,n){
 return !r.phase.startsWith('Rehat')||restStatus(n,dayOf(c.date),r.phase.endsWith('1')?1:2)==='free';
}
function candidatesForRole(c,r){
 return r.phase.startsWith('Rehat')?(db.groups[c.group]||[]):activeMembers(c.group);
}
function pickRow(c,r,n){
 const selected=c.assign[r.id].includes(n),rest=r.phase.startsWith('Rehat');
 const allowed=restAllowed(c,r,n);
 const badge=rest?'<br>'+restBadge(n,dayOf(c.date),r.phase.endsWith('1')?1:2):'';
 const note=allowed?pickNote(c,r,n):selected?'<em>Buang tanda untuk menukar guru</em>':'';
 return '<label><input type="checkbox" data-pick="'+r.id+'" value="'+esc(n)+'" '+(selected?'checked':allowed?'':'disabled')+'><span>'+esc(numberedTeacher(c,n,r.phase))+badge+(note?' '+note:'')+'</span></label>';
}
function restErrors(c){
 const errors=[];
 for(const r of roles.filter(r=>r.phase.startsWith('Rehat'))){
  for(const n of c.assign[r.id]||[])if(!restAllowed(c,r,n))errors.push(n+' tidak disahkan lapang untuk '+r.phase+'. Buang tanda atau pilih guru lain.');
 }
 return errors;
}
function pickNote(c,r,n){
 const notes=assignedElsewhere(c,r,n).map(o=>'Pindah dari '+o.label+' ('+o.phase+')');
 if(r.id==='turun'&&isUnwell(n))notes.push('Tidak sihat');
 if(r.phase.startsWith('Rehat')){
  const state=availability(n,dayOf(c.date),r.phase.endsWith('1')?1:2);
  if(state!=='free')notes.push(state==='busy'?'Sedang mengajar':'Semak jadual');
 }
 return notes.length?'<em>'+esc(notes.join(' · '))+'</em>':'';
}
function editedWarnings(c){
 const target=groupQuotas(c.group),notes=[];
 for(const r of roles){
  const names=c.assign[r.id]||[];
  if(names.length!==target[r.id])notes.push(r.label+' ('+r.phase+') · '+names.length+' daripada '+target[r.id]+' guru.');
  for(const n of names){
   if(r.id==='turun'&&isUnwell(n))notes.push(n+' ditanda tidak sihat untuk kawalan kenderaan.');
   
  }
 }
 return notes;
}
function changeAssignment(e){
 const id=e.target.dataset.pick,n=e.target.value,r=roles.find(o=>o.id===id);
 if(!current||!r||!(db.groups[current.group]||[]).includes(n))return;
 const on=e.target.checked;
 if(on&&(isLongLeave(n)||!restAllowed(current,r,n))){e.target.checked=false;say(n+' tidak lapang atau belum disahkan untuk '+r.phase+'.',true);return}
 if(current.assign[id].includes(n)===on)return;
 const prior=on?assignedElsewhere(current,r,n):[];
 if(current.mode!=='manual')current.editedByLeader=true;
 current.mode='manual';
 for(const o of prior)current.assign[o.id]=current.assign[o.id].filter(name=>name!==n);
 if(on)current.assign[id].push(n);
 else current.assign[id]=current.assign[id].filter(name=>name!==n);
 current.cabin=current.assign.kabin.slice();
 current.late=current.assign.akhir.slice();
 current.report=current.assign.laporan.slice();
 current.saved=null;
 renderResult();
 if(prior.length)$('rotationInfo').textContent+=' '+n+' dipindahkan dari '+prior.map(o=>o.label).join(', ')+' ke '+r.label+'. Semak baki petugas di lokasi asal.';
 say('Perubahan ketua diterima. Semak jadual dan tekan Hantar kepada ADMIN untuk menyerahkan PDF.');
}

function manualErrors(c){let ns=activeMembers(c.group),errors=restErrors(c);if(!c.date||!ns.includes(c.chief))errors.push('Pilih tarikh, kumpulan dan ketua yang sah.');for(let r of roles){let names=c.assign?.[r.id];if(!Array.isArray(names)||names.some(n=>!ns.includes(n)))errors.push('Nama guru tidak sah pada '+r.label);else if(new Set(names).size!==names.length)errors.push('Nama berulang pada '+r.label);}for(let key of ['hadir','rehat','balik']){let names=roles.filter(r=>sectionKey(r.phase)===key).flatMap(r=>c.assign?.[r.id]||[]);if(new Set(names).size!==names.length)errors.push('Satu guru satu tugas dalam bahagian '+key+'.');}return [...new Set(errors)];}
function showRestInfo(){let group=$('group').value,date=$('date').value,day=dayOf(date);if(!day)throw Error('Pilih tarikh Isnin hingga Jumaat untuk melihat jadual rehat.');$('restInfoMeta').textContent='Kumpulan '+group+' · '+day+' · '+date;$('restInfoBody').innerHTML=(db.groups[group]||[]).map((n,i)=>'<tr><td>'+(i+1)+'. '+esc(n)+'</td><td>'+restBadge(n,day,1)+'</td><td>'+restBadge(n,day,2)+'</td></tr>').join('');$('restInfoDialog').showModal();}
function createCurrent(){let date=$('date').value,group=$('group').value,chief=$('chief').value;if(!date||!dayOf(date))throw Error('Pilih tarikh hari persekolahan Isnin hingga Jumaat.');if(!chief||!members().includes(chief))throw Error('Pilih ketua kumpulan.');if(mode==='manual'){let read=id=>[...document.querySelectorAll('[data-fixed="'+id+'"]')].map(x=>x.value).filter(n=>members().includes(n));return {mode:'manual',cabin:read('kabin'),late:read('akhir'),report:read('laporan'),id:crypto.randomUUID?.()||String(Date.now()),date,group,chief,version:db.version,baseQuotas:clone(db.quotas),quotas:groupQuotas(group),times:clone(db.times),dutyHours:dutyHours(date),assign:Object.fromEntries(roles.map(r=>[r.id,[]])),saved:null};}let cabin=[...document.querySelectorAll('[data-fixed="kabin"]')].map(x=>x.value).filter(Boolean),late=[...document.querySelectorAll('[data-fixed="akhir"]')].map(x=>x.value).filter(Boolean),report=[...document.querySelectorAll('[data-fixed="laporan"]')].map(x=>x.value).filter(Boolean);if(report.length!==db.quotas.laporan||new Set(report).size!==report.length||report.some(n=>!members().includes(n)))throw Error('Pilih '+db.quotas.laporan+' nama petugas laporan bertugas.');if(late.length!==db.quotas.akhir)throw Error('Pilih '+db.quotas.akhir+' nama petugas tunggu akhir terlebih dahulu.');if(new Set(late).size!==late.length||new Set(cabin).size!==cabin.length)throw Error('Nama petugas berulang dalam pilihan tugas yang sama.');if(late.some(n=>!members().includes(n)))throw Error('Petugas tunggu akhir mesti ahli kumpulan.');if(cabin.length!==db.quotas.kabin)throw Error('Ketua perlu memilih '+db.quotas.kabin+' petugas kelas kabin terlebih dahulu.');if(cabin.some(n=>!members().includes(n)))throw Error('Petugas kabin mesti ahli kumpulan.');return {mode:'auto',cabin,late,report,memberOrder:members().slice(),id:crypto.randomUUID?.()||String(Date.now()),date,group,chief,version:db.version,baseQuotas:clone(db.quotas),quotas:groupQuotas(group),times:clone(db.times),dutyHours:dutyHours(date),assign:Object.fromEntries(roles.map(r=>[r.id,[]])),saved:null}}
function eligible(n,r,c){if(c.mode==='manual')return restAllowed(c,r,n);if(r.phase==='Waktu hadir'&&sex(n)==='L'&&!['dewan','gelanggang','turun'].includes(r.id)&&!(r.id==='moral'&&dayOf(c.date)==='JUMAAT'))return false;if(r.id==='moral'&&dayOf(c.date)==='JUMAAT'&&sex(n)!=='L')return false;if(r.id==='turun'&&isUnwell(n))return false;if(r.phase==='Waktu hadir'&&c.cabin?.includes(n))return false;if(r.phase==='Waktu balik'&&c.late?.includes(n))return false;if(r.id==='turun'&&sex(n)!==(dayOf(c.date)==='JUMAAT'?'P':'L'))return false;if(previousRole(n,r.id,c.date,c.group))return false;if(r.phase.startsWith('Rehat'))return availability(n,dayOf(c.date),r.phase.endsWith('1')?1:2)==='free';return true}
function arrivalPolicyErrors(c){if(c.mode==='manual')return [];let errors=[],friday=dayOf(c.date)==='JUMAAT';for(let r of roles.filter(r=>r.phase==='Waktu hadir')){for(let n of c.assign[r.id]||[]){if(sex(n)==='L'&&!['dewan','gelanggang','turun'].includes(r.id)&&!(r.id==='moral'&&friday))errors.push('Guru lelaki waktu hadir hanya di gelanggang/dewan terbuka, kecuali lalu lintas Isnin–Khamis dan Moral Jumaat.');if(r.id==='moral'&&friday&&sex(n)!=='L')errors.push('Moral Jumaat mesti guru lelaki.');}}let count=id=>(c.assign[id]||[]).filter(n=>sex(n)==='L').length;if(Math.abs(count('dewan')-count('gelanggang'))>1)errors.push('Bilangan guru lelaki di gelanggang dan dewan terbuka mesti seimbang (beza maksimum seorang).');return [...new Set(errors)];}
function solveArrival(c,ns){
 const ids=['turun','dewan','padewan','gelanggang','pagelanggang','moral'];let best=null,bestScore=-Infinity;
 for(let dewan=0;dewan<=c.quotas.dewan;dewan++)for(let court=0;court<=c.quotas.gelanggang;court++){
 if(Math.abs(dewan-court)>1)continue;
 const slots=ids.flatMap(id=>Array.from({length:c.quotas[id]},(_,i)=>({id,male:id==='dewan'?i<dewan:id==='gelanggang'?i<court:id==='turun'?dayOf(c.date)!=='JUMAAT':id==='moral'&&dayOf(c.date)==='JUMAAT'})));
 const teachers=ns.map(n=>({n,priority:(c.report||[]).includes(n)?0:1,random:Math.random(),options:slots.map((slot,i)=>({...slot,i,random:Math.random()})).filter(slot=>(sex(n)==='L')===slot.male&&eligible(n,roles.find(r=>r.id===slot.id),c)).sort((a,b)=>a.random-b.random)})).sort((a,b)=>a.priority-b.priority||a.options.length-b.options.length||a.random-b.random);
 const owners=Array(slots.length).fill(null),choices=Object.fromEntries(teachers.map(t=>[t.n,t.options]));
 function augment(n,seen){for(let slot of choices[n]){if(seen.has(slot.i))continue;seen.add(slot.i);if(owners[slot.i]===null||augment(owners[slot.i],seen)){owners[slot.i]=n;return true;}}return false;}
 for(let t of teachers)augment(t.n,new Set());
 let plan=Object.fromEntries(ids.map(id=>[id,[]]));slots.forEach((slot,i)=>{if(owners[i])plan[slot.id].push(owners[i]);});
 if(plan.dewan.filter(n=>sex(n)==='L').length!==dewan||plan.gelanggang.filter(n=>sex(n)==='L').length!==court)continue;
 const filled=owners.filter(Boolean),shortage=ids.filter(id=>!FLEX_LOCATIONS.includes(id)&&plan[id].length!==c.quotas[id]).length,reportMissing=(c.report||[]).filter(n=>ns.includes(n)&&!filled.includes(n)).length;
 let score=filled.length*1000-shortage*100000-reportMissing*10000+(dewan+court)*10+Math.random();if(score>bestScore){bestScore=score;best=plan;}
 }
 if(best)for(let id of ids)c.assign[id]=best[id];
}
function solvePhase(ids,c,base=null){
 const slots=ids.flatMap(id=>Array.from({length:c.quotas[id]},()=>id));
 const teachers=(base||members()).map(n=>({n,options:slots.map((id,i)=>({id,i,random:Math.random()})).filter(x=>eligible(n,roles.find(r=>r.id===x.id),c)).sort((a,b)=>(a.id==='r1dewan'?-1:Number(FLEX_LOCATIONS.includes(a.id)))-(b.id==='r1dewan'?-1:Number(FLEX_LOCATIONS.includes(b.id)))||a.random-b.random),priority:(c.report||[]).includes(n)?0:1,load:Object.values(c.assign).filter(v=>v.includes(n)).length+Math.random()})).sort((a,b)=>a.priority-b.priority||a.options.length-b.options.length||a.load-b.load);
 const owners=Array(slots.length).fill(null),choices=Object.fromEntries(teachers.map(x=>[x.n,x.options]));
 function augment(n,seen){for(let x of choices[n]){if(seen.has(x.i))continue;seen.add(x.i);if(owners[x.i]===null||augment(owners[x.i],seen)){owners[x.i]=n;return true;}}return false;}
 for(let t of teachers)augment(t.n,new Set());
 slots.forEach((id,i)=>{if(owners[i])c.assign[id].push(owners[i]);});
}
function solveAllRest(c){
 const restRoles=roles.filter(r=>r.phase.startsWith('Rehat'));
 const slots=restRoles.flatMap(r=>Array.from({length:c.quotas[r.id]},()=>r.id));
 const candidates=members().map(n=>({n,options:slots.map((id,i)=>({id,i,random:Math.random()})).filter(x=>eligible(n,roles.find(r=>r.id===x.id),c)).sort((a,b)=>(a.id==='r1dewan'?-1:Number(FLEX_LOCATIONS.includes(a.id)))-(b.id==='r1dewan'?-1:Number(FLEX_LOCATIONS.includes(b.id)))||a.random-b.random)})).sort((a,b)=>Number(!(c.report||[]).includes(a.n))-Number(!(c.report||[]).includes(b.n))||a.options.length-b.options.length||scheduleDensity(b.n,c.date)-scheduleDensity(a.n,c.date)||Math.random()-.5);
 const choices=Object.fromEntries(candidates.map(x=>[x.n,x.options])),owners=Array(slots.length).fill(null);
 function augment(n,seen){for(let x of choices[n]){if(seen.has(x.i))continue;seen.add(x.i);if(owners[x.i]===null||augment(owners[x.i],seen)){owners[x.i]=n;return true;}}return false;}
 // One matching over BOTH rest sessions gives every teacher at most one duty.
 for(let teacher of candidates)augment(teacher.n,new Set());
 slots.forEach((id,i)=>{if(owners[i])c.assign[id].push(owners[i]);});
}
let generationCache=null;
function generationValue(key,calculate){if(!generationCache)return calculate();if(!generationCache.has(key))generationCache.set(key,calculate());return generationCache.get(key);}
function generate(){generationCache=new Map();try{return generateUncached();}finally{generationCache=null;}}
function generateUncached(){let base=createCurrent();base.longLeaveNames=leaveNames(base.group);base.assign.kabin=[...base.cabin];base.assign.akhir=[...base.late];base.assign.laporan=[...base.report];if(mode==='manual'){current=base;renderResult();say('Pilih nama di setiap lokasi. Memilih nama di lokasi lain dalam bahagian yang sama akan memindahkan tugas.');return}
 let best=null,bestScore=Infinity;
 for(let attempt=0;attempt<60;attempt++){
 let c=clone(base);
 solveArrival(c,members().filter(n=>!c.cabin.includes(n)));
 solveAllRest(c);adaptRestQuotas(c);
 solvePhase(['balikpa','tanggakantin','pintua','tanggasurau','pintub','bas'],c,members().filter(n=>!c.late.includes(n)));
 let errors=validate(c).length,loads=members().map(n=>Object.values(c.assign).filter(v=>v.includes(n)).length),score=errors*1000000+roles.reduce((sum,r)=>sum+Math.max(0,groupQuotas(c.group)[r.id]-c.assign[r.id].length),0)*1000+loads.reduce((x,l)=>x+l*l,0);
 if(score<bestScore){best=c;bestScore=score;}
 }
 current=best;renderResult();$('result').scrollIntoView?.({behavior:'smooth',block:'start'});let errors=validate(best);say(errors.length?'Sistem telah menyusun jadual. Ada '+errors.length+' kekurangan / konflik yang perlu diselesaikan; lihat butiran di bawah.':(coverageWarnings(best).length?'Jadual dijana dan boleh dihantar. Kekurangan petugas dipaparkan sebagai makluman.':'Jadual lengkap dijana secara automatik, termasuk waktu rehat mengikut jadual guru.'),!!errors.length);
}
function validate(c){if(c.mode==='manual')return manualErrors(c);let err=[],a=c.assign,ns=activeMembers(c.group);if(c.version!==db.version)err.push('Jadual waktu telah berubah. Jana semula menggunakan versi aktif.');if(c.cabin&&JSON.stringify([...a.kabin].sort())!==JSON.stringify([...c.cabin].sort()))err.push('Petugas kabin mesti mengikut pilihan ketua sebelum penjanaan.');if(c.late&&JSON.stringify([...a.akhir].sort())!==JSON.stringify([...c.late].sort()))err.push('Petugas tunggu akhir mesti mengikut pilihan ketua sebelum penjanaan.');if(c.report&&JSON.stringify([...a.laporan].sort())!==JSON.stringify([...c.report].sort()))err.push('Petugas laporan mesti mengikut pilihan dropdown.');if(!ns.includes(c.chief))err.push('Ketua bukan ahli kumpulan aktif.');
 roles.forEach(r=>{let list=a[r.id]||[],q=groupQuotas(c.group)[r.id];if(r.id==='r1dewan'&&list.length<db.quotas.r1dewan)err.push('Dewan terbuka Rehat Tahun 1: minimum '+db.quotas.r1dewan+' guru mengikut tetapan ADMIN.');if(!FLEX_LOCATIONS.includes(r.id)&&list.length!==q)err.push(r.label+' ('+r.phase+'): perlu '+q+' guru; kini '+list.length+'. Lokasi ini tiada kelonggaran bilangan.');if(list.length>roleCapacity(c,r.id))err.push(`${r.label} (${r.phase}): maksimum ${roleCapacity(c,r.id)} guru sahaja.`);if(new Set(list).size!==list.length)err.push('Nama berulang di '+r.label);list.forEach(n=>{if(!ns.includes(n))err.push(n+' bukan ahli kumpulan.');if(r.id==='turun'&&isUnwell(n))err.push(n+': tidak sihat; tidak boleh menjaga lalu lintas dalam janaan automatik.');if(r.id==='turun'&&sex(n)!==(dayOf(c.date)==='JUMAAT'?'P':'L'))err.push(n+': kawalan kenderaan '+(dayOf(c.date)==='JUMAAT'?'Jumaat mesti guru perempuan.':'Isnin hingga Khamis mesti guru lelaki.'));if(previousRole(n,r.id,c.date,c.group))err.push(n+': tugas '+r.label+' sama dengan minggu bertugas terdahulu.');if(r.phase.startsWith('Rehat')&&availability(n,dayOf(c.date),r.phase.endsWith('1')?1:2)!=='free')err.push(n+': kekosongan '+r.phase+' tiada jadual yang sepadan / sedang mengajar.');});});
 const phases=[['kabin','turun','dewan','padewan','gelanggang','pagelanggang','moral'],['r1kantin','r1dewan'],['r2dewan','r2gelanggang','r2kantin'],['balikpa','tanggakantin','pintua','tanggasurau','pintub','bas','akhir']];
 phases.forEach(ids=>{let names={};ids.forEach(id=>(a[id]||[]).forEach(n=>{if(names[n])err.push(n+': pertindihan '+roles.find(r=>r.id===names[n]).label+' dan '+roles.find(r=>r.id===id).label+'.');names[n]=id}));});
 for(let n of ns){let statuses=[1,2].map(rest=>availability(n,dayOf(c.date),rest));if(statuses.every(v=>v==='busy'))continue;let free=statuses.includes('free'),count=roles.filter(r=>r.phase.startsWith('Rehat')).reduce((total,r)=>total+(a[r.id]||[]).filter(x=>x===n).length,0);if(count>1)err.push(n+': hanya satu tugas rehat dibenarkan.');}
 return [...new Set(err.concat(arrivalPolicyErrors(c)))];}
function numberedTeacher(c,n,phase){if(!['Waktu hadir','Rehat 1','Rehat 2','Waktu balik'].includes(phase))return n;let matching=roles.filter(r=>phase.startsWith('Rehat')?r.phase.startsWith('Rehat'):r.phase===phase),order=matching.flatMap(r=>c.assign[r.id]||[]),index=order.indexOf(n);return index>=0?(index+1)+'. '+n:n;}
function getTime(c,phase){
 const idx=['Waktu hadir','Waktu balik','Waktu awal','Tunggu akhir'].indexOf(phase);
 if(idx>=0&&validHours(c.dutyHours))return (idx%2?'Balik ':'Datang ')+clock(c.dutyHours[idx]);
 let ts=restPlan_(c.times,dayOf(c.date))[phase];return ts?ts.join(' – '):'Selepas tugasan'}
function renderRestExempt(c){const ns=activeMembers(c.group),busy=ns.filter(n=>[1,2].every(r=>availability(n,dayOf(c.date),r)==='busy')),unknown=ns.filter(n=>[1,2].some(r=>availability(n,dayOf(c.date),r)==='?'));$('restExempt').innerHTML=(busy.length?'<strong>Dikecualikan daripada tugas rehat (mengajar kedua-dua waktu):</strong><br>'+busy.map(esc).join('<br>'):'Tiada guru yang mengajar pada kedua-dua waktu rehat.')+(unknown.length?'<br><strong>Jadual belum dikenal pasti — semak padanan nama:</strong><br>'+unknown.map(esc).join('<br>'):'');}
function renderResult(){if($('confirmationMessage'))$('confirmationMessage').hidden=true;adaptRestQuotas(current);renderRestExempt(current);let opened=[...document.querySelectorAll('#scheduleBody details[open]')].map(x=>x.dataset.details);let c=current;const summaryBox=$('resultHours');if(summaryBox){summaryBox.innerHTML=hoursSummary(c.dutyHours);summaryBox.hidden=!validHours(c.dutyHours)}let leave=c.longLeaveNames||leaveNames(c.group);$('longLeaveNote').hidden=!leave.length;$('longLeaveNote').textContent='CUTI PANJANG: '+leave.join('; ');$('result').hidden=false;let old=lastSchedule(c.date,c.group);$('resultMeta').textContent=`${dayOf(c.date)}, ${c.date} • Kumpulan ${c.group} • Ketua: ${c.chief}`;$('rotationInfo').textContent=c.editedByLeader?'Disunting oleh ketua. Bilangan petugas dan jantina tidak menyekat penghantaran. Hanya guru yang lapang boleh bertugas semasa rehat.':c.mode==='manual'?'Mod manual. Pilih guru yang lapang untuk tugas rehat. Satu tugas rehat sahaja bagi setiap guru.':old?'Giliran dibandingkan dengan jadual '+old.date+' (hari yang sama pada minggu bertugas terdahulu).':'Tiada sejarah hari ini untuk perbandingan. Sahkan jadual supaya giliran akan datang dapat dikawal.';
 $('scheduleBody').innerHTML=roles.map(r=>`<tr><td><span class="phase">${r.phase}</span><br><small>${getTime(c,r.phase)}</small></td><td><b>${r.label}</b><br><small>Diisi ${c.assign[r.id].length} guru · ${c.editedByLeader?'suntingan ketua':c.mode==='manual'?'mod manual':(r.id==='r1dewan'?'minimum '+db.quotas.r1dewan+' · ':'')+'maksimum '+roleCapacity(c,r.id)}</small></td><td><div class="assigned">${c.assign[r.id].length?c.assign[r.id].map(n=>`<div>${esc(numberedTeacher(c,n,r.phase))}</div>`).join(''):'<span class="muted">Belum diisi / tidak diaktifkan</span>'}</div><details data-details="${r.id}" ${opened.includes(r.id)?'open':''}><summary>Pilih / ubah guru</summary>${r.phase.startsWith('Rehat')?'<small>'+activeMembers(c.group).filter(n=>restAllowed(c,r,n)).length+' daripada '+candidatesForRole(c,r).length+' guru lapang sepanjang '+r.phase+'</small>':''}<div class="checks">${candidatesForRole(c,r).map(n=>pickRow(c,r,n)).join('')}</div></details></td><td class="desc">${r.desc}</td></tr>`).join('');renderValidation();
}
function coverageWarnings(c){if(c.editedByLeader)return editedWarnings(c);if(c.mode==='manual')return [];let target=groupQuotas(c.group);return roles.filter(r=>FLEX_LOCATIONS.includes(r.id)&&r.id!=='r1dewan'&&c.assign[r.id].length<target[r.id]).map(r=>r.label+' ('+r.phase+'): '+c.assign[r.id].length+'/'+target[r.id]+' guru — diterima dengan kekurangan petugas.');}
function renderValidation(){adaptRestQuotas(current);let err=validate(current),warnings=coverageWarnings(current);$('issues').className='notice '+(err.length?'bad':warnings.length?'info':'good');$('issues').innerHTML=(err.length?'<strong>Konflik perlu diselesaikan</strong><ul>'+err.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>':'✓ Jadual boleh disahkan dan dihantar.')+(warnings.length?'<br><strong>Makluman untuk semakan ketua · Penghantaran dibenarkan</strong><ul>'+warnings.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>':'');for(let id of ['confirm','pdf','send'])$(id).disabled=!!err.length||confirming;}
let confirming=false;
function confirmationMessage(msg,kind){
 const el=$('confirmationMessage')||$('notice');
 el.className='notice no-print '+kind;el.textContent=msg;el.hidden=false;
 cloudStatus(msg,kind==='bad');say(msg,kind==='bad');
}
function matchesDuty(h,s){
 return h&&h.date===s.date&&String(h.group)===String(s.group)&&h.chief===s.chief&&
  roles.every(r=>JSON.stringify(h.assign?.[r.id])===JSON.stringify(s.assign?.[r.id]));
}
async function confirmSchedule(){
 if(confirming)return;
 const token=authToken,btn=$('confirm'),label=btn.textContent;
 let accepted=false;
 try{
  if(!current)throw Error('Jana jadual dahulu.');
  const errors=validate(current);if(errors.length)throw Error(errors[0]);
  const source=current,data=clone(source);
  confirming=true;btn.disabled=true;$('send').disabled=true;
  btn.textContent='Menyimpan…';
  confirmationMessage('Menyimpan giliran '+data.date+' · Kumpulan '+data.group+'…','info');
  await saveChain;
  if(saveFailed||token!==authToken||source!==current||!matchesDuty(current,data))throw Error('Sesi atau jadual berubah. Semak semula sebelum menyimpan.');
  const r=await rpc('confirmSchedule',token,data,serverRevision);
  accepted=true;
  if(token!==authToken)return;
  btn.textContent='Menyemak rekod…';
  const x=checkedStateResponse(await rpc('loadState',token));
  if(token!==authToken)return;
  const found=x.state.history.find(h=>matchesDuty(h,data)&&h.saved&&h.saved===r.schedule?.saved);
  readReceipts(x);db.history=x.state.history;db.submissions=x.state.submissions;renderHistory();
  if(authRole==='admin')renderSubmissions();
  if(found){$('homeMonth').value=data.date.slice(0,7);$('homeStatus').value='';}
  window.BarsaReports?.renderHome();
  if(!found)throw Error('Rekod sepadan tidak ditemui dalam tab JADUAL. Semak Sejarah jadual disahkan sebelum mencuba lagi.');
  const same=current===source&&matchesDuty(current,data);
  if(same)current=clone(found);
  confirmationMessage('✓ Disahkan dalam Google Sheets · '+found.date+' · Kumpulan '+found.group+' · '+found.chief+'. '+(same?'Lihat Sejarah jadual disahkan. Untuk menghantar PDF, tekan Hantar kepada ADMIN.':'Suntingan selepas butang ditekan belum disimpan.'),'good');
 }catch(e){
  if(token===authToken)confirmationMessage((accepted?'Simpanan belum dapat disahkan. ':'')+(e.message||String(e)),'bad');
 }finally{
  confirming=false;btn.textContent=label;
  if(current)renderValidation();
 }
}

function download(blob,name){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function pdfBlob(){if(!current||validate(current).length)throw Error('Selesaikan semua isu sebelum muat turun PDF.');if(!window.jspdf)throw Error('Modul PDF tidak dapat dimuatkan. Gunakan butang Cetak / Simpan PDF.');let c=current,doc=new jspdf.jsPDF({unit:'mm',format:'a4',compress:true}),y=16,page=1;const width=[29,39,66,48],left=14;
 function header(){if(SCHOOL_LOGO)doc.addImage(SCHOOL_LOGO,'PNG',14,y-4,20,18);doc.setTextColor(16,53,65);doc.setFont('helvetica','bold');doc.setFontSize(13);doc.text('SK BANDAR SERI ALAM',39,y);y+=7;doc.setFontSize(11);doc.setFontSize(10);doc.text('JADUAL BERTUGAS HARIAN SESI PETANG',39,y);y+=10;doc.setFont('helvetica','normal');doc.setFontSize(9);let head=[`${dayOf(c.date)} | ${c.date} | KUMPULAN ${c.group}`,`Ketua: ${c.chief}`,`Jadual waktu: ${c.version}`];if(c.editedByLeader)head.push('Disunting oleh ketua bertugas');if(validHours(c.dutyHours))hourLabels.forEach((label,i)=>head.push(label+'   |   Datang '+clock(c.dutyHours[i*2])+'   |   Balik '+clock(c.dutyHours[i*2+1])));
 head.forEach(t=>{const rows=doc.splitTextToSize(t,182);doc.text(rows,14,y);y+=5*rows.length});let leave=c.longLeaveNames||leaveNames(c.group);if(leave.length){let lines=doc.splitTextToSize('CUTI PANJANG: '+leave.join('; '),182);doc.text(lines,14,y);y+=lines.length*5;}y+=2;doc.setFillColor(16,74,84);doc.rect(14,y,182,9,'F');doc.setTextColor(255);let x=14;['MASA','LOKASI','GURU BERTUGAS','DESKRIPSI'].forEach((t,i)=>{doc.text(t,x+2,y+6);x+=width[i]});y+=9;doc.setTextColor(25)}
 function footer(){doc.setFontSize(8);doc.setTextColor(100);doc.text('Dijana melalui Jadual Bertugas BARSA | Halaman '+page,14,288)}
 header();roles.forEach(r=>{let names=c.assign[r.id].length?c.assign[r.id].map(n=>numberedTeacher(c,n,r.phase)).join('\n'):'-',cols=[r.phase+'\n'+getTime(c,r.phase).replace(' – ',' - '),r.label+'\nPetugas '+c.assign[r.id].length+(c.editedByLeader?' (Suntingan)':c.mode==='manual'?' (Manual)':'/'+roleCapacity(c,r.id)),names,r.desc];doc.setFontSize(8);let lines=cols.map((t,i)=>doc.splitTextToSize(t,width[i]-4));let h=Math.max(...lines.map(x=>x.length))*3.8+6;if(y+h>278){footer();doc.addPage();page++;y=16;header();doc.setFontSize(8)}let x=left;lines.forEach((ls,i)=>{doc.setDrawColor(210);doc.rect(x,y,width[i],h);doc.text(ls,x+2,y+5);x+=width[i]});y+=h;});footer();return doc.output('blob')}
async function send(){await logoReady;if(!current)throw Error('Jana jadual dahulu.');let errors=validate(current);if(errors.length)throw Error(errors[0]);await saveChain;if(saveFailed)throw Error('Tetapan belum disimpan. Muat semula halaman.');$('send').disabled=true;try{cloudStatus('Menghantar jadual dan PDF kepada ADMIN…');let blob=pdfBlob();let base64=await new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>resolve(String(r.result).split(',')[1]);r.onerror=()=>reject(Error('PDF gagal dibaca.'));r.readAsDataURL(blob)});let r=await rpc('submitSchedule',authToken,clone(current),serverRevision,base64);db.history=r.history;current.saved=new Date().toISOString();renderHistory();let x=checkedStateResponse(await rpc('loadState',authToken));readReceipts(x);db.submissions=x.state.submissions;renderHistory();renderSubmissions();window.BarsaReports?.renderHome();confirmationMessage('✓ '+r.message,'good');}finally{renderValidation();}}
function gridEdges(paths,height){
 const stack=[],out=[];let m=[1,0,0,1,0,0];
 for(const [op,args] of paths){
  if(op==='save')stack.push(m);
  else if(op==='restore')m=stack.pop()||m;
  else if(op==='transform'){
   const [a,b,c,d,e,f]=m,[u,v,w,z,x,y]=args;
   m=[a*u+c*v,b*u+d*v,a*w+c*z,b*w+d*z,a*x+c*y+e,b*x+d*y+f];
  }else if(op==='constructPath'&&args[2]){
   const [l,r,t,b]=args[2], [a,k,h,d,x,y]=m;
   if(l===r&&Math.abs(d*(b-t))>24&&!h&&!k){
    let top=height-y-d*t,bot=height-y-d*b;
    out.push([x+a*l,Math.min(top,bot),Math.max(top,bot)]);
   }
  }
 }
 return out;
}
function parseTwelve(p){
 const scale=841.92/p.width;
 const items=p.items.map(i=>({...i,x:i.x*scale,y:i.y*scale,w:i.w*scale}));
 const days=DAYS.map(d=>items.find(i=>i.x<97&&i.text.toUpperCase()===d));
 if(days.some(d=>!d))return null;
 const re=/^(\d{1,2}):(\d\d)\s*[-–]\s*(\d{1,2}):(\d\d)$/;
 const times=items.filter(i=>i.y<days[0].y-20&&i.y>days[0].y-45&&re.test(i.text)).sort((a,b)=>a.x-b.x);
 if(times.length!==12)return null;
 const name=clean(lineText(items.filter(i=>i.x>440&&i.y>times[0].y-62&&i.y<times[0].y-22)));
 if(!name||!/[A-Z]/i.test(name))throw Error('Nama guru tidak dikenal pasti.');
 const minute=(h,m)=>(+h<11?+h+12:+h)*60+(+m);
 function interval(str){
  const [,h,m,k,n]=str.match(re),a=minute(h,m),b=minute(k,n);
  if(b<=a||b>1440)throw Error('Julat masa tidak sah.');
  return [a,b];
 }
 const headers=times.map(t=>interval(t.text)),busy={};
 const edges=p.edges.map(row=>row.map(x=>x*scale));
 const left=98,step=726.6/12;
 days.forEach((day,di)=>{
  const row=edges.filter(([x,t,b])=>x>left+5&&x<828&&t<day.y&&b>day.y&&b-t<65);
  const end=row.find(([x])=>Math.abs(x-824.6)<2);
  if(!end||row.length<4)throw Error('Garisan jadual tidak dapat dikenal pasti.');
  const borders=[...new Set(row.map(([x])=>Math.round((x-left)/step)))].sort((a,b)=>a-b);
  let start=0;const slots=[];
  for(const stop of borders){
   const cell=items.filter(i=>i.y>end[1]+1&&i.y<end[2]&&i.x>=left+step*start-0.7&&i.x<left+step*stop-0.7);
   if(cell.length&&!cell.some(i=>/SOLAT/i.test(i.text))){
    const labels=cell.filter(i=>re.test(i.text));
    if(labels.length)slots.push(...labels.map(i=>interval(i.text)));
    else {
     if(di===4)throw Error('Waktu Jumaat tiada dalam petak.');
     slots.push([headers[start][0],headers[stop-1][1]]);
    }
   }
   start=stop;
  }
  busy[DAYS[di]]=slots;
 });
 return {name,busy};
}

async function pdfPages(file,readGrid=false){if(!window.pdfjsLib)throw Error('Modul bacaan PDF tidak tersedia. Muat semula fail HTML.');let doc=await pdfjsLib.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;let pages=[];for(let i=1;i<=doc.numPages;i++){let p=await doc.getPage(i),v=p.getViewport({scale:1}),t=await p.getTextContent();let edges=[];
 if(readGrid&&t.items.filter(i=>/^\d{1,2}:\d\d\s*[-–]/.test(i.str.trim())).length>=12){
  const op=await p.getOperatorList(),names=Object.fromEntries(Object.entries(pdfjsLib.OPS).map(([k,v])=>[v,k]));
  edges=gridEdges(op.fnArray.map((key,j)=>[names[key],op.argsArray[j]]),v.height);
 }
 pages.push({width:v.width,height:v.height,edges,items:t.items.filter(x=>x.str.trim()).map(x=>({text:x.str.trim(),x:x.transform[4],y:v.height-x.transform[5],w:x.width,h:x.height}))});$('importStatus').textContent=`Membaca halaman ${i}/${doc.numPages}…`;if($('ttUpload').disabled)$('timetableUploadStatus').textContent=`Membaca jadual: halaman ${i}/${doc.numPages}…`}return pages}
function lineText(items){return items.sort((a,b)=>a.x-b.x).map(x=>x.text).join(' ').replace(/\s+/g,' ').trim()}
function lines(items){let rows=[];items.slice().sort((a,b)=>a.y-b.y||a.x-b.x).forEach(it=>{let r=rows.find(r=>Math.abs(r.y-it.y)<3);if(!r){r={y:it.y,items:[]};rows.push(r)}r.items.push(it)});return rows.sort((a,b)=>a.y-b.y).map(r=>({...r,text:lineText(r.items)}))}
let groupExpected={};
function readRoster(pages){
 const groups={},rows=pages.map(p=>lines(p.items));
 const heading=/^KUMPULAN\s*(\d+)$/i;
 if(!rows.some(page=>page.some(row=>heading.test(row.text)))||rows.some(page=>page.some(row=>/KUMPULAN.*KUMPULAN/i.test(row.text)&&/^KUMPULAN/i.test(row.text))))return null;
 let key,last;
 for(const page of rows){
  last=null;
  for(const row of page){
   const s=row.text,h=s.match(heading),count=s.match(/^Jumlah ahli\s*:?\s*(\d+)/i);
   if(h){key=h[1];groups[key]??=[];last=null;continue}
   if(!key)continue;
   if(count){groupExpected[key]=Number(count[1]);continue}
   if(/^(?:Bil\b|Buku\b|Page\b|Halaman\b|Nama Guru\b|Senarai\b|Guru Bertugas\b)/i.test(s)){last=null;continue}
   const m=s.match(/^(\d+)\s*[.)-]?\s*([A-Za-z].*)$/);
   if(m){
    const n=clean(m[2]);groups[key].push(n);last={y:row.y,x:row.items[1]?.x??row.items[0].x};
   }else if(last&&row.y-last.y<23&&row.items[0].x>=last.x-3&&/^[A-Z][A-Z @'’./-]+$/i.test(s)){
    groups[key][groups[key].length-1]+=' '+clean(s);last.y=row.y;
   }else last=null;
  }
 }
 return groups;
}
function reviewRoster(){
 const summary=$('groupSummary'),found=new Set(),duplicates=[],missing=[],variants=[],counts=[],notes=[],matched=new Map();
 let key,total=0;
 for(const line of $('groupsPreview').value.split('\n')){
  const h=line.trim().match(/^KUMPULAN\s+(\d+)$/i);
  if(h){key=h[1];counts.push({key,num:0});continue}
  const name=clean(line);
  if(!key||!name)continue;
  counts[counts.length-1].num++;total++;
  if(found.has(norm(name)))duplicates.push(name);
  found.add(norm(name));
  const entry=matchTT(name);
  if(!entry){missing.push(name);continue}
  if(matched.has(entry)&&matched.get(entry)!==name)duplicates.push(matched.get(entry)+' / '+name);
  matched.set(entry,name);
  const actual=Object.keys(db.timetables).find(n=>db.timetables[n]===entry);
  if(actual&&actual!==name)variants.push(name+' → '+actual);
 }
 for(const c of counts)if(groupExpected[c.key]!=null&&groupExpected[c.key]!==c.num)notes.push('Semak Kumpulan '+c.key+'. PDF menyatakan '+groupExpected[c.key]+' ahli, senarai mengandungi '+c.num+' nama.');
 if(duplicates.length)notes.push('Nama atau jadual berulang — '+duplicates.join(', '));
 if(missing.length)notes.push(Object.keys(db.timetables).length?'Tiada padanan jadual — '+missing.join(', '):'Aktifkan jadual waktu untuk menyemak padanan.');
 if(variants.length)notes.push('Semak perbezaan ejaan\n'+variants.join('\n'));
 if(summary){
  summary.textContent=[total+' nama · '+matched.size+' jadual dipadankan',counts.map(c=>'Kumpulan '+c.key+' ('+c.num+')').join(' · '),...notes].join('\n');
  summary.className='notice '+(notes.length?'info':'good');
 }
 $('saveGroupsImport').disabled=duplicates.length>0||!total;
 return !duplicates.length;
}
async function uploadGroups(file){groupExpected={};let gs={};if(file.name.toLowerCase().endsWith('.json')){let j=JSON.parse(await file.text());gs=j.groups||j}else if(file.name.toLowerCase().endsWith('.pdf')){let pages=await pdfPages(file),roster=readRoster(pages);if(roster)gs=roster;else for(let p of pages){let all=lines(p.items),headers=[];for(let row of all){let s=row.text;if(/KUMPULAN\s+\d/.test(s)){// headings can share a row: split by each KUMPULAN token
 let sorted=row.items.sort((a,b)=>a.x-b.x);for(let i=0;i<sorted.length;i++){let it=sorted[i],m=it.text.match(/KUMPULAN\s*(\d+)/);if(m)headers.push({g:m[1],x:it.x,y:row.y});else if(it.text==='KUMPULAN'){let num=sorted[i+1]?.text.match(/^\d+/);if(num)headers.push({g:num[0],x:it.x,y:row.y})}}
 }}
 for(let head of headers){gs[head.g]??=[];let peers=headers.filter(h=>Math.abs(h.y-head.y)<8).sort((a,b)=>a.x-b.x),idx=peers.indexOf(head),left=idx===0?0:(peers[idx-1].x+head.x)/2,right=idx===peers.length-1?p.width:(head.x+peers[idx+1].x)/2; // midpoint of heading centres approximates columns; use fixed school layout boundary when two columns
 if(peers.length===2){left=idx===0?0:p.width*.488;right=idx===0?p.width*.488:p.width}
 let end=Math.min(...headers.filter(h=>h.y>head.y+10).map(h=>h.y),p.height);
 let rows=lines(p.items.filter(i=>i.y>head.y+5&&i.y<end-4&&i.x>=left&&i.x<right));let last=null;
 for(let row of rows){let m=row.text.match(/^\s*(\d[\d\s]*)\s*\.\s*(.+)/);if(m){let n=clean(m[2]);if(n.length>5){gs[head.g].push(n);last=gs[head.g].length-1}}else if(last!==null&&/\b(BIN|BINTI|A\/L|A\/P)\b/.test(row.text)){gs[head.g][last]+=' '+clean(row.text)}}
 }
 }}else{for(let l of (await file.text()).split(/\r?\n/)){let m=l.match(/^\s*(?:KUMPULAN\s*)?(\d+)\s*[,;\t]\s*(.+)$/i);if(m){gs[m[1]]??=[];gs[m[1]].push(clean(m[2]))}}}
 Object.entries(gs).forEach(([k,v])=>{if(!Array.isArray(v))throw Error('JSON kumpulan perlu mengandungi senarai nama.');gs[k]=v.map(clean).filter(Boolean)});if(!Object.keys(gs).length||!Object.values(gs).some(v=>v.length))throw Error('Kumpulan tidak dapat dikenal pasti. Gunakan CSV: kumpulan,nama atau sunting senarai nama secara manual.');
 $('groupsPreview').value=Object.entries(gs).map(([k,ns])=>'KUMPULAN '+k+'\n'+ns.join('\n')).join('\n\n');$('groupsPreviewBox').hidden=false;reviewRoster();$('groupsPreviewBox').scrollIntoView({block:'nearest'});$('importStatus').textContent='Semak ejaan, kumpulan dan bilangan nama, kemudian aktifkan.';
}
async function uploadTT(file){let tt={};if(file.name.toLowerCase().endsWith('.json')){let j=JSON.parse(await file.text());tt=j.timetables||j;for(let [n,t] of Object.entries(tt)){if(!t.busy||!DAYS.every(d=>Array.isArray(t.busy[d])&&t.busy[d].every(v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)&&v[1]>v[0])))throw Error('Format jadual JSON tidak sah: nama -> busy -> hari -> [[minit mula, minit tamat]].')}}else if(file.name.toLowerCase().endsWith('.pdf')){let pages=await pdfPages(file,true);
 for(const [index,p] of pages.entries()){
  let result;
  try{result=parseTwelve(p)}catch(e){throw Error('Halaman '+(index+1)+' — '+e.message+' Jadual lama dikekalkan.')}
  if(result){
   if(tt[result.name])throw Error('Nama berulang pada halaman '+(index+1)+'. Semak PDF asal.');
   tt[result.name]={busy:result.busy,reviewed:false};continue;
  }
  let sx=p.width/841.92,sy=p.height/595.32;let its=p.items.map(i=>({...i,x:i.x/sx,y:i.y/sy,w:i.w/sx}));let names=its.filter(i=>i.x>440&&i.y>44&&i.y<74);let name=clean(lineText(names));if(!name||!/\b(BIN|BINTI|BT)\b|A\s*\/\s*[LP]/.test(name))continue;let days=DAYS.map(d=>its.find(i=>i.text===d&&i.x<100));if(days.some(x=>!x))continue;let times=lines(its.filter(i=>i.y>90&&i.y<112)).map(r=>r.text).join(' ');let ranges=[...times.matchAll(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/g)].map(m=>m.slice(1).map(v=>{let[h,mi]=v.split(':').map(Number);return(h<11?h+12:h)*60+mi}));if(ranges.length!==10)continue;let busy={};DAYS.forEach((d,di)=>{let cy=days[di].y,top=di?((days[di-1].y+cy)/2):110,bottom=di<4?((cy+days[di+1].y)/2):369;let texts=its.filter(i=>i.x>=98&&i.x<824&&i.y>top&&i.y<bottom&&!/SOLAT JUMAAT/.test(i.text));let set=new Set();texts.forEach(it=>{let first=Math.max(0,Math.min(9,Math.floor((it.x-98)/72.5))),last=Math.max(first,Math.min(9,Math.floor((it.x+it.w-99)/72.5)));for(let j=first;j<=last;j++)set.add(j)});busy[d]=[...set].map(j=>d==='JUMAAT'&&j>=2?[[870,900],[900,930],[930,960],[960,980],[980,1010],[1010,1040],[1040,1070],[1070,1100]][j-2]:ranges[j])});tt[name]={busy,reviewed:false};}
 if(Object.keys(tt).length!==pages.length)throw Error('Hanya '+Object.keys(tt).length+' daripada '+pages.length+' halaman dikenal pasti. Gunakan PDF aSc 10 atau 12 lajur, satu guru setiap halaman. Jadual lama dikekalkan.');
 }else throw Error('Gunakan PDF bertulis aSc seperti lampiran, atau JSON jadual. PDF imbasan perlu diisi melalui semakan manual.');if(!Object.keys(tt).length)throw Error('Tiada jadual dapat dibaca. Format PDF berlainan atau PDF imbasan: gunakan semakan kekosongan manual / JSON. Jadual lama dikekalkan.');$('timetableUploadStatus').textContent='Bacaan selesai. Sedang menyimpan fail baharu ke Google…';const oldPending=db.pending;db.pending={name:file.name,data:tt,uploaded:new Date().toLocaleString('ms-MY')};try{await save()}catch(e){db.pending=oldPending;throw e;}renderPending();$('importStatus').textContent='Bacaan selesai. Aktifkan versi baharu selepas menyemak maklumat.';}
async function activateTT(){let p=db.pending;if(!p)throw Error('Muat naik jadual baharu dan tunggu bacaan selesai dahulu.');db.timetables=p.data;db.aliases={};db.version=p.name;db.uploadDate=p.uploaded;db.availability={};db.pending=null;await save();invalidate();await refreshCloud();init();if(!$('groupsPreviewBox').hidden)reviewRoster();say('Jadual baharu aktif. Kekosongan rehat kini dikira automatik daripada jadual baharu. Sejarah giliran dikekalkan.');}
function auditCapacity(){showDayHours();let a=members(),q=groupQuotas($('group').value),sum=ids=>ids.reduce((v,id)=>v+q[id],0),morning=sum(['kabin','turun','dewan','padewan','gelanggang','pagelanggang','moral']),end=sum(['balikpa','tanggakantin','pintua','tanggasurau','pintub','bas','akhir']);let text=`${a.length} ahli • Lelaki dikenal pasti ${a.filter(n=>sex(n)==='L').length} • Slot awal/hadir ${morning} • Slot balik/akhir ${end}. `;if(end>a.length)text+=`Perlu ${end-a.length} guru tambahan pada waktu balik/akhir atau ADMIN perlu meluluskan bilangan baharu. `;let gender=dayOf($('date').value)==='JUMAAT'?'P':'L';if(db.quotas.turun>a.filter(n=>sex(n)===gender&&!isUnwell(n)).length)text+=(gender==='P'?'Guru perempuan':'Guru lelaki')+' yang sihat tidak mencukupi untuk tempat turun kenderaan. ';if(a.length===13)text+=' Kumpulan 13 ahli: gelanggang +1 dan Pintu A +1. Rehat fleksibel mengikut kekosongan, kepadatan jadual dan kapasiti lokasi; maksimum satu rehat setiap guru.';$('capacity').textContent=text;}
$('group').onchange=()=>{refreshMembers();auditCapacity()};$('date').onchange=()=>{invalidate();auditCapacity()};$('cabinChoices').onchange=invalidate;$('lateChoices').onchange=invalidate;$('reportChoices').onchange=invalidate;$('chief').onchange=invalidate;
$('autoMode').onclick=()=>{mode='auto';$('autoMode').className='selected';$('manualMode').className='';$('generate').textContent='✦ Jana automatik';invalidate()};$('manualMode').onclick=()=>{mode='manual';say('Mod manual membenarkan perubahan bilangan guru, jantina dan giliran. Petugas rehat mesti lapang sepanjang slot. Pilihan kabin, tunggu akhir dan laporan boleh dikosongkan.');$('manualMode').className='selected';$('autoMode').className='';$('generate').textContent='Buka jadual manual';invalidate()};
$('generate').onclick=async()=>{
 const btn=$('generate');if(btn.disabled)return;
 const originalText=btn.textContent;btn.disabled=true;btn.textContent='Sedang menjana…';btn.setAttribute('aria-busy','true');
 let status=$('generateStatus');if(!status){status=document.createElement('p');status.id='generateStatus';status.className='notice info';status.setAttribute('role','status');status.setAttribute('aria-live','polite');btn.insertAdjacentElement('afterend',status);}
 status.className='notice info';status.hidden=false;status.textContent='Mengambil jadual terkini daripada Google…';
 try{
 await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));
 let cabin=[...document.querySelectorAll('[data-fixed="kabin"]')].map(x=>x.value),late=[...document.querySelectorAll('[data-fixed="akhir"]')].map(x=>x.value),report=[...document.querySelectorAll('[data-fixed="laporan"]')].map(x=>x.value),g=$('group').value,chief=$('chief').value;await refreshCloud();if(!db.groups[g])throw Error('Kumpulan telah berubah. Muat semula data.');init();$('group').value=g;refreshMembers();$('chief').value=chief;for(let[role,values]of[['kabin',cabin],['akhir',late],['laporan',report]])document.querySelectorAll('[data-fixed="'+role+'"]').forEach((x,i)=>{if(members().includes(values[i]))x.value=values[i]});generate()
 status.textContent='Jadual telah dijana. Lihat hasil di bawah.';
 $('result').scrollIntoView({behavior:'smooth',block:'start'});
 }catch(e){
 const message=e.message||'Penjanaan gagal. Cuba semula.';
 status.className='notice bad';status.textContent=message;say(message,true);
 status.scrollIntoView({behavior:'smooth',block:'center'});
 }finally{btn.disabled=false;btn.textContent=originalText;btn.removeAttribute('aria-busy');}
};$('confirm').onclick=safe(confirmSchedule);$('pdf').onclick=safe(async()=>{await logoReady;download(pdfBlob(),`Jadual_Kumpulan_${current.group}_${current.date}.pdf`)});$('send').onclick=safe(send);$('print').onclick=safe(async()=>{if(!current||validate(current).length)throw Error('Lengkapkan jadual dahulu.');window.print()});
$('scheduleBody').onchange=changeAssignment;
$('adminGroup').onchange=renderGroups;
$('saveGroup').onclick=safe(async()=>{let k=$('adminGroup').value,ns=$('groupText').value.split('\n').map(clean).filter(Boolean);if(!ns.length)throw Error('Masukkan sekurang-kurangnya seorang guru.');if(new Set(ns.map(norm)).size!==ns.length)throw Error('Terdapat nama guru berulang.');if(Object.entries(db.groups).some(([g,v])=>g!==k&&v.some(n=>ns.some(m=>norm(m)===norm(n)))))throw Error('Guru ini sudah ada dalam kumpulan lain. Betulkan kumpulan lama dahulu.');db.groups[k]=ns;await save();init();auditCapacity();say('Nama ahli kumpulan disimpan.');});
async function deleteGroup(){
 if(authRole!=='admin')throw Error('Hanya ADMIN boleh membuang kumpulan.');
 const k=$('adminGroup').value;if(!k||!Object.prototype.hasOwnProperty.call(db.groups,k))throw Error('Pilih kumpulan yang hendak dibuang.');
 if(!confirm('Buang Kumpulan '+k+' ('+db.groups[k].length+' ahli) daripada senarai aktif?\n\nSejarah jadual dan penghantaran terdahulu dikekalkan.'))return;
 const btn=$('deleteGroup');if(btn.disabled)return;btn.disabled=true;const previous=db.groups[k].slice();
 try{delete db.groups[k];await save();invalidate();init();auditCapacity();say('Kumpulan '+k+' telah dibuang daripada senarai aktif. Sejarah jadual dikekalkan.');}
 catch(error){db.groups[k]=previous;init();throw error;}
 finally{btn.disabled=false;}
}
$('deleteGroup').onclick=safe(deleteGroup);
$('newGroup').onclick=safe(async()=>{let k=String(Math.max(0,...Object.keys(db.groups).map(Number),...db.history.map(h=>Number(h.group)).filter(Number.isFinite))+1);db.groups[k]=[];await save();init();$('adminGroup').value=k;renderGroups()});
$('groupsPreview').oninput=reviewRoster;
function rosterMessage(text,kind='info'){
 const status=$('groupImportStatus')||$('importStatus');
 status.className='notice '+kind;status.textContent=text;
}
function rosterKey(groups){
 return JSON.stringify(Object.keys(groups).sort().map(k=>[k,groups[k]]));
}
async function activateRoster(){
 const btn=$('saveGroupsImport'),input=$('groupsUpload'),preview=$('groupsPreview');
 if(btn.disabled||input.disabled)return;
 const token=authToken;
 let committed=false;
 try{
  if(!reviewRoster())throw Error('Semak nama berulang dalam pratonton.');
  const gs={};let key;
  for(const line of preview.value.split('\n')){
   const m=line.trim().match(/^KUMPULAN\s+(\d+)$/i);
   if(m){key=m[1];if(gs[key])throw Error('Kumpulan berulang.');gs[key]=[]}
   else if(line.trim()){if(!key)throw Error('Gunakan tajuk KUMPULAN 1 sebelum nama.');gs[key].push(clean(line.trim()))}
  }
  const names=Object.values(gs).flat().map(norm);
  if(!names.length||Object.values(gs).some(v=>!v.length))throw Error('Setiap kumpulan mesti ada ahli.');
  if(new Set(names).size!==names.length)throw Error('Terdapat guru berulang dalam senarai kumpulan.');
  if(authRole!=='admin'||!token)throw Error('Sila log masuk sebagai ADMIN.');
  btn.disabled=true;input.disabled=true;preview.readOnly=true;
  btn.textContent='Menyemak Google Sheets…';
  rosterMessage('Menyemak senarai terkini…');
  const baseline=rosterKey(db.groups),wanted=rosterKey(gs),selected=$('adminGroup').value;
  const read=async()=>{
   const x=checkedStateResponse(await rpc('loadState',token));
   if(token!==authToken)throw Error('Sesi berubah. Log masuk semula.');
   return x;
  };
  const task=saveChain.then(async()=>{
   let remote=await read();
   if(rosterKey(remote.state.groups)!==wanted){
    if(rosterKey(remote.state.groups)!==baseline)throw Error('Senarai kumpulan telah berubah. Muat semula data dan semak perubahan dahulu.');
    const config={...remote.state,groups:gs};
    delete config.history;delete config.submissions;
    btn.textContent='Menyimpan senarai…';
    await rpc('saveConfig',token,config,remote.revision);
    committed=true;btn.textContent='Mengesahkan simpanan…';
    remote=await read();
    if(rosterKey(remote.state.groups)!==wanted)throw Error('Senarai yang dibaca semula berbeza. Muat semula data untuk semakan.');
   }
   db=remote.state;db.aliases??={};serverRevision=remote.revision;saveFailed=false;
  });
  saveChain=task.catch(()=>{});
  await task;
  invalidate();init();
  const first=gs[selected]?selected:Object.keys(gs)[0];
  $('adminGroup').value=first;renderGroups();auditCapacity();
  $('groupsPreviewBox').hidden=true;
  const msg='✓ Google Sheets disahkan. '+names.length+' guru dalam '+Object.keys(gs).length+' kumpulan. Kumpulan '+first+' mempunyai '+gs[first].length+' ahli.';
  rosterMessage(msg,'good');cloudStatus(msg);say(msg);
 }catch(e){
  const msg=(committed?'Permintaan simpan diterima tetapi belum disahkan. ':'')+(e.message||String(e));
  rosterMessage(msg,'bad');say(msg,true);
 }finally{
  btn.textContent='Aktifkan senarai kumpulan';input.disabled=false;preview.readOnly=false;
  if(!$('groupsPreviewBox').hidden)reviewRoster();
  $('groupImportStatus')?.scrollIntoView({block:'nearest'});
 }
}
$('saveGroupsImport').onclick=activateRoster;

$('saveQuotas').onclick=safe(async()=>{let q={};document.querySelectorAll('[data-quota]').forEach(x=>{let n=Number(x.value);if(!Number.isInteger(n)||n<0||n>50)throw Error('Bilangan mesti nombor bulat 0–50.');q[x.dataset.quota]=n});if(FLEX_LOCATIONS.some(id=>q[id]>5))throw Error('Lima lokasi kelonggaran membenarkan maksimum 5 guru. Tetapan minimum dewan Rehat 1 juga tidak boleh melebihi 5.');db.quotas=q;await save();invalidate();renderCabin();auditCapacity();say('Bilangan setiap lokasi disimpan dan akan digunakan sama bagi semua jadual.');});
$('saveTimes').onclick=safe(async()=>{
 const btn=$('saveTimes'),status=$('hourStatus')||$('notice');
 const show=(msg,bad=false)=>{status.hidden=false;status.textContent=msg;status.className='notice '+(bad?'bad':'good')};
 const times=clone(db.times),hours=clone(standardHours);
 const changed=[];times.wedThu??=clone(times.normal);
 for(const x of document.querySelectorAll('[data-duty]')){
  const [key,i]=x.dataset.duty.split('|');hours[key][i]=x.value;
 }
 for(const [key,v] of Object.entries(hours))if(!validHours(v)){
  show(dutyDays[key]+'. Semak waktu datang dan balik. Guru tunggu awal perlu tiba lebih awal atau serentak dan guru tunggu akhir perlu pulang paling lewat.',true);return;
 }
 for(const x of document.querySelectorAll('[data-time]')){
  const [t,p,i]=x.dataset.time.split('|');
  if(times[t][p][i]!==x.value)changed.push([t,p.slice(-1)]);
  times[t][p][i]=x.value;
 }
 for(const t of ['normal','wedThu','friday'])for(const p of ['Rehat 1','Rehat 2']){
  const [a,b]=times[t][p];if(!a||!b||minute(a)>=minute(b)){show('Semak masa mula dan tamat '+p+'.',true);return}
 }
 const before={times:db.times,dutyHours:db.dutyHours,availability:db.availability};
 const restChanged=changed.length>0;
 db.dutyHours=hours;db.times=times;
 if(restChanged){
  db.availability=clone(db.availability);
  const days={normal:['ISNIN','SELASA'],wedThu:['RABU','KHAMIS'],friday:['JUMAAT']};
  for(const [t,n] of changed)for(const day of days[t])for(const record of Object.values(db.availability)){
   if(record?.[day])delete record[day][n];
  }
 }
 btn.disabled=true;
 try{await save()}catch(e){Object.assign(db,before);show(e.message,true);return}finally{btn.disabled=false}
 invalidate();showDayHours();if(restChanged)renderReview();
 show(restChanged?'Masa disimpan. Semak semula kekosongan bagi waktu rehat yang diubah sahaja.':'Masa disimpan. Pengesahan waktu rehat dikekalkan.');
});

$('reviewGroup').onchange=renderReview;
$('reviewTable').onchange=safe(async e=>{let name=e.target.dataset.match;if(name){db.aliases[norm(name)]=e.target.value;delete db.availability[norm(name)];await save();invalidate();renderReview();say('Padanan nama disimpan. Sahkan kekosongan selepas semakan.');return;}let s=e.target.dataset.av;if(!s)return;let[n,d,r]=s.split('|');setAv(n,d,r,e.target.value);await save();renderReview();invalidate()});
$('confirmInferred').onclick=safe(async()=>{let ns=db.groups[$('reviewGroup').value]||[];ns.forEach(n=>DAYS.forEach(d=>[1,2].forEach(r=>setAv(n,d,r,inference(n,d,r)))));await save();invalidate();renderReview();say('Pembetulan manual dikosongkan. Kekosongan dikira semula secara automatik daripada jadual aktif.');});
$('ttUpload').onchange=safe(async e=>{let input=e.target,f=input.files[0];if(!f)return;input.disabled=true;$('activateTT').disabled=true;const status=$('timetableUploadStatus');status.className='notice info';status.textContent='Sedang membaca '+f.name+'…';try{await uploadTT(f);status.className='notice good';status.textContent='Fail berjaya dibaca dan disimpan. Tekan Aktifkan versi baharu di bawah.';renderPending();$('pending').scrollIntoView({behavior:'smooth',block:'center'});}catch(error){status.className='notice bad';status.textContent=error.message||'Fail gagal dibaca. Jadual aktif dikekalkan.';renderPending();status.scrollIntoView({behavior:'smooth',block:'center'});throw error;}finally{input.disabled=false;input.value='';}});async function readGroupFile(){
 const input=$('groupsUpload'),f=input.files[0];
 if(input.disabled)return;
 if(!f){rosterMessage('Pilih fail PDF, JSON atau CSV dahulu.','bad');return}
 input.disabled=true;$('groupsPreviewBox').hidden=true;
 rosterMessage('Membaca '+f.name+'…');
 try{
  await uploadGroups(f);
  rosterMessage('Fail dibaca. Semak nama dan tekan Aktifkan senarai kumpulan untuk menyimpan.');
 }catch(err){
  rosterMessage('Fail belum diimport. '+err.message+' Cuba fail JSON jika PDF tidak dapat dibaca.','bad');
 }finally{input.disabled=false}
}
$('groupsUpload').onchange=readGroupFile;
if($('readGroupFile'))$('readGroupFile').onclick=readGroupFile;
$('activateTT').onclick=safe(async()=>{let btn=$('activateTT');btn.disabled=true;btn.textContent='Sedang mengaktifkan…';try{await activateTT();$('timetableUploadStatus').className='notice good';$('timetableUploadStatus').textContent='Versi aktif: '+db.version+'. Janaan seterusnya menggunakan jadual ini.';}catch(error){$('timetableUploadStatus').className='notice bad';$('timetableUploadStatus').textContent=error.message;throw error;}finally{btn.textContent='Aktifkan versi baharu';renderPending();}});
$('backup').onclick=safe(()=>download(new Blob([JSON.stringify(db,null,2)],{type:'application/json'}),'Sandaran_Jadual_BARSA_'+new Date().toISOString().slice(0,10)+'.json'));
$('restore').onchange=safe(async e=>{let f=e.target.files[0];if(!f)return;let v=JSON.parse(await f.text());if(v.schema!==1||!v.groups||!v.quotas||!v.times||!Array.isArray(v.history)||!v.availability||!v.timetables||!Array.isArray(v.submissions)||!roles.every(r=>Number.isInteger(v.quotas[r.id])&&v.quotas[r.id]>=0&&v.quotas[r.id]<=50)||!Object.values(v.groups).every(ns=>Array.isArray(ns)&&ns.every(n=>typeof n==='string'))||!(v.times.wedThu===undefined?['normal','friday']:['normal','wedThu','friday']).every(t=>Object.keys(DEFAULT_TIMES[t]||DEFAULT_TIMES.normal).every(p=>Array.isArray(v.times[t]?.[p])&&v.times[t][p].length===2&&v.times[t][p].every(x=>/^\d\d:\d\d$/.test(x)))))throw Error('Fail sandaran tidak sah.');if(!confirm('Pulihkan sandaran ini? Data semasa pelayar akan digantikan. Eksport sandaran semasa dahulu jika perlu.'))return;v.history=db.history;v.submissions=db.submissions;db=v;await save();invalidate();init();auditCapacity();say('Tetapan sandaran dipulihkan. Sejarah bersama Google Sheets dikekalkan.');e.target.value=''});
$('history').onclick=e=>{let id=e.target.dataset.open;if(!id)return;current=clone(db.history.find(h=>h.id===id));$('group').value=current.group;$('date').value=current.date;refreshMembers();current=clone(db.history.find(h=>h.id===id));showDayHours();$('chief').value=current.chief;renderResult()};
for(let b of document.querySelectorAll('[data-tab]'))b.onclick=()=>{
 const tab=b.dataset.tab;
 if(tab==='leader'||tab==='admin'){
  if(!authToken || (tab==='admin'&&authRole!=='admin')){
   $('loginRole').value=tab==='admin'?'admin':'leader';
   $('loginRole').dispatchEvent(new Event('change'));
   $('loginPane').hidden=false;
   $('loginCode').focus();
   return;
  }
 }
 $('loginPane').hidden=true;
 activeTab=tab;document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===b));$('leader').hidden=activeTab!=='leader';$('admin').hidden=activeTab!=='admin';$('home').hidden=activeTab!=='home';$('dailyReports').hidden=activeTab!=='dailyReports';window.BarsaReports?.show(activeTab)};
let today=new Date();while(today.getDay()===0||today.getDay()===6)today.setDate(today.getDate()+1);let offset=today.getTimezoneOffset();$('date').value=new Date(today.getTime()-offset*60000).toISOString().slice(0,10);/* Data dimuat selepas log masuk. */
window.BARSA={roles,validate,solvePhase,sex,weekOf,dayOf,generate,get db(){return db},get current(){return current},inference};

$('loginBtn').onclick=async()=>{if(!window.BarsaBridge.isReady)window.BarsaBridge.connectPopup();let btn=$('loginBtn');btn.disabled=true;$('loginError').textContent='';try{let r=await rpc('login',$('loginRole').value,$('loginCode').value);saveFailed=false;const stateResult=checkedStateResponse(await rpc('loadState',r.token));readReceipts(stateResult);db=stateResult.state;db.aliases??={};serverRevision=stateResult.revision;authToken=r.token;authRole=r.role;init();auditCapacity();$('loginPane').hidden=true;$('appMain').hidden=false;$('loginCode').value='';document.querySelector('[data-tab="admin"]').hidden=authRole!=='admin';$('logoutBtn').hidden=false;document.querySelector('[data-tab="'+authRole+'"]').click();window.BarsaReports?.refresh();cloudStatus('✓ Bersambung ke Google Sheets');}catch(e){$('loginError').textContent=e.message;}finally{btn.disabled=false;}};
$('refreshCloudBtn').onclick=safe(async()=>{if(!authToken)return window.BarsaReports.refresh();await refreshCloud();init();auditCapacity();await window.BarsaReports.refresh();say('Data terkini dimuat daripada Google Sheets. Pilih petugas kabin dan tunggu akhir semula.');});
async function logoutUser(){
 const btn=$('logoutBtn');if(btn.disabled)return;btn.disabled=true;btn.textContent='Sedang log keluar…';const token=authToken;
 try{
 let timeout;try{await Promise.race([saveChain.catch(()=>{}).then(()=>rpc('logout',token)).catch(()=>{}),new Promise(resolve=>{timeout=setTimeout(resolve,2000);})]);}finally{clearTimeout(timeout);}
 }finally{
 authToken='';authRole='';current=null;serverRevision=0;saveFailed=false;saveChain=Promise.resolve();
 receipts=[];canReceive=false;$('submissions').innerHTML='';db.history=[];db.submissions=[];db.groups={};db.timetables={};db.availability={};db.aliases={};db.longLeave={};db.genderOverrides={};db.unwell={};
 $('loginCode').value='';$('loginError').textContent='';$('result').hidden=true;$('notice').hidden=true;$('appMain').hidden=true;$('loginPane').hidden=false;
 btn.disabled=false;btn.textContent='Log keluar';
 // Reload also discards callbacks from any request left pending on the old session.
 document.querySelector('[data-tab="admin"]').hidden=false;
 $('logoutBtn').hidden=true;
 $('appMain').hidden=false;
 $('dailyReportForm').reset();
 window.BarsaReports.resetGuest();
 try{location.reload();}catch{}
 document.querySelector('[data-tab="home"]').click();
 cloudStatus('Homepage dan laporan tanpa kata laluan');
 window.BarsaReports.refresh();
 }
}
$('logoutBtn').onclick=logoutUser;

$('restInfoBtn').onclick=safe(showRestInfo);$('restInfoClose').onclick=()=>$('restInfoDialog').close();

window.BarsaBridge.start();

