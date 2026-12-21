const $=s=>document.querySelector(s),K='kjn-v1',LBL={sering:'Sering',wajar:'Wajar',lancar:'Lancar'};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const z=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const parse=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const diff=(a,b)=>Math.round((a-b)/864e5);
const rp=n=>'Rp'+Number(n||0).toLocaleString('id-ID');
const MON=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const fd=d=>d.getDate()+' '+MON[d.getMonth()];
const tc=s=>s.toLowerCase().replace(/\s+/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
let S={data:[],order:[],set:{hari:15,rp:1000000,iSering:7,iWajar:14,iLancar:30},sel:{}};
let tab='jdw',flt='perlu',q='',vis=[],armed=false;
const SB_URL='https://ndamhnqzkuitggymifie.supabase.co',SB_KEY='sb_publishable_R574GuUODfdVE5zOcTZMbw_a1-WJE6D';
let REC=/type=recovery/.test(location.hash),HERR=new URLSearchParams(location.hash.replace(/^#/,'')).get('error_description');
const sb=supabase.createClient(SB_URL,SB_KEY);
sb.auth.onAuthStateChange(ev=>{if(ev=='PASSWORD_RECOVERY'){REC=true;recView()}});
let ORG='',UID='',ADMIN=false;
function save(){}
const fromDb=r=>({id:r.id,nm:r.nama,kc:r.kecamatan,dk:r.dukuh,hp:r.hp||'',tg:+r.tunggakan||0,hr:r.hari_tunggak||0,jt:r.tgl_jatuh_tempo||0,jj:r.janji_bayar||'',lv:r.kunjungan_terakhir||'',ct:r.catatan||''});
const toDb=n=>({organisasi_id:ORG,nama:n.nm,kecamatan:n.kc,dukuh:n.dk,hp:n.hp||null,tunggakan:n.tg,hari_tunggak:n.hr,tgl_jatuh_tempo:n.jt||null,janji_bayar:n.jj||null,kunjungan_terakhir:n.lv||null,catatan:n.ct||null});
const COL={hari:'batas_hari_sering',rp:'batas_rp_sering',iSering:'interval_sering',iWajar:'interval_wajar',iLancar:'interval_lancar',kuota:'kuota_harian'};
async function saveOrder(){const rows=S.order.map((k,i)=>{const p=k.split('|');return{organisasi_id:ORG,kecamatan:p[0],dukuh:p[1],urutan:i}});await sb.from('urutan_wilayah').upsert(rows,{onConflict:'organisasi_id,kecamatan,dukuh'})}
async function syncPlan(){const P=S.plan;await sb.from('jadwal').delete().eq('organisasi_id',ORG).eq('petugas_id',UID).in('tanggal',P.days.map(x=>x.d));
 const rows=[];P.days.forEach(x=>x.ids.forEach((id,i)=>rows.push({organisasi_id:ORG,nasabah_id:id,petugas_id:UID,tanggal:x.d,urutan:i})));
 if(rows.length){const{error}=await sb.from('jadwal').insert(rows);if(error)toast(error.message)}}

function loading(on,txt){const l=$('#loading');if(txt)$('#loadingText').textContent=txt;l.classList.toggle('on',!!on)}
function popup(judul,pesan,ikon){$('#popupJudul').textContent=judul;$('#popupPesan').textContent=pesan;$('#popupIkon').textContent=ikon||'⚠️';$('#popup').classList.add('on')}
function tutupPopup(){$('#popup').classList.remove('on')}
function pesanError(e){const m=(e&&e.message)||'';if(/invalid login credentials/i.test(m))return 'Email atau kata sandi salah. Periksa lagi, atau tekan Lupa kata sandi.';if(/email not confirmed/i.test(m))return 'Email belum dikonfirmasi. Buka inbox email Anda dan klik link konfirmasi.';if(/already registered|already exists/i.test(m))return 'Email sudah terdaftar. Silakan masuk, atau tekan Lupa kata sandi.';if(/password.*(least|6|short)/i.test(m))return 'Kata sandi minimal 6 karakter.';if(/rate limit|too many/i.test(m))return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.';if(/fetch|network/i.test(m))return 'Tidak bisa terhubung. Periksa sinyal internet Anda.';return m||'Terjadi kesalahan. Coba lagi.'}
function sibuk(on){document.querySelectorAll('.authcard button').forEach(b=>b.disabled=!!on)}

function bukaMenu(){$('#menuEmail').textContent=window.UEMAIL||'Kolektor';const p=$('#menuPasang');if(p)p.style.display=window._bip?'flex':'none';$('#drawerWrap').classList.add('on')}
function tutupMenu(){$('#drawerWrap').classList.remove('on')}
function menuKe(t){tutupMenu();go(t)}
function lihatSandi(id,btn){const p=$('#'+(id||'pw')),b=btn||$('#eyeBtn');const lihat=p.type==='password';p.type=lihat?'text':'password';b.style.color=lihat?'#0a2a68':'#56637f';b.setAttribute('aria-label',lihat?'Sembunyikan kata sandi':'Lihat kata sandi');p.focus()}
function authView(m){$('nav').style.display='none';$('#app').innerHTML=`<div class='authcard'><div style='background:#fff;border-radius:12px;padding:8px;margin-bottom:10px;text-align:center'><img src='icon.svg' alt='Kolektor App' style='width:min(200px,70%);height:auto'></div><h2 style='margin-top:0'>Masuk ke akun</h2><label>Email</label><input id='em' type='email' autocomplete='email'><label>Kata sandi (minimal 6 karakter)</label><div style='position:relative'><input id='pw' type='password' autocomplete='current-password' style='padding-right:52px'><button type='button' id='eyeBtn' onclick='lihatSandi()' aria-label='Lihat kata sandi' style='position:absolute;right:6px;top:50%;transform:translateY(-50%);border:0;background:none;box-shadow:none;color:#56637f;padding:8px;display:grid;place-items:center'><svg viewBox='0 0 24 24' width='24' height='24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z'/><circle cx='12' cy='12' r='3'/></svg></button></div><div class='row'><button class='p' onclick='login()'>Masuk</button><button onclick='daftar()'>Daftar</button></div><div style='margin-top:10px'><button onclick='lupa()' style='border:0;background:none;color:var(--ac);padding:4px 0'>Lupa kata sandi?</button></div><div class='ct' id='am'>${m||''}</div><div class='ct'>Kolektor baru: tekan Daftar. Data Anda bersifat pribadi dan tidak bisa dilihat pengguna lain.</div></div>`}
async function login(){const em=$('#em').value.trim(),pw=$('#pw').value;if(!em||!pw)return popup('Belum lengkap','Isi email dan kata sandi dulu ya.');sibuk(1);loading(1,'Sedang masuk…');try{const{error}=await sb.auth.signInWithPassword({email:em,password:pw});if(error){loading(0);popup('Gagal masuk',pesanError(error))}else{loading(1,'Berhasil, memuat data…');await boot();loading(0)}}catch(e){loading(0);popup('Gagal masuk',pesanError(e))}finally{sibuk(0)}}
async function daftar(){const em=$('#em').value.trim(),pw=$('#pw').value;if(!em||!pw)return popup('Belum lengkap','Isi email dan kata sandi dulu ya.');if(pw.length<6)return popup('Kata sandi kurang panjang','Kata sandi minimal 6 karakter.');sibuk(1);loading(1,'Mendaftarkan akun…');try{const{data,error}=await sb.auth.signUp({email:em,password:pw,options:{emailRedirectTo:location.origin+location.pathname}});loading(0);if(error)popup('Gagal daftar',pesanError(error));else if(data.session){loading(1,'Berhasil, memuat data…');await boot();loading(0)}else popup('Cek email Anda','Link konfirmasi sudah dikirim ke email Anda. Klik linknya, lalu masuk.','✉️')}catch(e){loading(0);popup('Gagal daftar',pesanError(e))}finally{sibuk(0)}}
async function lupa(){const e=$('#em').value.trim();if(!e){popup('Isi email dulu','Isi email Anda, lalu tekan Lupa kata sandi.');return}loading(1,'Mengirim link…')
 const{error}=await sb.auth.resetPasswordForEmail(e,{redirectTo:location.origin+location.pathname});
 loading(0);if(error)popup('Gagal mengirim',pesanError(error));else popup('Link terkirim','Jika email terdaftar, link atur ulang kata sandi sudah dikirim. Cek inbox dan folder spam.','✉️')}
function offView(){$('nav').style.display='none';$('#app').innerHTML=`<div class='c' style='margin-top:20px;text-align:center'><h2 style='margin-top:0'>Tidak bisa terhubung</h2><div class='ct' style='font-style:normal'>Periksa sinyal internet Anda. Data diambil dari server, jadi aplikasi perlu internet untuk memuat dan menyimpan.</div><div class='row'><button class='p' onclick='boot()'>Coba lagi</button></div></div>`}
function recView(){$('nav').style.display='none';$('#app').innerHTML=`<div class='c' style='margin-top:20px'><h2 style='margin-top:0'>Atur kata sandi baru</h2><label>Kata sandi baru (minimal 6 karakter)</label><div style='position:relative'><input id='n1' type='password' autocomplete='new-password' style='padding-right:52px'><button type='button' onclick="lihatSandi('n1',this)" aria-label='Lihat kata sandi' style='position:absolute;right:6px;top:50%;transform:translateY(-50%);border:0;background:none;box-shadow:none;color:#56637f;padding:8px;display:grid;place-items:center'><svg viewBox='0 0 24 24' width='24' height='24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z'/><circle cx='12' cy='12' r='3'/></svg></button></div><label>Ulangi kata sandi baru</label><div style='position:relative'><input id='n2' type='password' autocomplete='new-password' style='padding-right:52px'><button type='button' onclick="lihatSandi('n2',this)" aria-label='Lihat kata sandi' style='position:absolute;right:6px;top:50%;transform:translateY(-50%);border:0;background:none;box-shadow:none;color:#56637f;padding:8px;display:grid;place-items:center'><svg viewBox='0 0 24 24' width='24' height='24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z'/><circle cx='12' cy='12' r='3'/></svg></button></div><div class='row'><button class='p' onclick='simpanSandi()'>Simpan</button></div><div class='ct' id='am'></div></div>`}
async function simpanSandi(){const a=$('#n1').value,b=$('#n2').value;
 if(a.length<6){$('#am').textContent='Minimal 6 karakter.';return}
 if(a!=b){$('#am').textContent='Kedua kata sandi tidak sama.';return}
 const{error}=await sb.auth.updateUser({password:a});if(error){$('#am').textContent=error.message;return}
 REC=false;history.replaceState(null,'',location.pathname);toast('Kata sandi diganti');boot()}
async function logout(){await sb.auth.signOut();ORG='';S.data=[];S.plan=null;authView()}
async function boot(){if(REC)return recView();const{data:{session}}=await sb.auth.getSession();if(!session){const m=HERR?esc('Link tidak valid atau sudah kedaluwarsa. Tekan Lupa kata sandi untuk meminta link baru.'):'';HERR=null;return authView(m)}UID=session.user.id;window.UEMAIL=session.user.email;
 const{data:a,error:ea}=await sb.from('anggota').select('organisasi_id,peran,organisasi(*)').eq('user_id',UID).limit(1);
 if(ea)return offView();
 if(!a||!a.length){if(boot.t)return authView(esc('Gagal menyiapkan akun. Coba lagi.'));boot.t=1;const{error:e}=await sb.rpc('buat_organisasi',{p_nama:'Data Kolektor',p_nama_saya:null});if(e){boot.t=0;return authView(esc(e.message))}return boot()}
 boot.t=0;
 const o=a[0].organisasi;ORG=a[0].organisasi_id;ADMIN=true;
 S.set={hari:o.batas_hari_sering,rp:o.batas_rp_sering,iSering:o.interval_sering,iWajar:o.interval_wajar,iLancar:o.interval_lancar,kuota:o.kuota_harian};
 const[n,w,j]=await Promise.all([sb.from('nasabah').select('*').eq('aktif',true).limit(1000),sb.from('urutan_wilayah').select('*').order('urutan'),sb.from('jadwal').select('*').eq('petugas_id',UID).gte('tanggal',iso(addD(today(),-7))).order('tanggal').order('urutan')]);
 if(n.error||w.error||j.error)return offView();
 S.data=(n.data||[]).map(fromDb);S.order=(w.data||[]).map(r=>r.kecamatan+'|'+r.dukuh);S.plan=null;S.sel={};
 const rows=j.data||[];
 if(rows.length){let d=parse(rows[rows.length-1].tanggal);const ds=[];while(ds.length<6){if(d.getDay()!=0)ds.unshift(iso(d));d=addD(d,-1)}
  if(ds[5]>=iso(today()))S.plan={made:ds[0],left:0,days:ds.map(x=>({d:x,ids:rows.filter(r=>r.tanggal==x&&byId(r.nasabah_id)).map(r=>r.nasabah_id)}))}}
 $('nav').style.display='flex';render()}
function load(){let r=null;try{r=localStorage.getItem(K)}catch(e){}if(r){try{S=Object.assign(S,JSON.parse(r));return}catch(e){}}seed()}
function seed(){const t=today(),d=n=>iso(addD(t,n)),j=n=>((t.getDate()+n+27)%28)+1;
 const a=(nm,kc,dk,tg,hr,jt,jj,lv)=>({id:uid(),nm,kc,dk,hp:'',tg,hr,jt,jj:jj||'',lv:lv||'',ct:''});
 S.data=[a('Bu Sri Wahyuni','Karangmojo','Ngasem',2500000,45,j(2),d(3)),a('Pak Darto','Karangmojo','Ngasem',800000,10,j(5),'',d(-6)),
 a('Bu Painem','Karangmojo','Kauman',1200000,20,j(1)),a('Pak Slamet','Karangmojo','Kauman',0,0,j(15),'',d(-10)),
 a('Bu Tumini','Wonosari','Sidorejo',3100000,60,j(-3),d(-2)),a('Pak Harjo','Wonosari','Sidorejo',400000,5,j(6)),
 a('Bu Lestari','Wonosari','Mojosari',1750000,33,j(4),d(5)),a('Pak Joko','Wonosari','Mojosari',600000,12,j(20))];save()}
const kat=n=>(+n.tg||0)<=0?'lancar':((+n.hr||0)>=S.set.hari||n.tg>=S.set.rp?'sering':'wajar');
const iv=n=>S.set[{sering:'iSering',wajar:'iWajar',lancar:'iLancar'}[kat(n)]];
const perlu=n=>diff(n.lv?addD(parse(n.lv),iv(n)):today(),today())<=0;
const gk=n=>n.kc+'|'+n.dk;
function sync(){const ks=[...new Set(S.data.map(gk))];S.order=S.order.filter(k=>ks.includes(k));ks.sort().forEach(k=>{if(!S.order.includes(k))S.order.push(k)})}
const oi=n=>S.order.indexOf(gk(n));
const ago=n=>{if(!n.lv)return'belum pernah';const d=diff(today(),parse(n.lv));return d?d+' hr lalu':'hari ini'};
function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(t._t);t._t=setTimeout(()=>t.style.display='none',2200)}
function modal(h){$('#modal').innerHTML='<div class="ov" onclick="if(event.target==this)cl()"><div class="sh">'+h+'</div></div>'}
function cl(){$('#modal').innerHTML=''}
function go(t){tab=t;render();scrollTo(0,0)}
function card(n,no,o){o=o||{};const k=kat(n);let jj='';
 if(n.jj){const j=diff(parse(n.jj),today());jj='<span class="t '+(j<0?'red':'grn')+'">Janji bayar '+fd(parse(n.jj))+(j<0?' (lewat)':'')+'</span>'}
 return '<div class="c"><div class="r1">'+(o.pre||'')+(no?'<span class="no">'+no+'</span>':'')+'<div class="nm"><b>'+esc(n.nm)+'</b><small>'+esc(n.kc)+' · '+esc(n.dk)+'</small></div><span class="b '+k+'">'+LBL[k]+'</span></div>'+
 '<div class="r2"><span class="rp">'+rp(n.tg)+'</span><span>'+(n.hr||0)+' hari</span><span>JT tgl '+(n.jt||'-')+'</span><span>Terakhir: '+ago(n)+'</span></div>'+jj+(o.tags||'')+(n.ct?'<div class="ct">'+esc(n.ct)+'</div>':'')+
 '<div class="act"><button class="p" onclick="visit(\''+n.id+'\')">Catat kunjungan</button>'+(o.act||'')+(n.hp?'<a class="btn" href="tel:'+esc(n.hp)+'">Telp</a>':'')+'<button onclick="edit(\''+n.id+'\')">Edit</button></div></div>'}
function vRute(){const c={sering:0,wajar:0,lancar:0},t={sering:0,wajar:0,lancar:0};
 S.data.forEach(n=>{const k=kat(n);c[k]++;t[k]+=+n.tg||0});
 const list=S.data.filter(n=>flt=='semua'||(flt=='perlu'?perlu(n):kat(n)==flt));
 vis=S.order.filter(k=>list.some(n=>gk(n)==k));
 let h='<div class="stats">'+['sering','wajar','lancar'].map(k=>'<div class="st '+k+'"><b>'+c[k]+'</b><span>'+LBL[k]+'</span><small>'+rp(t[k])+'</small></div>').join('')+'</div>';
 h+='<div class="ban">Sering: tunggak ≥ '+S.set.hari+' hari atau ≥ '+rp(S.set.rp)+', dikunjungi tiap '+S.set.iSering+' hari. Wajar tiap '+S.set.iWajar+' hari. Lancar tiap '+S.set.iLancar+' hari.</div>';
 h+='<div class="chips">'+[['perlu','Perlu dikunjungi'],['sering','Sering'],['wajar','Wajar'],['lancar','Lancar'],['semua','Semua']].map(f=>'<button class="'+(flt==f[0]?'on':'')+'" onclick="flt=\''+f[0]+'\';render()">'+f[1]+'</button>').join('')+'</div>';
 let i=0;vis.forEach((k,gi)=>{const p=k.split('|'),its=list.filter(n=>gk(n)==k).sort((a,b)=>b.tg-a.tg);
  h+='<div class="gh"><div><small>Kec. '+esc(p[0])+'</small><b>Dukuh '+esc(p[1])+'</b><span class="cnt">'+its.length+'</span></div><div><button onclick="mv('+gi+',-1)">↑</button><button onclick="mv('+gi+',1)">↓</button></div></div>';
  its.forEach(n=>h+=card(n,++i))});
 if(!vis.length)h+='<div class="em">Tidak ada nasabah yang perlu dikunjungi untuk filter ini.</div>';
 else h+='<div class="em">Ubah urutan wilayah dengan tombol ↑ ↓ agar rute searah.</div>';
 return h}
function mv(gi,d){const a=vis[gi],b=vis[gi+d];if(!b)return;const i=S.order.indexOf(a),j=S.order.indexOf(b);S.order[i]=b;S.order[j]=a;saveOrder();render()}
function h7data(){const t=today(),dim=new Date(t.getFullYear(),t.getMonth()+1,0).getDate(),eom=dim-t.getDate(),out=[];
 S.data.forEach(n=>{const r=[],tg=n.tg>0;let tier='';
  const dd=diff(new Date(t.getFullYear(),t.getMonth(),Math.min(n.jt||dim,dim)),t);
  if(n.jj&&tg){const j=diff(parse(n.jj),t);if(j<0){r.push(['red','Janji lewat '+(-j)+' hr']);tier='janji'}else if(j<=7){r.push(['grn','Janji '+(j?j+' hr lagi':'hari ini')]);tier='janji'}}
  if(tg){if(dd<0)r.push(['red','Lewat JT '+(-dd)+' hr']);else if(dd<=7)r.push(['amb','JT '+(dd?dd+' hr lagi':'hari ini')]);
   if(eom<=7)r.push(['amb','Akhir bulan '+(eom?eom+' hr':'hari ini')]);
   if(!tier&&r.length)tier=kat(n)=='sering'?'urgen':'pantau'}
  if(tier)out.push({n,r,tier})});
 return out.sort((a,b)=>oi(a.n)-oi(b.n)||b.n.tg-a.n.tg)}
const isSel=x=>S.sel[x.n.id]===undefined?x.tier!='pantau':S.sel[x.n.id];
function sel(id,v){S.sel[id]=v;$('#cnt').textContent=h7data().filter(isSel).length;save()}
function vH7(){const t=today(),eom=new Date(t.getFullYear(),t.getMonth()+1,0).getDate()-t.getDate(),D=h7data();
 let h='<div class="ban"><b>Hari ini '+fd(t)+'</b>. Akhir bulan '+(eom?eom+' hari lagi':'hari ini')+'. Terpilih otomatis: yang sudah janji bayar dan yang urgen (tunggakan besar mendekati jatuh tempo). Centang atau lepas sesuai kebutuhan.</div>';
 [['janji','Sudah janji bayar'],['urgen','Urgen'],['pantau','Perlu dipantau']].forEach(s=>{const L=D.filter(x=>x.tier==s[0]);
  h+='<h2>'+s[1]+' ('+L.length+')</h2>';if(!L.length)h+='<div class="em">Tidak ada.</div>';
  L.forEach(x=>h+=card(x.n,0,{pre:'<input type="checkbox" '+(isSel(x)?'checked':'')+' onchange="sel(\''+x.n.id+'\',this.checked)">',tags:x.r.map(r=>'<span class="t '+r[0]+'">'+r[1]+'</span>').join('')}))});
 h+='<div class="bar"><button class="p" onclick="copyRoute()">Rute terpilih (<span id="cnt">'+D.filter(isSel).length+'</span>) · salin untuk WhatsApp</button></div>';return h}
function copyRoute(){const L=h7data().filter(isSel);if(!L.length){toast('Belum ada nasabah dicentang');return}
 let tx='Rute kunjungan '+fd(today())+'\n',last='',i=0;
 L.forEach(x=>{const k=gk(x.n);if(k!=last){last=k;const p=k.split('|');tx+='\n📍 Kec. '+p[0]+' – Dukuh '+p[1]+'\n'}
  tx+=(++i)+'. '+x.n.nm+' – '+rp(x.n.tg)+(x.n.jj?' – janji '+fd(parse(x.n.jj)):'')+'\n'});
 modal('<h3>Rute terpilih</h3><textarea id="rt" rows="12" readonly>'+esc(tx)+'</textarea><div class="row"><button onclick="cl()">Tutup</button><button class="p" onclick="doCopy()">Salin</button></div>')}
function doCopy(){const e=$('#rt');e.select();let ok=false;try{ok=document.execCommand('copy')}catch(x){}
 try{navigator.clipboard.writeText(e.value);ok=true}catch(x){}toast(ok?'Tersalin':'Teks dipilih, tekan salin manual')}
function nlist(){const s=q.toLowerCase(),L=S.data.filter(n=>!s||(n.nm+n.kc+n.dk).toLowerCase().includes(s)).sort((a,b)=>oi(a)-oi(b)||a.nm.localeCompare(b.nm));
 return L.length?L.map(n=>'<div class="li" onclick="edit(\''+n.id+'\')"><div><b>'+esc(n.nm)+'</b><small>'+esc(n.kc)+' · '+esc(n.dk)+' · '+rp(n.tg)+'</small></div><span class="b '+kat(n)+'">'+LBL[kat(n)]+'</span></div>').join(''):'<div class="em">Belum ada nasabah. Tambah satu atau impor daftar.</div>'}
async function setv(k,v){S.set[k]=Math.max(0,+v||0);const{error}=await sb.from('organisasi').update({[COL[k]]:S.set[k]}).eq('id',ORG);toast(error?'Gagal menyimpan pengaturan':'Pengaturan disimpan')}
function vNsb(){const f=(l,k)=>'<div><label>'+l+'</label><input type="number" inputmode="numeric" value="'+S.set[k]+'" onchange="setv(\''+k+'\',this.value)"></div>';
 return '<div class="row" style="margin:8px 0"><button class="p" onclick="edit()" style="flex:1">+ Tambah nasabah</button><button onclick="imp()" style="flex:1">Impor daftar</button></div>'+
 '<details><summary>Aturan kategori dan frekuensi</summary><div class="g2">'+f('Sering jika tunggak ≥ (hari)','hari')+f('atau tunggakan ≥ (Rp)','rp')+f('Kunjungi Sering tiap (hari)','iSering')+f('Kunjungi Wajar tiap (hari)','iWajar')+f('Kunjungi Lancar tiap (hari)','iLancar')+f('Kunjungan per hari','kuota')+'</div></details>'+
 '<input id="sq" placeholder="Cari nama, kecamatan, dukuh" value="'+esc(q)+'" oninput="q=this.value;$(\'#nl\').innerHTML=nlist()" style="margin:6px 0 10px"><div id="nl">'+nlist()+'</div>'+
 '<div style="margin-top:16px"><button class="d" id="wipe" onclick="wipe()">Hapus semua data saya</button></div>'}
async function wipe(){if(!armed){armed=true;$('#wipe').textContent='Yakin? Tekan lagi untuk menghapus semua';setTimeout(()=>{armed=false;const b=$('#wipe');if(b)b.textContent='Hapus semua data saya'},4000);return}
 armed=false;await sb.from('nasabah').delete().eq('organisasi_id',ORG);S.data=[];S.order=[];S.sel={};render();toast('Semua data dihapus')}
const fld=(l,i,v,t,x)=>'<div><label>'+l+'</label><input id="f_'+i+'" type="'+(t||'text')+'" value="'+esc(v)+'" '+(x||'')+'></div>';
function edit(id){try{tutupMenu()}catch(e){}loading(0);const n=S.data.find(x=>x.id==id)||{nm:'',kc:'',dk:'',hp:'',tg:0,hr:0,jt:'',jj:'',lv:'',ct:''};
 const u=f=>[...new Set(S.data.map(x=>x[f]))].map(v=>'<option value="'+esc(v)+'">').join('');
 modal('<h3>'+(id?'Edit nasabah':'Nasabah baru')+'</h3>'+fld('Nama','nm',n.nm)+'<div class="g2">'+fld('Kecamatan','kc',n.kc,'text','list="dl_kc"')+fld('Dukuh','dk',n.dk,'text','list="dl_dk"')+'</div>'+
 '<datalist id="dl_kc">'+u('kc')+'</datalist><datalist id="dl_dk">'+u('dk')+'</datalist>'+fld('No. HP','hp',n.hp,'tel')+
 '<div class="g2">'+fld('Tunggakan (Rp)','tg',n.tg,'text','inputmode="numeric"')+fld('Lama menunggak (hari)','hr',n.hr,'number')+fld('Jatuh tempo (tanggal tiap bulan)','jt',n.jt,'number','min="1" max="31"')+fld('Janji bayar','jj',n.jj,'date')+'</div>'+
 fld('Kunjungan terakhir','lv',n.lv,'date')+fld('Catatan','ct',n.ct)+
 '<div class="row"><button onclick="cl()">Batal</button><button class="p" onclick="saveN(\''+(id||'')+'\')">Simpan</button></div>'+(id?'<div class="row"><button class="d" id="del" onclick="delN(\''+id+'\')">Hapus nasabah</button></div>':''))}
async function saveN(id){const g=x=>$('#f_'+x).value.trim();
 const o={nm:g('nm'),kc:tc(g('kc')),dk:tc(g('dk')),hp:g('hp'),tg:+g('tg').replace(/\D/g,'')||0,hr:+g('hr')||0,jt:Math.min(31,Math.max(0,+g('jt')||0)),jj:g('jj'),lv:g('lv'),ct:g('ct')};
 if(!o.nm||!o.kc||!o.dk){toast('Nama, kecamatan, dukuh wajib diisi');return}
 if(id){const{error}=await sb.from('nasabah').update(toDb(o)).eq('id',id);if(error){toast(error.message);return}Object.assign(S.data.find(x=>x.id==id),o)}
 else{const{data,error}=await sb.from('nasabah').insert(toDb(o)).select().single();if(error){toast(error.message);return}S.data.push(fromDb(data))}
 cl();render();toast('Tersimpan')}
async function delN(id){const b=$('#del');if(b.dataset.a!='1'){b.dataset.a='1';b.textContent='Yakin? Tekan lagi';return}
 const{error}=await sb.from('nasabah').delete().eq('id',id);if(error){toast(error.message);return}S.data=S.data.filter(x=>x.id!=id);cl();render();toast('Nasabah dihapus')}
function visit(id){const n=S.data.find(x=>x.id==id);
 modal('<h3>Catat kunjungan</h3><small>'+esc(n.nm)+' · '+esc(n.dk)+'</small>'+fld('Tunggakan sekarang (Rp)','tg',n.tg,'text','inputmode="numeric"')+fld('Lama menunggak (hari)','hr',n.hr,'number')+fld('Janji bayar (kosongkan jika tidak ada)','jj',n.jj,'date')+fld('Catatan hasil kunjungan','ct',n.ct)+
 '<div class="row"><button onclick="cl()">Batal</button><button class="p" onclick="saveV(\''+id+'\')">Simpan</button></div>')}
async function saveV(id){const n=S.data.find(x=>x.id==id),g=x=>$('#f_'+x).value.trim();
 n.tg=+g('tg').replace(/\D/g,'')||0;n.hr=+g('hr')||0;n.jj=g('jj');n.ct=g('ct');n.lv=iso(today());
 if(n.tg<=0){n.hr=0;n.jj=''}
 const e1=(await sb.from('nasabah').update(toDb(n)).eq('id',id)).error,e2=(await sb.from('kunjungan').insert({organisasi_id:ORG,nasabah_id:id,tanggal:n.lv,tunggakan_setelah:n.tg,hari_tunggak_setelah:n.hr,janji_bayar:n.jj||null,catatan:n.ct||null})).error;
 if(e1||e2){toast((e1||e2).message);return}cl();render();toast('Kunjungan dicatat')}
function imp(){modal('<h3>Impor daftar nasabah</h3><small>Satu nasabah per baris, dipisah titik koma (bisa tempel dari Excel):<br>Nama; Kecamatan; Dukuh; HP; Tunggakan; Hari menunggak; Tgl jatuh tempo; Janji bayar (thn-bln-tgl, boleh kosong)</small><textarea id="imp" rows="9" placeholder="Bu Ani; Karangmojo; Ngasem; 0812...; 1500000; 20; 15; 2026-12-18" style="margin-top:8px"></textarea><div class="row"><button onclick="cl()">Batal</button><button class="p" onclick="doImp()">Impor</button></div>')}
async function doImp(){const rows=[];$('#imp').value.split('\n').forEach(l=>{const p=l.split(/[;\t|]/).map(x=>x.trim());
 if(p.length<3||!p[0]||p[0].toLowerCase()=='nama')return;
 rows.push(toDb({nm:p[0],kc:tc(p[1]),dk:tc(p[2]),hp:p[3]||'',tg:+(p[4]||'').replace(/\D/g,'')||0,hr:+p[5]||0,jt:Math.min(31,+p[6]||0),jj:/^\d{4}-\d\d-\d\d$/.test(p[7]||'')?p[7]:'',lv:'',ct:''}))});
 if(!rows.length){toast('Tidak ada baris yang valid');return}
 const{data,error}=await sb.from('nasabah').insert(rows).select();if(error){toast(error.message);return}
 data.forEach(r=>S.data.push(fromDb(r)));cl();render();toast(data.length+' nasabah diimpor')}
const DAY=['Min','Sen','Sel','Rab','Kam','Jum','Sab'],DAYF=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'],NL=String.fromCharCode(10);
let pd=-1,mvId='';
const Q=()=>Math.max(1,+S.set.kuota||7),byId=id=>S.data.find(n=>n.id==id);
function wdays(){let d=today();if(d.getDay()==0)d=addD(d,1);const o=[];while(o.length<6){if(d.getDay()!=0)o.push(iso(d));d=addD(d,1)}return o}
function score(n,hm){const k=kat(n);let s=k=='sering'?50+Math.min(+n.hr||0,90)/3:k=='wajar'?20:2;s+=Math.min((+n.tg||0)/100000,30);const h=hm[n.id];if(h)s+=h=='janji'?60:h=='urgen'?35:10;s+=n.lv?Math.max(0,diff(today(),parse(n.lv))-iv(n))*0.5:5;return s}
function sortDay(day){day.ids.sort((a,b)=>oi(byId(a))-oi(byId(b))||byId(b).tg-byId(a).tg)}
function gen(){const days=wdays(),Qn=Q(),hm={};h7data().forEach(x=>hm[x.n.id]=x.tier);const last=days[5];
let pool=S.data.filter(n=>perlu(n)||hm[n.id]||(n.jj&&n.tg>0&&n.jj<=last)).map(n=>{let pin=-1;if(n.jj&&n.tg>0&&n.jj<=last){pin=0;days.forEach((d,i)=>{if(d<=n.jj)pin=i})}return{n,pin,s:score(n,hm)+(pin>=0?500:0)}});
pool.sort((a,b)=>b.s-a.s);const left=Math.max(0,pool.length-Qn*6);pool=pool.slice(0,Qn*6);
const out=days.map(d=>({d,ids:[]}));
out.forEach((day,i)=>{pool.filter(x=>x.pin>=0&&x.pin<=i).sort((a,b)=>a.pin-b.pin||b.s-a.s).slice(0,Qn).forEach(x=>{day.ids.push(x.n.id);pool.splice(pool.indexOf(x),1)});
while(day.ids.length<Qn&&pool.length){let x;if(!day.ids.length)x=pool.reduce((a,b)=>b.s>a.s?b:a);else{const c=day.ids.map(id=>oi(byId(id))),m=c.reduce((a,b)=>a+b)/c.length;x=pool.reduce((a,b)=>{const da=Math.abs(oi(a.n)-m),db=Math.abs(oi(b.n)-m);return db<da||(db==da&&b.s>a.s)?b:a})}
day.ids.push(x.n.id);pool.splice(pool.indexOf(x),1)}
sortDay(day)});
S.plan={made:out[0].d,days:out,left};syncPlan()}
function vJdw(){const td=iso(today());if(!S.plan||S.plan.days[5].d<td)gen();const P=S.plan,Qn=Q();
if(pd<0||pd>=P.days.length){const i=P.days.findIndex(x=>x.d>=td);pd=i<0?0:i}
const hm={};h7data().forEach(x=>hm[x.n.id]=x);
const dy=P.days[pd],its=dy.ids.map(byId).filter(Boolean),dn=n=>n.lv&&n.lv>=P.made,dt=parse(dy.d),ar=[...new Set(its.map(n=>n.kc+' / '+n.dk))];
let h=`<div class='chips' style='display:grid;grid-template-columns:repeat(6,1fr);gap:6px'>`+P.days.map((x,i)=>{const d=parse(x.d);return `<button class='${i==pd?'on':''}' style='border-radius:12px;padding:7px 2px' onclick='pd=${i};render()'>${DAY[d.getDay()]} ${d.getDate()}<br><small>${x.ids.length}/${Qn}</small></button>`}).join('')+`</div>`;
h+=`<div class='ban'><b>${DAYF[dt.getDay()]}, ${fd(dt)}</b>${dy.d==td?' (hari ini)':''} · ${its.length} nasabah · ${rp(its.reduce((a,n)=>a+(+n.tg||0),0))} · selesai ${its.filter(dn).length}/${its.length}<br>Rute: ${ar.length?esc(ar.join(' → ')):'-'}</div>`;
if(P.left)h+=`<div class='ban'>${P.left} nasabah lain belum kebagian slot minggu ini.</div>`;
its.forEach((n,i)=>{const x=hm[n.id];h+=card(n,i+1,{tags:(dn(n)?`<span class='t grn'>Sudah dikunjungi</span>`:'')+(x?x.r.map(r=>`<span class='t ${r[0]}'>${r[1]}</span>`).join(''):''),act:`<button onclick='pindah(${i})'>Pindah hari</button>`})});
if(!its.length)h+=`<div class='em'>Belum ada nasabah di hari ini.</div>`;
h+=`<div class='bar'><button class='p' onclick='copyDay()'>Salin jadwal hari ini untuk WhatsApp</button></div><div style='margin-top:10px'><button id='regen' onclick='regen()'>Susun ulang jadwal 6 hari</button></div>`;return h}
function pindah(i){mvId=S.plan.days[pd].ids[i];modal(`<h3>Pindah ke hari</h3>`+S.plan.days.map((x,j)=>{const d=parse(x.d);return `<button style='width:100%;margin-top:8px;padding:11px' onclick='moveTo(${j})'>${DAYF[d.getDay()]}, ${fd(d)} (${x.ids.length}/${Q()})</button>`}).join('')+`<div class='row'><button onclick='cl()'>Batal</button></div>`)}
function moveTo(j){const D=S.plan.days;if(D[j].ids.length>=Q()&&!D[j].ids.includes(mvId)){toast('Hari itu sudah penuh');return}
D.forEach(x=>x.ids=x.ids.filter(y=>y!=mvId));D[j].ids.push(mvId);sortDay(D[j]);syncPlan();pd=j;cl();render();toast('Dipindah')}
function regen(){if(!armed){armed=true;$('#regen').textContent='Yakin? Pindahan manual hilang. Tekan lagi';setTimeout(()=>{armed=false;const b=$('#regen');if(b)b.textContent='Susun ulang jadwal 6 hari'},4000);return}
armed=false;gen();pd=-1;render();toast('Jadwal disusun ulang')}
function copyDay(){const dy=S.plan.days[pd],d=parse(dy.d);let tx='Jadwal '+DAYF[d.getDay()]+', '+fd(d)+NL,last='',i=0;
dy.ids.map(byId).filter(Boolean).forEach(n=>{const k=gk(n);if(k!=last){last=k;const p=k.split('|');tx+=NL+'📍 Kec. '+p[0]+' – Dukuh '+p[1]+NL}tx+=(++i)+'. '+n.nm+' – '+rp(n.tg)+(n.jj?' – janji '+fd(parse(n.jj)):'')+NL});
modal(`<h3>Salin jadwal</h3><textarea id='rt' rows='12' readonly>${esc(tx)}</textarea><div class='row'><button onclick='cl()'>Tutup</button><button class='p' onclick='doCopy()'>Salin</button></div>`)}
function render(){sync();if(!S.data||!S.data.length){$('#app').innerHTML=`<div class='authcard' style='text-align:center'><div style='display:grid;place-items:center;width:72px;height:72px;margin:0 auto;border-radius:22px;background:#eef3fb;color:#0a2a68'><svg viewBox='0 0 24 24' width='36' height='36' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2'/><circle cx='9' cy='7' r='4'/><path d='M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75'/></svg></div><h2 style='margin:10px 0 6px'>Belum ada data nasabah</h2><p style='color:#56637f;margin:0 0 16px'>Tambahkan nasabah pertama Anda, atau impor daftar dari Excel, lalu jadwal kunjungan akan tersusun otomatis.</p><div class='row'><button class='p' onclick='edit()'>+ Tambah nasabah</button><button onclick='imp()'>Impor daftar</button></div></div>`;return}$('#app').innerHTML=({jdw:vJdw,rute:vRute,h7:vH7,nsb:vNsb})[tab]();
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t==tab));save()}
$('#dt').textContent=new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
let DIP=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();DIP=e;window._bip=e});
addEventListener('appinstalled',()=>{DIP=null;$('#ins').style.display='none'});
async function pasang(){if(!DIP)return;DIP.prompt();await DIP.userChoice;DIP=null;$('#ins').style.display='none'}
if('serviceWorker' in navigator){let _reload=false;const _muatUlang=()=>{if(_reload)return;const last=+sessionStorage.getItem('sw-reload')||0;if(Date.now()-last<15000)return;_reload=true;sessionStorage.setItem('sw-reload',Date.now());location.reload()};
navigator.serviceWorker.addEventListener('controllerchange',_muatUlang);
addEventListener('load',async()=>{try{const reg=await navigator.serviceWorker.register('sw.js');
const cek=()=>reg.update().catch(()=>{});cek();setInterval(cek,15*60*1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)cek()});
reg.addEventListener('updatefound',()=>{const nw=reg.installing;if(!nw)return;nw.addEventListener('statechange',()=>{if(nw.state==='installed'&&navigator.serviceWorker.controller){try{toast('Versi baru tersedia, memperbarui…')}catch(e){}nw.postMessage({type:'SKIP_WAITING'});setTimeout(_muatUlang,1200)}})});
if(reg.waiting&&navigator.serviceWorker.controller)reg.waiting.postMessage({type:'SKIP_WAITING'});
}catch(e){}})}
$('#app').innerHTML='<div class="em">Memuat…</div>';boot();
window.__appReady=true;
