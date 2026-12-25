// Kampung Jawi v1.9.0 logic test: bun tests/v190-kampung.mjs
import {
  KAMPUNG_SPOTS, PRESET_CHAT, applyDam, congkakWinner, damMoves, fishingScore,
  freshCongkak, freshDam, kampungReward, karomScore, normalizeKampung, sowCongkak,
} from "../src/kampung-data.ts";
import { NPCS, freshDunia, normalizeDunia } from "../src/dunia-data.ts";
let pass = 0, fail = 0;
const check = (n, c) => { console.log(`${c ? "PASS" : "FAIL"} ${n}`); c ? pass++ : fail++; };

check("8 tempat kampung", KAMPUNG_SPOTS.length === 8);
check("semua mini-game diminta ada", ["congkak","dam","karom","pancing","wau","nasi","pasar","adab"].every((id) => KAMPUNG_SPOTS.some((s) => s.id === id)));
check("chat preset sahaja", PRESET_CHAT.length >= 6 && PRESET_CHAT.every((x) => x.length < 40));
check("NPC kampung baharu", NPCS.some((n) => n.id === "paklong") && NPCS.some((n) => n.id === "makcik"));

const c0 = freshCongkak();
check("congkak mula 98 buah", c0.reduce((a,b)=>a+b,0) === 98);
const c1 = sowCongkak(c0, 0);
check("congkak tabur kekal jumlah", c1.board.reduce((a,b)=>a+b,0) === 98 && c1.board[7] === 1);
const capBoard = [1,0,0,0,0,0,0,0, 0,0,0,0,0,5,0,0];
const cap = sowCongkak(capBoard, 0);
check("congkak tangkap lawan", cap.captured === 6 && cap.board[7] === 6);
check("congkak pemenang", congkakWinner([0,0,0,0,0,0,0,60,0,0,0,0,0,0,0,38]) === "player");

const d0 = freshDam();
check("dam 12 lawan 12", d0.filter((v)=>v===1).length === 12 && d0.filter((v)=>v===2).length === 12);
check("dam gerakan pembuka", damMoves(d0, 1).length === 7);
const dCap = Array(64).fill(0); dCap[5*8+2]=1; dCap[4*8+3]=2;
const dm = damMoves(dCap, 1);
check("dam makan wajib", dm.length === 1 && dm[0].capture === 4*8+3);
check("dam makan buang buah", applyDam(dCap, dm[0]).filter(Boolean).length === 1);

check("karom tepat skor tinggi", karomScore(72, 50) === 30 && karomScore(10, 5) === 0);
check("pancing zon tengah", fishingScore(50) === 30 && fishingScore(5) === 0);

const k = normalizeKampung({ plays: { congkak: 2, jahat: 99 }, rewardsToday: 3, rewardDate: "2026-12-25" });
check("normalize buang id asing", k.plays.congkak === 2 && !("jahat" in k.plays));
check("anti-leka ganjaran cap 3", kampungReward(k, "2026-12-25", 50).coins === 0);
check("ganjaran hari baharu reset", kampungReward(k, "2026-12-26", 50).coins === 15);
check("dunia fresh ada kampung", !!freshDunia().kampung);
check("dunia lama normalize kampung", !!normalizeDunia({}).kampung);

console.log(`\n${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
