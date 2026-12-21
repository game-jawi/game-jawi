// Jana halaman SEO statik Contoh Soalan UPKK (landing/contoh-soalan-<slug>.html)
// daripada bank soalan sebenar (src/upkk-data.ts + src/bank2/*.ts).
// 10 soalan wakil setiap subjek (campuran mcq/fill/match/order, sebaran topik)
// beserta skema jawapan dan penerangan asal bank.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ── Baca tuple benih [topic, kind, prompt, options, answer, explain] ──
function extractArray(src, marker) {
  const at = src.indexOf(marker);
  if (at < 0) throw new Error("marker not found: " + marker);
  let i = src.indexOf("= [", at);
  if (i < 0) throw new Error("array start not found: " + marker);
  i += 2;
  let depth = 0, inStr = false, escNext = false;
  const start = i;
  for (; i < src.length; i++) {
    const c = src[i];
    if (inStr) {
      if (escNext) escNext = false;
      else if (c === "\\") escNext = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') inStr = true;
    else if (c === "[") depth++;
    else if (c === "]") { depth--; if (depth === 0) { i++; break; } }
  }
  return new Function("return " + src.slice(start, i))();
}

const upkk = readFileSync(join(root, "src/upkk-data.ts"), "utf8");
const bank2 = (name, marker) => extractArray(readFileSync(join(root, "src/bank2", name), "utf8"), marker);
const seed = (marker) => extractArray(upkk, marker);

const POOLS = {
  quran: [...seed("const QURAN: Seed[] ="), ...bank2("quran.ts", "QURAN_BANK2")],
  aqidah: [...seed("const AQIDAH: Seed[] ="), ...bank2("aqidah.ts", "AQIDAH_BANK2")],
  sirah: [...seed("const SIRAH: Seed[] ="), ...bank2("sirah.ts", "SIRAH_BANK2")],
  adab: [...seed("const ADAB_FRESH: Seed[] ="), ...bank2("adab.ts", "ADAB_BANK2")],
  jawi: [...seed("const JAWI_FRESH: Seed[] ="), ...seed("const KHAT: Seed[] ="), ...bank2("jawi.ts", "JAWI_BANK2")],
  arab: [...seed("const ARAB: Seed[] ="), ...bank2("arab.ts", "ARAB_BANK2")],
  ibadah: [...seed("const IBADAH: Seed[] ="), ...bank2("ibadah.ts", "IBADAH_BANK2")],
  pchi: [...seed("const PCHI: Seed[] ="), ...bank2("pchi.ts", "PCHI_BANK2")],
  amali: [...seed("const AMALI: Seed[] ="), ...bank2("amali.ts", "AMALI_BANK2")],
};

// ── Pilih 10 soalan wakil: kuota kind + sebaran topik (deterministik) ──
function pick10(pool) {
  const quota = { mcq: 4, fill: 2, match: 2, order: 2 };
  const byKind = { mcq: [], fill: [], match: [], order: [] };
  pool.forEach((q, idx) => { if (byKind[q[1]]) byKind[q[1]].push({ q, idx }); });
  const picked = [];
  const usedTopics = new Map();
  const take = (kind, n) => {
    const list = byKind[kind].slice().sort((a, b) => {
      const ta = usedTopics.get(a.q[0]) || 0, tb = usedTopics.get(b.q[0]) || 0;
      return ta - tb || a.idx - b.idx;
    });
    let got = 0;
    for (const item of list) {
      if (got >= n) break;
      if (picked.includes(item)) continue;
      picked.push(item);
      usedTopics.set(item.q[0], (usedTopics.get(item.q[0]) || 0) + 1);
      got++;
    }
    return got;
  };
  for (const k of ["mcq", "fill", "match", "order"]) take(k, quota[k]);
  // Isi kekurangan kuota daripada kind lain (mcq dahulu).
  let guard = 0;
  while (picked.length < 10 && guard++ < 50) {
    const before = picked.length;
    for (const k of ["mcq", "fill", "match", "order"]) { if (picked.length < 10) take(k, 1); }
    if (picked.length === before) break;
  }
  // Susun selang-seli kind untuk variasi paparan.
  const order = ["mcq", "fill", "mcq", "match", "mcq", "order", "fill", "mcq", "match", "order"];
  const buckets = { mcq: [], fill: [], match: [], order: [] };
  picked.forEach((p) => buckets[p.q[1]].push(p));
  const out = [];
  for (const k of order) { if (buckets[k].length) out.push(buckets[k].shift()); }
  for (const k of Object.keys(buckets)) out.push(...buckets[k]);
  return out.slice(0, 10).map((p) => p.q);
}

// ── Metadata subjek ──
const SUBJ = [
  { id: "quran", slug: "al-quran", nota: "nota-al-quran", label: "Al-Quran", short: "Al-Quran", kw: "al-quran", labelEn: "Quran (Al-Quran)", code: "01", count: 66, oral: "lisan",
    examBm: "Pentaksiran Al-Quran (lisan) dijadualkan pada 28 September – 16 Oktober 2026.",
    examEn: "The Quran assessment (oral) is scheduled for 28 September – 16 October 2026.",
    introBm: "Subjek Al-Quran (kod 01) menilai bacaan dan hafazan surah lazim, hukum tajwid asas serta adab membaca al-Quran. Komponen ini dinilai secara lisan: murid membaca dan menghafaz di hadapan guru penilai. Halaman ini menghimpunkan 10 contoh soalan latihan lisan dan hafazan beserta skema jawapan untuk persediaan di rumah.",
    introEn: "The Quran subject (code 01) assesses recitation and memorisation of short surahs, basic tajwid rules and the etiquette of reading the Quran. It is assessed orally: pupils recite and memorise in front of an assessor. This page collects 10 sample oral and memorisation practice questions with an answer scheme for home preparation.",
    topicsBm: ["Hafazan surah lazim (Al-Fatihah dan surah-surah pendek Juz Amma)", "Tajwid: hukum nun sakinah dan tanwin, mad, qalqalah dan makhraj huruf", "Adab membaca, memegang dan menyimpan mushaf al-Quran"],
    topicsEn: ["Memorisation of short surahs (Al-Fatihah and short Juz Amma surahs)", "Tajwid: rules of nun sakinah and tanwin, mad, qalqalah and letter articulation points", "Etiquette of reading, holding and storing the mushaf"],
    howBm: "Murid membaca dan menghafaz surah lazim di hadapan guru penilai, termasuk soalan tajwid dan adab membaca al-Quran.",
    howEn: "Pupils recite and memorise short surahs in front of an assessor, including tajwid and Quran-reading etiquette questions." },
  { id: "aqidah", slug: "aqidah", nota: "nota-aqidah", label: "Akidah", short: "Akidah", kw: "akidah", labelEn: "Creed (Aqidah)", code: "02", count: 81, oral: null,
    examBm: "Kertas bertulis Akidah dijadualkan pada 2 November 2026 (bersama kertas Adab), 1 jam 15 minit, 70 markah.",
    examEn: "The written Creed (Aqidah) paper is scheduled for 2 November 2026 (with the Adab paper), 1 hour 15 minutes, 70 marks.",
    introBm: "Subjek Akidah (kod 02) menguji asas kepercayaan seorang Muslim: rukun iman, rukun Islam, sifat wajib Allah, malaikat, rasul dan kitab, serta hari kiamat dan qada qadar. Soalan biasanya meminta murid menyatakan maksud, menyenaraikan rukun dan sifat, serta memadankan malaikat dengan tugasnya.",
    introEn: "The Creed subject (code 02) tests the foundations of a Muslim's belief: the pillars of faith and Islam, Allah's obligatory attributes, angels, messengers and books, and the Last Day and divine decree. Questions usually ask pupils to state meanings, list pillars and attributes, and match angels to their duties.",
    topicsBm: ["Rukun Iman (6) dan Rukun Islam (5)", "Sifat wajib Allah (Sifat 20)", "Malaikat dan tugasnya", "Rasul, sifat wajib rasul dan kitab-kitab Allah", "Hari kiamat, qada dan qadar"],
    topicsEn: ["The six pillars of Iman and five pillars of Islam", "Allah's obligatory attributes (Sifat 20)", "Angels and their duties", "Messengers, their obligatory attributes and Allah's books", "The Last Day, qada and qadar"] },
  { id: "sirah", slug: "sirah", nota: "nota-sirah", label: "Sirah", short: "Sirah", kw: "sirah", labelEn: "Prophetic Biography (Sirah)", code: "03", count: 81, oral: null,
    examBm: "Kertas bertulis Sirah dijadualkan pada 4 November 2026, 1 jam 15 minit, 70 markah.",
    examEn: "The written Sirah paper is scheduled for 4 November 2026, 1 hour 15 minutes, 70 marks.",
    introBm: "Subjek Sirah (kod 03) menguji pengetahuan tentang kehidupan Nabi Muhammad SAW: kelahiran dan keturunan Baginda, permulaan kenabian, hijrah ke Madinah, peperangan (ghazwah) dan kewafatan Baginda. Soalan lazimnya berbentuk fakta: nama, tempat, tahun dan susunan peristiwa.",
    introEn: "The Sirah subject (code 03) tests knowledge of the life of Prophet Muhammad (peace be upon him): his birth and lineage, the beginning of prophethood, the Hijrah to Madinah, the battles (ghazwah) and his passing. Questions are usually factual: names, places, years and the order of events.",
    topicsBm: ["Kelahiran dan keturunan Nabi Muhammad SAW", "Kenabian dan dakwah di Makkah", "Hijrah ke Madinah", "Peperangan: Badar, Uhud, Khandak dan Fathu Makkah", "Kewafatan Nabi Muhammad SAW"],
    topicsEn: ["The birth and lineage of Prophet Muhammad (peace be upon him)", "Prophethood and the call in Makkah", "The Hijrah to Madinah", "Battles: Badr, Uhud, Khandak and the Conquest of Makkah", "The passing of Prophet Muhammad (peace be upon him)"] },
  { id: "adab", slug: "adab", nota: "nota-adab", label: "Adab & Akhlak", short: "Adab", kw: "adab", labelEn: "Manners & Character (Adab)", code: "04", count: 83, oral: null,
    examBm: "Kertas bertulis Adab dijadualkan pada 2 November 2026 (bersama kertas Akidah), 1 jam 15 minit, 70 markah.",
    examEn: "The written Adab paper is scheduled for 2 November 2026 (with the Creed paper), 1 hour 15 minutes, 70 marks.",
    introBm: "Subjek Adab (kod 04) menguji akhlak dan adab dalam kehidupan seharian: adab terhadap Allah, ibu bapa, guru, kawan dan jiran, serta adab terhadap alam sekitar. Soalan sering berbentuk situasi — murid memilih tindakan yang paling beradab dan menerangkan sebabnya.",
    introEn: "The Adab subject (code 04) tests manners and character in daily life: conduct towards Allah, parents, teachers, friends and neighbours, and care for the environment. Questions are often scenario-based — pupils choose the most courteous action and explain why.",
    topicsBm: ["Adab terhadap Allah", "Adab terhadap ibu bapa", "Adab terhadap guru", "Adab terhadap kawan dan jiran", "Adab terhadap alam sekitar"],
    topicsEn: ["Conduct towards Allah", "Conduct towards parents", "Conduct towards teachers", "Conduct towards friends and neighbours", "Care for the environment"] },
  { id: "jawi", slug: "jawi-khat", nota: "nota-jawi-khat", label: "Jawi dan Khat", short: "Jawi dan Khat", kw: "jawi dan khat", labelEn: "Jawi & Calligraphy", code: "05", count: 76, oral: null,
    examBm: "Kertas bertulis Jawi dan Khat dijadualkan pada 3 November 2026 (bersama kertas Ibadah), 1 jam 15 minit, 70 markah.",
    examEn: "The written Jawi & Calligraphy paper is scheduled for 3 November 2026 (with the Ibadah paper), 1 hour 15 minutes, 70 marks.",
    introBm: "Subjek Jawi dan Khat (kod 05) menguji kebolehan membaca dan menulis tulisan Jawi dengan ejaan yang betul, mengenal huruf Jawi termasuk huruf tambahan Melayu, serta mengenal seni khat seperti Riq'ah, Thuluth, Naskh dan Diwani. Dalam kertas sebenar, jawapan ditulis dalam tulisan Jawi.",
    introEn: "The Jawi & Calligraphy subject (code 05) tests reading and writing Jawi script with correct spelling, recognising Jawi letters including the extra Malay letters, and recognising calligraphy styles such as Riq'ah, Thuluth, Naskh and Diwani. In the real paper, answers are written in Jawi script.",
    topicsBm: ["Huruf Jawi dan huruf tambahan (ca, nga, pa, ga, va, nya)", "Ejaan Jawi: perkataan Melayu dan istilah agama", "Membaca dan menulis perkataan serta ayat Jawi", "Seni khat: Riq'ah, Thuluth, Naskh dan Diwani"],
    topicsEn: ["Jawi letters and the extra Malay letters (ca, nga, pa, ga, va, nya)", "Jawi spelling: Malay words and religious terms", "Reading and writing Jawi words and sentences", "Calligraphy: Riq'ah, Thuluth, Naskh and Diwani"] },
  { id: "arab", slug: "bahasa-arab", nota: "nota-bahasa-arab", label: "Bahasa Arab", short: "Bahasa Arab", kw: "bahasa arab", labelEn: "Arabic", code: "06", count: 81, oral: null,
    examBm: "Kertas bertulis Bahasa Arab dijadualkan pada 5 November 2026, 1 jam 15 minit, 70 markah.",
    examEn: "The written Arabic paper is scheduled for 5 November 2026, 1 hour 15 minutes, 70 marks.",
    introBm: "Subjek Bahasa Arab (kod 06) menguji kosa kata asas Tahun 5: perkataan berkaitan sekolah, keluarga, anggota badan dan nombor, termasuk padanan Arab–Melayu dan bina ayat mudah.",
    introEn: "The Arabic subject (code 06) tests basic Year 5 vocabulary: words about school, family, body parts and numbers, including Arabic–Malay matching and simple sentence building.",
    topicsBm: ["Kosa kata sekolah", "Kosa kata keluarga", "Anggota badan", "Nombor dan warna", "Kata kerja harian dan ayat mudah"],
    topicsEn: ["School vocabulary", "Family vocabulary", "Body parts", "Numbers and colours", "Daily verbs and simple sentences"] },
  { id: "ibadah", slug: "ibadah", nota: "nota-ibadah", label: "Ibadah", short: "Ibadah", kw: "ibadah", labelEn: "Worship (Ibadah)", code: "07", count: 81, oral: null,
    examBm: "Kertas bertulis Ibadah dijadualkan pada 3 November 2026 (bersama kertas Jawi dan Khat), 1 jam 15 minit, 70 markah.",
    examEn: "The written Ibadah paper is scheduled for 3 November 2026 (with the Jawi & Calligraphy paper), 1 hour 15 minutes, 70 marks.",
    introBm: "Subjek Ibadah (kod 07) menguji hukum dan cara melaksanakan ibadah harian: bersuci dan wudhu, solat fardu dan sunat, puasa, zakat dan haji. Soalan lazimnya meminta syarat, rukun, tertib dan perkara yang membatalkan sesuatu ibadah.",
    introEn: "The Ibadah subject (code 07) tests the rules and practice of daily worship: purification and ablution, obligatory and voluntary prayers, fasting, zakat and Hajj. Questions usually ask for conditions, pillars, order and things that invalidate an act of worship.",
    topicsBm: ["Taharah dan wudhu", "Solat: syarat, rukun dan perkara batal", "Puasa Ramadan", "Zakat", "Haji dan umrah"],
    topicsEn: ["Purification and ablution", "Prayer: conditions, pillars and invalidators", "Ramadan fasting", "Zakat", "Hajj and Umrah"] },
  { id: "pchi", slug: "pchi", nota: "nota-pchi", label: "Penghayatan Cara Hidup Islam (PCHI)", short: "PCHI", kw: "pchi", labelEn: "Islamic Way of Life (PCHI)", code: "08", count: 69, oral: "berterusan",
    examBm: "Komponen PCHI dinilai di sekolah pada 29 Jun – 28 September 2026.",
    examEn: "The PCHI component is assessed at school from 29 June – 28 September 2026.",
    introBm: "Subjek Penghayatan Cara Hidup Islam (kod 08) menilai amalan cara hidup Islam dalam kehidupan seharian murid: adab harian, kebersihan, solat berjemaah, adab di masjid dan tolong-menolong. Komponen ini dinilai secara berterusan di sekolah sepanjang tempoh pentaksiran. Contoh soalan di bawah berbentuk situasi seperti yang ditanya dalam pentaksiran lisan dan amali.",
    introEn: "The Islamic Way of Life subject (code 08) assesses how pupils practise Islam in daily life: daily manners, cleanliness, congregational prayer, mosque etiquette and helping others. It is assessed continuously at school during the assessment window. The sample questions below are scenario-based, like those asked in oral and practical assessment.",
    topicsBm: ["Adab harian: berpakaian, bertamu, tidur dan naik kenderaan", "Kebersihan diri dan persekitaran", "Solat berjemaah", "Adab di masjid", "Tolong-menolong, puasa dan zakat dalam kehidupan"],
    topicsEn: ["Daily manners: dressing, visiting, sleeping and travelling", "Personal and environmental cleanliness", "Congregational prayer", "Mosque etiquette", "Helping others, fasting and zakat in daily life"],
    howBm: "Guru menilai amalan cara hidup Islam murid secara berterusan di sekolah, termasuk adab harian, kebersihan dan solat berjemaah.",
    howEn: "Teachers assess pupils' Islamic daily practice continuously at school, including daily manners, cleanliness and congregational prayer." },
  { id: "amali", slug: "amali-solat", nota: "nota-amali-solat", label: "Amali Solat & Wudhu", short: "Amali Solat", kw: "amali solat", labelEn: "Practical Prayer & Ablution", code: "09", count: 66, oral: "amali",
    examBm: "Komponen Amali Solat dinilai di sekolah pada 29 Jun – 28 September 2026.",
    examEn: "The Practical Prayer component is assessed at school from 29 June – 28 September 2026.",
    introBm: "Subjek Amali Solat (kod 09) menilai kebolehan murid melakukan wudhu dan solat dengan tertib dan bacaan yang betul di hadapan penilai: rukun wudhu, rukun solat 13, bacaan setiap rukun dan perkara yang membatalkan solat. Contoh soalan di bawah ialah soalan latihan amali dan lisan untuk persediaan di rumah.",
    introEn: "The Practical Prayer subject (code 09) assesses pupils performing ablution and prayer in the correct order with correct recitations in front of an assessor: the pillars of ablution, the 13 pillars of prayer, the recitation for each pillar and things that invalidate prayer. The sample questions below are practical and oral practice questions for home preparation.",
    topicsBm: ["Tertib dan rukun wudhu", "Rukun solat 13", "Bacaan dalam solat: Al-Fatihah, rukuk, sujud dan tahiyat", "Perkara yang membatalkan solat", "Tomakninah dan tertib pergerakan"],
    topicsEn: ["Order and pillars of ablution", "The 13 pillars of prayer", "Recitations in prayer: Al-Fatihah, bowing, prostration and tashahhud", "Things that invalidate prayer", "Calmness (tomakninah) and movement order"],
    howBm: "Murid melakukan wudhu dan solat di hadapan penilai; tertib, rukun dan bacaan dinilai satu demi satu.",
    howEn: "Pupils perform ablution and prayer in front of an assessor; order, pillars and recitations are assessed one by one." },
];

const KIND_BM = { mcq: "Pilihan jawapan", fill: "Isi tempat kosong", match: "Padanan", order: "Susun tertib" };
const KIND_EN = { mcq: "Multiple choice", fill: "Fill in the blank", match: "Matching", order: "Put in order" };
const LETTERS = ["A", "B", "C", "D", "E", "F"];

function scramble(items, seedN) {
  const arr = items.map((t, i) => ({ t, i }));
  const n = arr.length;
  if (n < 3) return arr.slice().reverse();
  const rot = (seedN % (n - 1)) + 1;
  const out = arr.slice(rot).concat(arr.slice(0, rot));
  // Pastikan tiada item kekal di tempat asal (elak jawapan bocor).
  for (let k = 0; k < n; k++) {
    if (out[k].i === k) { const j = (k + 1) % n; [out[k], out[j]] = [out[j], out[k]]; }
  }
  return out;
}

function bahagianLabel(subj, kind, en) {
  if (subj.oral === "lisan") return en ? "Oral practice" : "Latihan lisan";
  if (subj.oral === "amali") return en ? "Practical practice" : "Latihan amali";
  if (subj.oral === "berterusan") return en ? "Scenario question" : "Soalan situasi";
  if (kind === "mcq") return en ? "Section B style" : "Gaya Bahagian B";
  return en ? "Section C style" : "Gaya Bahagian C";
}

function questionHtml(q, n, subj, en) {
  const [topic, kind, prompt, opts, answer, explain] = q;
  const kindLabel = en ? KIND_EN[kind] : KIND_BM[kind];
  const ansLabel = en ? "Answer scheme:" : "Skema jawapan:";
  let body = "";
  let ans = "";
  if (kind === "order") {
    const scr = scramble(opts, n);
    body = `<ol class="opts" type="A">${scr.map((s) => `<li dir="auto">${esc(s.t)}</li>`).join("")}</ol>`;
    ans = `<ol class="seq">${opts.map((t) => `<li dir="auto">${esc(t)}</li>`).join("")}</ol>`;
  } else {
    body = `<ol class="opts" type="A">${opts.map((o) => `<li dir="auto">${esc(o)}</li>`).join("")}</ol>`;
    ans = `<span dir="auto">${esc(LETTERS[answer])}. ${esc(opts[answer])}</span>`;
  }
  return `<div class="q">
<p class="qhead"><span class="qnum">${n}</span><span class="badge">${esc(kindLabel)}</span><span class="badge alt">${esc(bahagianLabel(subj, kind, en))}</span></p>
<p class="qp" dir="auto">${esc(prompt)}</p>
${body}
<div class="ans"><p><b>${ansLabel}</b> ${ans}</p><p class="why" dir="auto">${esc(explain)}</p></div>
</div>`;
}

function answerText(q) {
  const [, kind, , opts, answer] = q;
  if (kind === "order") return opts.map((t, i) => `${i + 1}. ${t}`).join(" → ");
  return `${LETTERS[answer]}. ${opts[answer]}`;
}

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

const CSS = `body{font-family:system-ui,sans-serif;background:#fbf6ec;color:#17352a;margin:0;line-height:1.65}main{max-width:760px;margin:0 auto;padding:24px 18px 48px}h1{color:#0b4f3a;font-size:28px;line-height:1.25;border-bottom:3px solid #c9a227;padding-bottom:8px}h2{color:#0b4f3a;margin-top:28px;font-size:20px}h3{color:#0b4f3a;font-size:16px;margin:18px 0 4px}a{color:#0b4f3a}.cta{display:inline-block;background:#0b4f3a;color:#fff;padding:13px 20px;border-radius:12px;text-decoration:none;font-weight:700;margin-top:14px}.cta2{display:inline-block;background:#fff;color:#0b4f3a;border:2px solid #0b4f3a;padding:11px 18px;border-radius:12px;text-decoration:none;font-weight:700;margin-top:14px;margin-left:8px}.note{background:#fff;border:1px solid #e7dfc8;border-radius:12px;padding:12px 14px}.kicker{font-size:12px;font-weight:700;letter-spacing:.08em;color:#0b4f3a}.langbar{text-align:right}.langbar button{background:#fff;border:1px solid #e7dfc8;border-radius:999px;padding:6px 14px;font-weight:700;cursor:pointer;color:#17352a}.langbar button[aria-pressed="true"]{background:#0b4f3a;color:#fff}ul{padding-left:20px}li{margin:4px 0}.subjlinks{margin-top:24px;font-size:15px}.q{background:#fff;border:1px solid #e7dfc8;border-radius:16px;padding:16px 18px;margin:16px 0}.qhead{margin:0 0 6px}.qnum{display:inline-block;background:#0b4f3a;color:#fff;border-radius:999px;width:26px;height:26px;line-height:26px;text-align:center;font-weight:700;font-size:14px}.badge{display:inline-block;background:#fbf6ec;border:1px solid #e7dfc8;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:700;color:#0b4f3a;margin-left:6px;vertical-align:middle}.badge.alt{border-color:#c9a227;color:#7a5c00}.qp{font-weight:600;margin:10px 0 8px}.opts{margin:6px 0 6px 22px;padding:0}.opts li{margin:5px 0}.ans{background:#fbf6ec;border:1px solid #e7dfc8;border-left:4px solid #0b4f3a;border-radius:12px;padding:10px 14px;margin-top:12px}.ans p{margin:4px 0}.seq{margin:4px 0 4px 20px;padding:0}.why{color:#3d5a4c}@media (max-width:480px){.cta,.cta2{display:block;text-align:center;margin-left:0}h1{font-size:24px}.q{padding:14px}}`;

for (const s of SUBJ) {
  const qs = pick10(POOLS[s.id]);
  if (qs.length !== 10) throw new Error(`${s.id}: hanya ${qs.length} soalan dipilih`);
  const file = `contoh-soalan-${s.slug}.html`;
  const url = `https://upkk.cloud/${file}`;
  const title = `Contoh Soalan UPKK ${s.label} Tahun 5 + Skema Jawapan | upkk.cloud`;
  const desc = `10 contoh soalan UPKK ${s.label} Tahun 5 (kod ${s.code}) lengkap dengan skema jawapan dan penerangan: ${s.topicsBm.slice(0, 3).join(", ").toLowerCase()}. Latih ${s.count} soalan ${s.short} dalam Game Jawi di upkk.cloud.`;
  const keywords = `contoh soalan upkk ${s.kw}, soalan upkk ${s.kw}, latih tubi upkk ${s.kw}, contoh soalan ${s.kw} tahun 5, skema jawapan upkk ${s.kw}`;

  const faqBm = [
    { q: s.oral ? `Bila pentaksiran ${s.short} UPKK 2026?` : `Bila kertas ${s.short} UPKK 2026?`, a: `${s.examBm} Tarikh mengikuti jadual rasmi JAKIM 2026; sahkan dengan guru KAFA anak untuk tarikh akhir.` },
    { q: `Berapa soalan ${s.short} ada dalam bank upkk.cloud?`, a: `Bank upkk.cloud mempunyai ${s.count} soalan ${s.short} daripada keseluruhan 684 soalan bagi 9 subjek UPKK, setiap satu disertakan penerangan jawapan. Sepuluh contoh di halaman ini diambil daripada bank yang sama.` },
    s.oral
      ? { q: `Bagaimana komponen ${s.short} dinilai?`, a: s.howBm }
      : { q: "Apakah format kertas bertulis UPKK?", a: "Kertas bertulis mengambil masa 1 jam 15 minit dengan 70 markah: Bahagian A (10 markah), Bahagian B objektif (10 markah), Bahagian C isi tempat kosong, padanan dan susun (30 markah), dan Bahagian D jawapan pendek (20 markah). Contoh soalan di halaman ini meniru gaya Bahagian B dan C." },
    { q: "Adakah soalan ini soalan peperiksaan sebenar?", a: "Tidak. Ini contoh soalan latihan yang ditulis mengikut silibus KAFA Tahun 5 untuk persediaan, bukan kertas peperiksaan sebenar. upkk.cloud ialah bahan persediaan bebas dan tidak berkaitan dengan JAKIM." },
  ];
  const faqEn = [
    { q: s.oral ? `When is the ${s.short} UPKK 2026 assessment?` : `When is the ${s.short} UPKK 2026 paper?`, a: `${s.examEn} Dates follow the official JAKIM 2026 schedule; confirm final dates with your child's KAFA teacher.` },
    { q: `How many ${s.short} questions are in the upkk.cloud bank?`, a: `The upkk.cloud bank holds ${s.count} ${s.short} questions out of 684 across all 9 UPKK subjects, each with an answer explanation. The ten samples on this page come from the same bank.` },
    s.oral
      ? { q: `How is the ${s.short} component assessed?`, a: s.howEn }
      : { q: "What is the UPKK written paper format?", a: "The written paper takes 1 hour 15 minutes for 70 marks: Section A (10 marks), Section B objective (10), Section C fill-in, matching and ordering (30), and Section D short answers (20). The sample questions on this page mirror Sections B and C." },
    { q: "Are these real exam questions?", a: "No. These are practice questions written to the Year 5 KAFA syllabus for preparation, not real exam papers. upkk.cloud is independent practice material and is not affiliated with JAKIM." },
  ];

  const ld = [
    { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: "ms-MY", mainEntity: faqBm.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    { "@context": "https://schema.org", "@type": "Quiz", name: `Contoh Soalan UPKK ${s.label} Tahun 5`, inLanguage: "ms-MY", educationalLevel: "Tahun 5 KAFA", hasPart: qs.map((q) => ({ "@type": "Question", name: q[2], acceptedAnswer: { "@type": "Answer", text: answerText(q) } })) },
  ];

  const othersBm = SUBJ.filter((o) => o.id !== s.id).map((o) => `<a href="contoh-soalan-${o.slug}.html">Contoh Soalan ${esc(o.short)}</a>`).join(" · ");
  const topicsEn = s.topicsEn || s.topicsBm;

  const html = `<!doctype html>
<html lang="ms">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}" />
<meta name="keywords" content="${esc(keywords)}" />
<link rel="canonical" href="${url}" />
<meta property="og:type" content="article" />
<meta property="og:site_name" content="upkk.cloud" />
<meta property="og:title" content="${esc(`Contoh Soalan UPKK ${s.label} Tahun 5 + Skema Jawapan`)}" />
<meta property="og:description" content="${esc(desc)}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="https://upkk.cloud/og-image.jpg" />
<meta name="twitter:card" content="summary_large_image" />
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>${CSS}</style>
</head>
<body>
<main>
<p><a href="https://upkk.cloud/">← upkk.cloud</a></p>
<div class="langbar"><button id="btn-ms" aria-pressed="true">BM</button> <button id="btn-en" aria-pressed="false">EN</button></div>
<div id="lang-ms">
<p class="kicker">CONTOH SOALAN UPKK · KOD ${s.code} · TAHUN 5</p>
<h1>Contoh Soalan UPKK ${esc(s.label)} Tahun 5 + Skema Jawapan</h1>
<p>${esc(s.introBm)}</p>
<p><b>Jadual 2026:</b> ${esc(s.examBm)}</p>
<h2>Topik utama ${esc(s.short)}</h2>
<ul>
${s.topicsBm.map((t) => `<li>${esc(t)}</li>`).join("\n")}
</ul>
<h2>10 contoh soalan ${esc(s.short)} + skema jawapan</h2>
<p>Cuba jawab dahulu sebelum melihat skema. Setiap soalan disertakan penerangan ringkas supaya anak faham sebab jawapan itu betul, bukan sekadar menghafal.</p>
${qs.map((q, i) => questionHtml(q, i + 1, s, false)).join("\n")}
<h2>Latih ${s.count} soalan ${esc(s.short)} dalam Game Jawi</h2>
<p>Sepuluh soalan di atas hanyalah sebahagian kecil. Bank upkk.cloud mempunyai ${s.count} soalan ${esc(s.short)} dan 684 soalan keseluruhan 9 subjek, dengan penerangan setiap jawapan, Laporan Ibu Bapa yang menunjukkan topik lemah, dan simulasi kertas penuh 75 minit, 70 markah mengikut format JAKIM.</p>
<a class="cta" href="game.html">Latih 684 soalan dalam Game Jawi</a>
<a class="cta2" href="https://my.upkk.cloud/?r=register">Daftar — 30 hari percuma</a>
<p><a href="${s.nota}.html">Baca Nota Pantas ${esc(s.label)} (5 minit) →</a></p>
<h2>Soalan lazim</h2>
${faqBm.map((f) => `<h3>${esc(f.q)}</h3>\n<p>${esc(f.a)}</p>`).join("\n")}
<p class="note">Soalan di halaman ini ialah contoh latihan mengikut silibus KAFA Tahun 5, bukan soalan peperiksaan sebenar. upkk.cloud ialah bahan persediaan bebas dan tidak berkaitan dengan JAKIM. Kandungan agama disemak berperingkat oleh penasihat ustaz/ustazah.</p>
<p class="subjlinks">Contoh soalan subjek lain: ${othersBm}</p>
<p><a href="${s.nota}.html">Nota Pantas ${esc(s.label)}</a> · <a href="format-upkk.html">Format UPKK</a> · <a href="jadual-upkk-2026.html">Jadual UPKK 2026</a> · <a href="game.html">Latihan UPKK online</a></p>
</div>
<div id="lang-en" hidden>
<p class="kicker">UPKK SAMPLE QUESTIONS · CODE ${s.code} · YEAR 5</p>
<h1>UPKK ${esc(s.labelEn)} Sample Questions — Year 5 + Answer Scheme</h1>
<p>${esc(s.introEn)}</p>
<p><b>2026 schedule:</b> ${esc(s.examEn)}</p>
<h2>Main ${esc(s.short)} topics</h2>
<ul>
${topicsEn.map((t) => `<li>${esc(t)}</li>`).join("\n")}
</ul>
<h2>10 ${esc(s.short)} sample questions + answer scheme</h2>
<p>Questions and explanations are shown in Bahasa Melayu, the language of the UPKK paper. Try answering before reading the scheme — each question includes a short explanation of why the answer is correct.</p>
${qs.map((q, i) => questionHtml(q, i + 1, s, true)).join("\n")}
<h2>Practise ${s.count} ${esc(s.short)} questions in Game Jawi</h2>
<p>These ten questions are only a small sample. The upkk.cloud bank holds ${s.count} ${esc(s.short)} questions and 684 across all 9 subjects, with an explanation for every answer, a Parent Report that highlights weak topics, and a full 75-minute, 70-mark simulation in the JAKIM format.</p>
<a class="cta" href="game.html">Practise 684 questions in Game Jawi</a>
<a class="cta2" href="https://my.upkk.cloud/?r=register">Register — 30 free days</a>
<p><a href="${s.nota}.html">Read the ${esc(s.labelEn)} Quick Notes (5 minutes) →</a></p>
<h2>Frequently asked questions</h2>
${faqEn.map((f) => `<h3>${esc(f.q)}</h3>\n<p>${esc(f.a)}</p>`).join("\n")}
<p class="note">The questions on this page are practice samples following the Year 5 KAFA syllabus, not real exam questions. upkk.cloud is independent practice material and is not affiliated with JAKIM. Religious content is reviewed in stages by ustaz/ustazah advisors.</p>
<p class="subjlinks">Sample questions for other subjects: ${othersBm}</p>
<p><a href="${s.nota}.html">${esc(s.labelEn)} Quick Notes</a> · <a href="format-upkk.html">UPKK Format</a> · <a href="jadual-upkk-2026.html">UPKK 2026 Schedule</a> · <a href="game.html">Online UPKK Practice</a></p>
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
  writeFileSync(join(root, "landing", file), html);
  const kinds = qs.map((q) => q[1]).join(",");
  console.log("wrote", file, html.length, "bytes | kinds:", kinds);
}
