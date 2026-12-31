// Game Jawi Prototype A — quest Pergi Sekolah (preview sahaja, tidak deploy)
while(!window.GJ)await new Promise(r=>setTimeout(r,30));
const {THREE,scene,camera,hero,character,mesh,box,cyl,M,tex}=window.GJ;
const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.85});
const V3=(x,y,z)=>new THREE.Vector3(x,y,z);

/* ---------- kawasan sekolah (sebelah timur kampung) ---------- */
const compound=mesh(new THREE.PlaneGeometry(19,24),mat(0xd8cfb8),21.5,.025,-16);
compound.rotation.x=-Math.PI/2;compound.castShadow=false;
const schoolPath=mesh(new THREE.PlaneGeometry(15,3.4),M.dirt,6.5,.028,-16);
schoolPath.rotation.x=-Math.PI/2;schoolPath.castShadow=false;
// pagar + pintu gerbang
for(let z=-27;z<=-5;z+=1.6){if(Math.abs(z+16)<2.2)continue;
  mesh(box(.14,1.15,.14),M.white,12.6,.58,z);}
for(const z of[-27,-18.4,-13.6,-5])mesh(box(.1,.12,Math.abs(z+16)>4?8.6:4.6),mat(0x15917b),12.6,1.02,z+(z<-16?4.3:-4.3)*0+ (z===-27?4.3:z===-5?-4.3:z===-18.4?-2.3:2.3));
for(const gz of[-18.3,-13.7])mesh(cyl(.22,.26,3.6),mat(0x0f766e),12.6,1.8,gz);
const archTex=tex((c,w,h)=>{c.fillStyle='#064e3b';c.fillRect(0,0,w,h);
 c.strokeStyle='#f2b83b';c.lineWidth=9;c.strokeRect(7,7,w-14,h-14);
 c.fillStyle='#fff';c.textAlign='center';c.font='bold 58px system-ui';
 c.fillText('SEKOLAH JAWI',w/2,72);c.font='34px system-ui';c.fillStyle='#fde68a';
 c.fillText('سكوله جاوي · ادب دهولو، علمو كمودين',w/2,124);},640,160);
mesh(box(.25,1.35,5.6),mat(0x064e3b),12.6,3.55,-16);
const archFace=mesh(new THREE.PlaneGeometry(5.6,1.35),
  new THREE.MeshStandardMaterial({map:archTex}),12.45,3.55,-16);
archFace.rotation.y=-Math.PI/2;archFace.castShadow=false;
// tiang bendera + Jalur Gemilang ringkas
mesh(cyl(.06,.08,7),mat(0xe5e7eb),15,3.5,-9);
const flagTex=tex((c,w,h)=>{for(let i=0;i<14;i++){c.fillStyle=i%2?'#fff':'#cc0001';c.fillRect(0,i*h/14,w,h/14+1);}
 c.fillStyle='#010066';c.fillRect(0,0,w/2,h/2);c.fillStyle='#fc0';
 c.beginPath();c.arc(w*.19,h*.25,h*.16,0,7);c.fill();
 c.fillStyle='#010066';c.beginPath();c.arc(w*.23,h*.25,h*.14,0,7);c.fill();
 c.fillStyle='#fc0';c.beginPath();c.arc(w*.38,h*.25,h*.09,0,7);c.fill();},256,128);
const flag=mesh(new THREE.PlaneGeometry(2.2,1.1),new THREE.MeshStandardMaterial({map:flagTex,side:THREE.DoubleSide}),16.15,6.35,-9);
flag.castShadow=false;

/* bangunan sekolah: fasad + kelas terbuka di hadapan (kamera nampak dalam) */
(function school(){
 const g=new THREE.Group();g.position.set(25,0,-13);scene.add(g);
 mesh(box(4.5,5.6,13),mat(0xfef3c7),0,2.8,0,g);                    // blok utama
 mesh(box(5.4,.35,14),mat(0x0f766e),0,5.85,0,g);                  // bumbung slab
 mesh(box(5.9,.22,14.6),mat(0xb45309),0,6.15,0,g);
 for(let i=0;i<4;i++){mesh(box(.12,1.5,1.7),mat(0x93c5fd),-2.28,3.6,-4.8+i*3.2,g);
   mesh(box(.14,.14,1.9),M.white,-2.3,4.42,-4.8+i*3.2,g);}
 const signTex=tex((c,w,h)=>{c.fillStyle='#0f766e';c.fillRect(0,0,w,h);
  c.fillStyle='#fff';c.textAlign='center';c.font='bold 54px system-ui';
  c.fillText('KELAS 1 JAWI',w/2,68);c.font='30px system-ui';c.fillStyle='#fde68a';
  c.fillText('كلاس ١ جاوي',w/2,116);},512,140);
 const sign=mesh(box(.15,1.05,4.6),new THREE.MeshStandardMaterial({map:signTex}),-2.35,5.05,0,g);
 // papan hitam pada fasad, menghadap kelas terbuka
 const boardTex=tex((c,w,h)=>{c.fillStyle='#14532d';c.fillRect(0,0,w,h);
  c.strokeStyle='#a16207';c.lineWidth=12;c.strokeRect(6,6,w-12,h-12);
  c.fillStyle='#fff';c.textAlign='center';c.font='bold 44px system-ui';
  c.fillText('بسم الله الرحمن الرحيم',w/2,62);
  c.font='bold 92px system-ui';c.fillText('ب   ت   ث   ج',w/2,168);
  c.font='34px system-ui';c.fillStyle='#fde68a';c.fillText('Huruf Jawi hari ini',w/2,222);},640,256);
 mesh(box(.16,2.3,5.6),new THREE.MeshStandardMaterial({map:boardTex}),-2.32,2.5,0,g);
 // tiang veranda + lantai kelas
 mesh(box(5.6,.18,10.5),mat(0xe7dcc3),-5,.09,0,g);
 for(const pz of[-4.8,4.8])mesh(cyl(.13,.15,4.4),mat(0x0f766e),-7.4,2.2,pz,g);
 mesh(box(5.9,.2,10.8),mat(0x0f766e),-5.1,4.5,0,g);
 // meja guru + meja murid
 mesh(box(1.1,.12,2.4),M.wood,-3.4,1.02,0,g);
 for(const dz of[-1,1])mesh(box(.9,.95,.14),M.wood,-3.4,.5,dz,g);
 const bookCols=[0xef4444,0x3b82f6,0x22c55e,0xf59e0b,0xa855f7,0xec4899];
 let bi=0;
 for(const dx of[-5.2,-6.9])for(const dz of[-3.1,0,3.1]){
   mesh(box(1.05,.1,1.5),M.woodLight,dx,.78,dz,g);
   for(const[lx,lz]of[[-.42,-.6],[.42,-.6],[-.42,.6],[.42,.6]])
     mesh(box(.09,.74,.09),M.trunk,dx+lx,.37,dz+lz,g);
   mesh(box(.55,.07,.75),mat(bookCols[bi++%6]),dx,.87,dz-.18,g);
   mesh(box(.8,.09,1.1),M.wood,dx-.85,.46,dz,g); // kerusi
 }
})();

/* kantin sekolah */
(function kantin(){
 const g=new THREE.Group();g.position.set(22,0,-25);scene.add(g);
 mesh(box(6.5,.16,7.5),mat(0xe7dcc3),0,.08,0,g);
 for(const[px,pz]of[[-3,-3.4],[3,-3.4],[-3,3.4],[3,3.4]])mesh(cyl(.13,.15,3.6),mat(0xb45309),px,1.8,pz,g);
 mesh(box(7.4,.22,8.4),mat(0xdc2626),0,3.75,0,g);
 mesh(box(7.8,.16,8.8),mat(0xf8fafc),0,3.95,0,g);
 const menuTex=tex((c,w,h)=>{c.fillStyle='#7c2d12';c.fillRect(0,0,w,h);
  c.strokeStyle='#fbbf24';c.lineWidth=8;c.strokeRect(6,6,w-12,h-12);
  c.fillStyle='#fff';c.textAlign='center';c.font='bold 52px system-ui';
  c.fillText('KANTIN SEKOLAH',w/2,62);c.font='36px system-ui';c.fillStyle='#fde68a';
  c.fillText('Nasi Lemak RM2 · Air Sirap RM1',w/2,118);},640,150);
 mesh(box(.16,1.15,5.4),new THREE.MeshStandardMaterial({map:menuTex}),-3.35,3.05,0,g);
 // kaunter + makanan/minuman
 mesh(box(1.1,1.05,5.6),M.wood,-2.4,.55,0,g);
 mesh(box(1.35,.12,5.9),M.woodLight,-2.4,1.13,0,g);
 for(let i=0;i<4;i++){const dome=mesh(new THREE.SphereGeometry(.42,14,9,0,Math.PI*2,0,Math.PI/2),
   mat([0xf59e0b,0x22c55e,0xef4444,0xfacc15][i]),-2.4,1.2,-1.9+i*1.25,g);dome.scale.y=.75;}
 for(let i=0;i<5;i++){mesh(cyl(.13,.1,.42,10),mat(0xec4899),-2.05,1.4,1.5+i*.0,g).position.z=-2.2+i*1.1;
   mesh(cyl(.035,.035,.5,6),mat(0xffffff),-2.0,1.62,-2.2+i*1.1,g);}
 // meja makan + bangku
 for(const tz of[-2.2,1.8]){mesh(box(2.2,.12,1.3),M.woodLight,.9,.82,tz,g);
   for(const bz of[-.95,.95])mesh(box(2.2,.1,.42),M.wood,.9,.48,tz+bz,g);
   for(const lx of[-.9,.9])mesh(box(.12,.8,.12),M.trunk,.9+lx,.4,tz,g);}
 // sinki basuh tangan + tong sampah
 mesh(box(.8,.85,1.5),mat(0xe2e8f0),-3.1,.45,4.6,g);
 mesh(cyl(.3,.24,.22,12),mat(0x93c5fd),-3.1,.95,4.6,g);
 mesh(cyl(.05,.05,.55,8),mat(0x64748b),-3.35,1.2,4.6,g);
 mesh(cyl(.34,.28,.85,12),mat(0x16a34a),-3.2,.43,-4.7,g);
 mesh(cyl(.37,.37,.1,12),mat(0x14532d),-3.2,.9,-4.7,g);
})();

/* ---------- watak ---------- */
function addChar(opts,x,z,ry=0,s=1){const c=character(opts);c.position.set(x,0,z);
 c.rotation.y=ry;c.scale.setScalar(s);scene.add(c);return c;}
const ayah=addChar({baju:0x2563eb,seluar:0x1e3a5f,dewasa:true},-6.6,24.2,1.15,1.14);
const ibu =addChar({baju:0xf8fafc,seluar:0x831843,tudung:0xc4b5fd,kopiah:false,dewasa:true},-5.1,25.6,1.0,1.1);
const ustaz  =addChar({baju:0xf8fafc,seluar:0x334155,dewasa:true},14.6,-18.1,-1.5,1.15);
const ustazah=addChar({baju:0x7c3aed,seluar:0x4c1d95,tudung:0xc4b5fd,kopiah:false,dewasa:true},14.6,-13.9,-1.5,1.1);
const cikgu=addChar({baju:0x0d9488,seluar:0x134e4a,tudung:0x99f6e4,kopiah:false,dewasa:true},20.9,-13,-1.57,1.1);
const makcik=addChar({baju:0xea580c,seluar:0x7c2d12,tudung:0xfdba74,kopiah:false,dewasa:true},20.9,-25,-1.57,1.1);
// murid dalam kelas (duduk)
const murid=[];
[[-5.2,-3.1,0x3b82f6,null],[-6.9,0,0xec4899,0xfbcfe8],[-5.2,3.1,0x22c55e,null],[-6.9,-3.1,0xf59e0b,0xfde68a]]
.forEach(([dx,dz,baju,tudung])=>{
 const m=addChar({baju,seluar:0x1e40af,tudung,kopiah:!tudung},25+dx-.85,-13+dz,1.57,.82);
 m.position.y=0;murid.push(m);}); // GLB statik: murid berdiri di meja
// kawan beratur di kantin
const kawan=addChar({baju:0x06b6d4,seluar:0x164e63},17.6,-22.6,1.57,.9);

/* ---------- quest ---------- */
const steps=[
 {id:'ibu-bapa',label:'Salam & cium tangan ibu bapa',pos:V3(-5.8,0,24.9),btn:'🤲 Salam ibu bapa'},
 {id:'gate',label:'Pergi ke pintu pagar sekolah',pos:V3(11.2,0,-16),btn:'🏫 Sampai sekolah'},
 {id:'guru',label:'Salam guru di pagar',pos:V3(13.4,0,-16),btn:'🤲 Salam guru'},
 {id:'kelas',label:'Masuk kelas, bagi salam cikgu',pos:V3(18.6,0,-13),btn:'🙋 Salam cikgu'},
 {id:'belajar',label:'Belajar huruf Jawi',pos:V3(18.2,0,-13),btn:'📖 Belajar'},
 {id:'rehat',label:'Rehat: basuh tangan & beratur',pos:V3(18.4,0,-20.4),btn:'🧼 Basuh tangan'},
 {id:'kantin',label:'Beli di kantin dengan akad',pos:V3(18.7,0,-25),btn:'🍛 Beli makanan'},
 {id:'doa',label:'Doa makan & kemas meja',pos:V3(21.2,0,-23.2),btn:'🤲 Doa makan'},
];
let stage=0,dialogOpen=false,bowT=0,adab=0;
const questEl=document.getElementById('quest'),dlg=document.getElementById('dialog'),
 btnEl=document.getElementById('interact'),toastEl=document.getElementById('toast');
const ring=mesh(new THREE.TorusGeometry(1.05,.09,10,36),
 new THREE.MeshStandardMaterial({color:0xfbbf24,emissive:0xf59e0b,emissiveIntensity:.9}),0,.12,0);
ring.rotation.x=Math.PI/2;ring.castShadow=false;
const beacon=mesh(new THREE.ConeGeometry(.42,1.05,4),
 new THREE.MeshStandardMaterial({color:0xf59e0b,emissive:0xb45309,emissiveIntensity:.7}),0,3.4,0);
beacon.rotation.x=Math.PI;beacon.castShadow=false;
function toast(msg){toastEl.textContent=msg;toastEl.style.display='block';
 clearTimeout(toast._t);toast._t=setTimeout(()=>toastEl.style.display='none',3400);}
function renderQuest(){
 questEl.innerHTML='<b>🎒 Misi Pergi Sekolah</b> · ⭐ Adab '+adab+'<br>'+steps.map((s,i)=>
  (i<stage?'✅ ':i===stage?'👉 ':'⬜ ')+s.label).join('<br>')+
  (stage>=steps.length?'<br><b>🏆 Anak soleh! Misi siap.</b>':'');
 const s=steps[stage];
 ring.visible=beacon.visible=!!s;
 if(s){ring.position.set(s.pos.x,.12,s.pos.z);beacon.position.set(s.pos.x,3.4,s.pos.z);}
}
function say(who,txt,choices){dialogOpen=true;window.__dialogOpen=true;btnEl.style.display='none';
 dlg.style.display='block';dlg.querySelector('.who').textContent=who;
 dlg.querySelector('.txt').textContent=txt;
 const boxEl=dlg.querySelector('.btns');boxEl.innerHTML='';
 choices.forEach(ch=>{const b=document.createElement('button');b.textContent=ch.t;
  if(ch.alt)b.className='alt';b.onclick=()=>ch.fn();boxEl.appendChild(b);});}
function closeDlg(){dialogOpen=false;window.__dialogOpen=false;dlg.style.display='none';}
function done(points,msg){closeDlg();adab+=points;stage++;renderQuest();toast(msg);
 if(stage>=steps.length)setTimeout(()=>toast('🏆 Misi Pergi Sekolah siap! ⭐ Adab '+adab),600);}
function bow(){bowT=1.6;}
const wrong=msg=>()=>say('💡 Cuba lagi',msg,[{t:'Faham, cuba semula',fn:()=>openStage()}]);

function openStage(){
 const s=steps[stage];if(!s)return;
 if(s.id==='ibu-bapa')say('🏡 Di rumah',
  'Ayah dan ibu hantar kamu di depan rumah. Apa kamu buat dulu?',
  [{t:'Terus lari pergi sekolah',alt:true,fn:wrong('Minta izin dan salam ibu bapa dulu, baru berangkat. Itu adab anak soleh.')},
   {t:'🤲 “Assalamualaikum ayah, ibu. Saya pergi sekolah dulu.” (cium tangan)',fn:()=>{
     bow();say('👨‍👩‍👦 Ayah & Ibu','Waalaikumussalam. Belajar rajin-rajin, jaga adab dengan cikgu dan kawan ya.',
     [{t:'Insya-Allah, terima kasih ayah ibu ❤️',fn:()=>done(10,'⭐ +10 Adab · Salam & cium tangan ibu bapa')} ]);}}]);
 else if(s.id==='gate')say('🏫 Pintu pagar sekolah',
  'Kamu sampai di sekolah. Ustaz dan ustazah menyambut murid di pagar.',
  [{t:'Masuk pagar dengan tertib',fn:()=>done(5,'⭐ +5 Adab · Sampai sekolah dengan tertib')}]);
 else if(s.id==='guru')say('🧕👳 Guru di pagar',
  'Ada Ustaz Ahmad dan Ustazah Siti. Macam mana cara salam yang betul?',
  [{t:'Salam cium tangan kedua-duanya',alt:true,fn:wrong('Ustazah bukan mahram — beri salam hormat tanpa sentuh, tangan di dada. Ustaz boleh salam cium tangan.')},
   {t:'🤲 Cium tangan ustaz, salam hormat ustazah (tangan di dada)',fn:()=>{
     bow();say('👳 Ustaz Ahmad & 🧕 Ustazah Siti',
     'Waalaikumussalam, bagus adab kamu. Masuk kelas, jangan berlari di koridor ya.',
     [{t:'Baik ustaz, ustazah. Terima kasih!',fn:()=>done(10,'⭐ +10 Adab · Salam guru dengan betul')} ]);}}]);
 else if(s.id==='kelas')say('🚪 Pintu kelas',
  'Cikgu sudah ada dalam kelas. Kawan-kawan duduk di meja masing-masing.',
  [{t:'Masuk terus duduk diam-diam',alt:true,fn:wrong('Bagi salam dulu bila masuk kelas — salam itu doa untuk cikgu dan kawan-kawan.')},
   {t:'🙋 “Assalamualaikum cikgu, assalamualaikum kawan-kawan!”',fn:()=>{
     say('🧕 Cikgu','Waalaikumussalam! Bagus. Duduk di tempat kamu, kita baca doa belajar sama-sama.',
     [{t:'🤲 “Ya Allah, tambahkanlah ilmuku…”',fn:()=>done(10,'⭐ +10 Adab · Salam cikgu & doa belajar')} ]);}}]);
 else if(s.id==='belajar')say('📖 Belajar huruf Jawi',
  'Cikgu tulis di papan: ب   ت   ث   ج — yang mana huruf “ba”?',
  [{t:'ت',alt:true,fn:wrong('ت itu huruf “ta” — titiknya dua di atas. Cuba lagi!')},
   {t:'ث',alt:true,fn:wrong('ث itu huruf “sa” — titiknya tiga di atas. Cuba lagi!')},
   {t:'ب',fn:()=>say('🧕 Cikgu','Betul! ب huruf “ba”, satu titik di bawah. Pandai! Loceng rehat pun berbunyi 🔔',
     [{t:'Alhamdulillah! Masa rehat 🎉',fn:()=>done(10,'⭐ +10 Ilmu · Huruf ب dikenali')} ])}]);
 else if(s.id==='rehat')say('🔔 Masa rehat',
  'Perut lapar! Sebelum ke kantin, apa yang patut dibuat?',
  [{t:'Terus serbu kaunter kantin',alt:true,fn:wrong('Basuh tangan dulu dan beratur — jangan potong barisan kawan.')},
   {t:'🧼 Basuh tangan, kemudian beratur belakang kawan',fn:()=>{
     say('👦 Kawan','Bagus, kamu beratur. Giliran kita lepas ni. Menu hari ini nasi lemak!',
     [{t:'Sabar menunggu giliran 😊',fn:()=>done(10,'⭐ +10 Adab · Basuh tangan & beratur')} ]);}}]);
 else if(s.id==='kantin')say('🍛 Kaunter kantin',
  'Makcik kantin senyum. “Nak beli apa, dik? Nasi lemak RM2, air sirap RM1.”',
  [{t:'Ambil makanan terus pergi',alt:true,fn:wrong('Kena akad jual beli dulu: penjual sebut jual, pembeli sebut beli, kemudian bayar.')},
   {t:'“Saya nak nasi lemak dan air sirap, makcik.”',fn:()=>{
     say('🧕 Makcik kantin','“Saya jual nasi lemak dan air sirap ini dengan harga RM3.”',
     [{t:'🤝 “Saya beli dengan harga RM3.” (hulur RM5)',fn:()=>{
       say('🧕 Makcik kantin','“Terima kasih. Ini bakinya RM2. Makan elok-elok ya.”',
       [{t:'“Terima kasih makcik!” (ambil baki & makanan)',fn:()=>done(15,'⭐ +15 Adab · Akad jual beli lengkap')} ]);}}]);}}]);
 else if(s.id==='doa')say('🍽️ Di meja kantin',
  'Nasi lemak dan air sirap sudah di depan kamu. Apa dulu sebelum makan?',
  [{t:'Terus makan laju-laju',alt:true,fn:wrong('Baca doa makan dulu, makan dengan tangan kanan dan jangan membazir.')},
   {t:'🤲 “Bismillah… Allahumma barik lana fima razaqtana…”',fn:()=>{
     say('🍽️ Selepas makan','Alhamdulillah kenyang. Pinggan dan sampah di atas meja — apa dibuat?',
     [{t:'Tinggalkan saja',alt:true,fn:wrong('Kemas meja dan buang sampah dalam tong — kantin bersih, semua selesa.')},
      {t:'🧹 Kemas meja, buang sampah dalam tong',fn:()=>done(10,'⭐ +10 Adab · Doa makan & kemas meja')} ]);}}]);
}
btnEl.onclick=openStage;
addEventListener('keydown',e=>{if((e.key==='e'||e.key==='E')&&btnEl.style.display!=='none')openStage();});

/* demo auto untuk preview: ?demo=sekolah · lompat stage: ?stage=N */
const params=new URLSearchParams(location.search);
const demoSekolah=params.get('demo')==='sekolah';
if(params.has('muka')){window.__muka=true; // semak muka close-up: hero+ibu depan, ayah+cikgu belakang
 document.querySelectorAll('.hud,#joy').forEach(e=>e.style.display='none');
 hero.position.set(-.85,0,26);ibu.position.set(.85,0,26);
 ayah.position.set(-1.8,0,24.4);cikgu.position.set(1.8,0,24.4);
 const view=params.get('view');
 const ry=view==='sisi'?Math.PI/2:view==='belakang'?Math.PI:0;
 [hero,ayah,ibu,cikgu].forEach(c=>c.rotation.y=ry);
 camera.position.set(0,2.9,35.4);camera.lookAt(0,1.95,26);
 if(window.__setCamYaw)window.__setCamYaw(0);}
if(params.has('stage')){stage=Math.min(+params.get('stage')||0,steps.length-1);
 adab=stage*10;const s=steps[stage];
 hero.position.set(s.pos.x-1.6,0,s.pos.z);hero.rotation.y=Math.PI/2;
 const yaw=[0,-.6,-1.15,-1.15,-1.15,-1,-1.15,-1.15][stage]||0;
 if(window.__setCamYaw)window.__setCamYaw(yaw);
 camera.position.set(hero.position.x+Math.sin(yaw)*9,5.4,hero.position.z+Math.cos(yaw)*9);
 camera.lookAt(hero.position.x,1.7,hero.position.z);
 renderQuest();setTimeout(openStage,700);}
else renderQuest();
let demoT=0;
window.__quest={get stage(){return stage},openStage,steps};
window.__questTick=(dt,t)=>{
 ring.scale.setScalar(1+Math.sin(t*4)*.09);
 beacon.position.y=3.4+Math.sin(t*3)*.28;beacon.rotation.y=t*2.2;
 // animasi salam: tunduk + tangan kanan ke hadapan
 if(bowT>0){bowT-=dt;const k=Math.sin(Math.min(1,(1.6-bowT)/.5)*Math.PI/2);
   hero.rotation.x=k*.42;hero.userData.armR.rotation.x=-k*1.15;}
 else{hero.rotation.x*=.8;}
 // GLB statik tiada rig: lambai/hulur tangan -> sway badan penuh lembut
 ayah.userData.body.rotation.z=Math.sin(t*2)*.03;
 ibu.userData.body.rotation.z=Math.sin(t*4.5)*.05;           // ibu melambai (sway)
 ustaz.userData.body.rotation.x=.06+Math.sin(t*2.2)*.02;    // tunduk salam
 ustazah.userData.body.rotation.x=.08;                       // tunduk hormat
 cikgu.userData.body.rotation.z=Math.sin(t*3.5)*.045;
 makcik.userData.body.rotation.z=Math.sin(t*2.6)*.035;
 kawan.userData.body.rotation.z=Math.sin(t*2.9)*.04;
 murid.forEach((m,i)=>{m.userData.body.rotation.z=Math.sin(t*3+i*1.7)*.03;
  m.position.y=Math.abs(Math.sin(t*3+i*1.7))*.03;});
 flag.rotation.y=Math.sin(t*2.4)*.16;
 const s=steps[stage];
 if(s&&!dialogOpen){
   const d=Math.hypot(hero.position.x-s.pos.x,hero.position.z-s.pos.z);
   btnEl.textContent=s.btn+'  (E)';
   btnEl.style.display=d<3.4?'block':'none';
 }else btnEl.style.display='none';
 if(demoSekolah&&s){
   demoT+=dt;
   if(!dialogOpen){ // jalan ke sasaran
     const dx=s.pos.x-1.4-hero.position.x,dz=s.pos.z-hero.position.z;
     const d=Math.hypot(dx,dz);
     if(d>.25){hero.position.x+=dx/d*dt*4.6;hero.position.z+=dz/d*dt*4.6;
       hero.rotation.y=Math.atan2(dx,dz);
       hero.userData.body.rotation.z=Math.sin(t*9)*.07;
       hero.userData.body.rotation.x=.1;
       hero.position.y=Math.abs(Math.sin(t*9))*.09;}
     else if(demoT>1.1){openStage();demoT=0;}
   }else if(demoT>2.6){ // tekan pilihan betul (bukan alt)
     const btns=[...dlg.querySelectorAll('button')];
     const good=btns.find(b=>!b.classList.contains('alt'))||btns[0];
     if(good)good.click();demoT=0;
   }
 }
};
