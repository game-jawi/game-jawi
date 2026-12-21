// Jana halaman SEO statik Nota Pantas (landing/nota-<slug>.html) daripada
// src/nota-content.json — sumber sama dengan modul Nota Pantas dalam game.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const nota = JSON.parse(readFileSync(join(root, "src/nota-content.json"), "utf8"));

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const AFFILIATE = `<script>
/* Affiliate ref capture: ?ref=CODE persists 30 days (last-touch) and rides
   every my.upkk.cloud register/buy CTA. Click beacon -> /api/track. */
(function(){try{
  var KEY='upkk_ref',TTL=30*864e5,now=Date.now(),code='';
  var q=new URLSearchParams(location.search).get('ref')||'';
  q=q.toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(/^[A-Z0-9]{4,16}$/.test(q)){code=q;localStorage.setItem(KEY,JSON.stringify({c:code,e:now+TTL}));
    fetch('https://my.upkk.cloud/api/track?ref='+code+'&from='+encodeURIComponent(location.pathname),{mode:'no-cors',keepalive:true}).catch(function(){});}
  if(!code){var s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.e>now&&/^[A-Z0-9]{4,16}$/.test(s.c))code=s.c;else localStorage.removeItem(KEY);}
  if(code){document.querySelectorAll('a[href*="my.upkk.cloud/?r=register"],a[href*="my.upkk.cloud/?r=buy"]').forEach(function(a){
    if(a.href.indexOf('ref=')===-1)a.href+=(a.href.indexOf('?')>-1?'&':'?')+'ref='+code;});}
}catch(e){}})();
</script>`;

const CSS = `body{font-family:system-ui,sans-serif;background:#fbf6ec;color:#17352a;margin:0;line-height:1.65}main{max-width:760px;margin:0 auto;padding:24px 18px 48px}h1{color:#0b4f3a;font-size:28px;line-height:1.25}h2{color:#0b4f3a;margin-top:28px;font-size:20px}table{width:100%;border-collapse:collapse;background:#fff}th,td{border:1px solid #e7dfc8;padding:9px 10px;text-align:left;font-size:15px}th{background:#0b4f3a;color:#fff}.tw{overflow-x:auto}a{color:#0b4f3a}.cta{display:inline-block;background:#0b4f3a;color:#fff;padding:13px 20px;border-radius:12px;text-decoration:none;font-weight:700;margin-top:14px}.cta2{display:inline-block;background:#fff;color:#0b4f3a;border:2px solid #0b4f3a;padding:11px 18px;border-radius:12px;text-decoration:none;font-weight:700;margin-top:14px;margin-left:8px}.note{background:#fff;border:1px solid #e7dfc8;border-radius:12px;padding:12px 14px}.kicker{font-size:12px;font-weight:700;letter-spacing:.08em;color:#0b4f3a}.langbar{text-align:right}.langbar button{background:#fff;border:1px solid #e7dfc8;border-radius:999px;padding:6px 14px;font-weight:700;cursor:pointer;color:#17352a}.langbar button[aria-pressed="true"]{background:#0b4f3a;color:#fff}ul{padding-left:20px}li{margin:4px 0}.subjlinks{margin-top:24px;font-size:15px}`;

function sectionHtml(sec) {
  return `<h2>${esc(sec.h)}</h2>\n<ul>\n${sec.points.map((p) => `<li>${esc(p)}</li>`).join("\n")}\n</ul>`;
}

function tableHtml(t) {
  return `<div class="tw"><table>\n<tr>${t.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr>\n${t.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("\n")}\n</table></div>`;
}

const subjects = Object.entries(nota);
for (const [id, n] of subjects) {
  const url = `https://upkk.cloud/${n.slug}.html`;
  const title = `Nota ${n.label} UPKK — Nota Pantas 5 Minit Tahun 5 | upkk.cloud`;
  const desc = `Nota pantas ${n.label} UPKK (kod ${n.code}): fakta penting, jadual ringkas dan tips ulang kaji 5 minit untuk murid KAFA Tahun 5, diikuti latih tubi dan simulasi format JAKIM di upkk.cloud.`;
  const others = subjects.filter(([oid]) => oid !== id).map(([, o]) => `<a href="${o.slug}.html">Nota ${esc(o.label)}</a>`).join(" · ");
  const html = `<!doctype html>
<html lang="ms">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<meta name="keywords" content="nota ${esc(n.label.toLowerCase())} UPKK, nota pantas UPKK, contoh soalan ${esc(n.label.toLowerCase())} UPKK, ulang kaji UPKK Tahun 5" />
<link rel="canonical" href="${url}" />
<meta property="og:type" content="article" />
<meta property="og:site_name" content="upkk.cloud" />
<meta property="og:title" content="${esc(`Nota ${n.label} UPKK — Nota Pantas Tahun 5`)}" />
<meta property="og:description" content="${esc(desc)}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="https://upkk.cloud/og-image.jpg" />
<meta name="twitter:card" content="summary_large_image" />
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "Article", headline: `Nota ${n.label} UPKK`, inLanguage: "ms-MY", author: { "@type": "Organization", name: "upkk.cloud" }, publisher: { "@type": "Organization", name: "upkk.cloud" }, mainEntityOfPage: url })}</script>
<style>${CSS}</style>
</head>
<body>
<main>
<p><a href="https://upkk.cloud/">← upkk.cloud</a></p>
<div class="langbar"><button id="btn-ms" aria-pressed="true">BM</button> <button id="btn-en" aria-pressed="false">EN</button></div>
<div id="lang-ms">
<p class="kicker">NOTA PANTAS UPKK · KOD ${n.code} · 5 MINIT</p>
<h1>Nota ${esc(n.label)} UPKK Tahun 5</h1>
<p>${esc(n.intro)}</p>
${n.sections.map(sectionHtml).join("\n")}
${n.table ? tableHtml(n.table) : ""}
<h2>Lepas baca nota, latih tubi</h2>
<p>Nota ini merumuskan fakta yang paling kerap ditanya. Untuk kekalkan ingatan, jawab soalan latih tubi ${esc(n.label)} dalam Game Jawi — setiap jawapan disertakan penerangan, dan Laporan Ibu Bapa menunjukkan topik yang masih lemah. Bila sudah bersedia, cuba simulasi kertas penuh 75 minit, 70 markah mengikut format JAKIM.</p>
<p class="note">upkk.cloud ialah bahan persediaan bebas dan tidak berkaitan dengan JAKIM. Nota dan soalan latihan ditulis mengikut silibus KAFA, bukan soalan peperiksaan sebenar. Kandungan agama disemak berperingkat oleh penasihat ustaz/ustazah.</p>
<a class="cta" href="https://my.upkk.cloud/?r=register">Latih ${esc(n.label)} — 30 hari percuma</a>
<a class="cta2" href="game.html">Main Game Jawi</a>
<p><a href="${n.slug.replace("nota-", "contoh-soalan-")}.html">Lihat 10 contoh soalan ${esc(n.label)} + skema jawapan →</a></p>
<p class="subjlinks">Nota subjek lain: ${others}</p>
<p><a href="format-upkk.html">Format UPKK</a> · <a href="jadual-upkk-2026.html">Jadual UPKK 2026</a> · <a href="game.html">Latihan UPKK online</a></p>
</div>
<div id="lang-en" hidden>
<p class="kicker">UPKK QUICK NOTES · CODE ${n.code} · 5 MINUTES</p>
<h1>${esc(n.labelEn)} UPKK Notes — Year 5</h1>
<p>${esc(n.introEn)}</p>
${n.en.map(sectionHtml).join("\n")}
<h2>After the notes, practise</h2>
<p>These notes summarise the facts asked most often. To make them stick, answer ${esc(n.labelEn)} practice questions in Game Jawi — every answer comes with an explanation, and the Parent Report shows which topics are still weak. When ready, try the full 75-minute, 70-mark simulation in the JAKIM format.</p>
<p class="note">upkk.cloud is independent practice material and is not affiliated with JAKIM. Notes and practice questions follow the KAFA syllabus, not real exam papers. Religious content is reviewed in stages by ustaz/ustazah advisors.</p>
<a class="cta" href="https://my.upkk.cloud/?r=register">Practise ${esc(n.labelEn)} — 30 free days</a>
<a class="cta2" href="game.html">Play Game Jawi</a>
<p><a href="${n.slug.replace("nota-", "contoh-soalan-")}.html">See 10 ${esc(n.labelEn)} sample questions + answer scheme →</a></p>
<p class="subjlinks">Other subjects: ${others}</p>
<p><a href="format-upkk.html">UPKK Format</a> · <a href="jadual-upkk-2026.html">UPKK 2026 Schedule</a> · <a href="game.html">Online UPKK Practice</a></p>
</div>
</main>
<script>
(function(){var ms=document.getElementById('lang-ms'),en=document.getElementById('lang-en'),bMs=document.getElementById('btn-ms'),bEn=document.getElementById('btn-en');
function setLang(l){var isEn=l==='en';ms.hidden=isEn;en.hidden=!isEn;bMs.setAttribute('aria-pressed',String(!isEn));bEn.setAttribute('aria-pressed',String(isEn));document.documentElement.lang=isEn?'en':'ms';try{localStorage.setItem('upkk_nota_lang',l)}catch(e){}}
bMs.addEventListener('click',function(){setLang('ms')});bEn.addEventListener('click',function(){setLang('en')});
try{if(localStorage.getItem('upkk_nota_lang')==='en')setLang('en')}catch(e){}})();
</script>
${AFFILIATE}
</body>
</html>
`;
  writeFileSync(join(root, "landing", `${n.slug}.html`), html);
  console.log("wrote", n.slug + ".html", html.length, "bytes");
}
