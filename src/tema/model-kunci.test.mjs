// Uji unit geometri: jalankan sesudah transpile ringkas (lihat 05) atau via tsx.
import {tumpukan, profilY, geserDari, palangDari, daunBoleh, PIN_X} from './model-kunci.ts';
const ok=(n,c)=>{console.log((c?'LULOS':'GAGAL')+' '+n); if(!c) process.exitCode=1;};
const benar=tumpukan('benar',0), salah=tumpukan('salah',0), tanpa=tumpukan(null,0);
ok('kunci benar: lima celah tepat y=0', benar.every(p=>Math.abs(p.celahY)<1e-9));
ok('kunci benar: tak ada pin melintasi batas', benar.every(p=>p.celahY<=1e-9 && p.celahY>=-1e-9));
ok('kunci salah: hanya tumpukan 4 menjembatani', salah.filter(p=>p.celahY<-0.01).length===1 && Math.abs(salah[3].celahY+0.16)<1e-9 && Math.abs(salah[3].atasY-0.22)<1e-9);
ok('kunci salah: empat celah lain di y=0', salah.every((p,i)=>i===3||Math.abs(p.celahY)<1e-9));
ok('tanpa kunci: semua pin atas melintasi y=0', tanpa.every(p=>p.celahY<0 && p.atasY>0));
let tembus=false, melayang=false, naik=new Set();
for(const j of ['benar','salah']) for(let s=0;s<=400;s++){ const g=geserDari(s/400);
  tumpukan(j,g).forEach((p,i)=>{ const y=profilY(j,PIN_X[i]-g);
    if(y!==null && p.bawahY < y-1e-9) tembus=true;
    if(y!==null && y>-0.66 && p.bawahY > y+0.14) melayang=true;
    if(p.bawahY>-0.30) naik.add(j+i); });}
ok('meluncur: pin tidak pernah menembus bilah', !tembus);
ok('meluncur: pin tidak melayang di atas gerigi', !melayang);
ok('meluncur: semua tumpukan pernah terangkat ke puncak', naik.size>=9);
ok('palang tertarik penuh sebelum daun boleh bergerak', !daunBoleh(palangDari(0.7)) && daunBoleh(palangDari(0.85)));
console.log('benar celah',benar.map(p=>+p.celahY.toFixed(3)),'salah',salah.map(p=>+p.celahY.toFixed(3)),'tanpa',tanpa.map(p=>+p.celahY.toFixed(3)));
