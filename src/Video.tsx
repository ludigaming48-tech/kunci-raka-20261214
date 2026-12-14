// VIDEO 10 — "Lima Celah di Satu Garis" (nomor 5, 14 Des 2026).
// Silinder pin-tumbler dari satu model terhitung (tema/model-kunci.ts, uji unit 9/9),
// enam konfigurasi dunia, 14 take, dissolve 3-6 frame kedua sisi bergerak,
// timing dari suara H nyata. Raka cutout 2D datar di dunia 3D (mesin finn-x v2 balon).
import '@fontsource/archivo-black/400.css';
import React, {useEffect, useMemo, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Character, type ActName, type PersonP} from './engine/chars/rig';
import type {Expr} from './engine/chars/charparts';
import {CAPS, TAKES, TOTAL} from './timing';
import {geserDari, profilTitik, tumpukan, type JenisKunci} from './tema/model-kunci';

export {TOTAL};
type V3 = [number, number, number];
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sm = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
const l3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const INK = '#241a20';
function seg(t: number, ks: [number, number][]): number {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0])
    return lerp(ks[i - 1][1], ks[i][1], sm((t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0])));
  return ks[ks.length - 1][1];
}
function pts(t: number, ks: [number, V3][]): V3 {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0])
    return l3(ks[i - 1][1], ks[i][1], sm((t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0])));
  return ks[ks.length - 1][1];
}
const denyut = (t: number, a: number, b: number, r = 0.15) => sm(cl((t - a) / r)) * (1 - sm(cl((t - b) / r)));
// ekspresi+aksi per beat dengan cross-fade 7 frame (tanpa pop)
function peran(t: number, beats: [number, ActName, Expr][]): Pick<PersonP, 'act' | 'expr' | 'from' | 'k' | 'lf'> {
  let i = 0; while (i + 1 < beats.length && beats[i + 1][0] <= t) i++;
  const [a, act, expr] = beats[i], prev = i > 0 ? beats[i - 1] : null;
  return {act, expr, lf: Math.round((t - a) * 30), from: prev ? {act: prev[1], expr: prev[2]} : undefined,
    k: prev ? cl((t - a) * 30 / 7) : 1};
}

// ---------- tekstur kanvas ----------
const texCache = new Map<string, THREE.Texture>();
function makeTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  let t = texCache.get(key); if (t) return t;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  texCache.set(key, t); return t;
}
const grain = (g: CanvasRenderingContext2D, w: number, h: number, n: number, col: string, a = 0.06) => {
  for (let i = 0; i < n; i++) { g.fillStyle = col; g.globalAlpha = a * (0.4 + rnd(i * 3));
    g.beginPath(); g.ellipse(rnd(i) * w, rnd(i * 7) * h, 14 + rnd(i * 11) * 60, 6 + rnd(i * 13) * 22, rnd(i) * 3, 0, 7); g.fill(); }
  g.globalAlpha = 1;
};
const plesterTex = (base = '#e8d7b4', key = 'plester') => makeTex(key, 512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  grain(g, 512, 512, 70, '#c8ab7c', 0.10); grain(g, 512, 512, 40, '#fff2d8', 0.12);
});
const pintuTex = () => makeTex('pintu', 512, 1024, (g) => {
  g.fillStyle = '#175e5a'; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 46; i++) { g.strokeStyle = i % 3 ? 'rgba(8,40,38,0.28)' : 'rgba(70,150,140,0.20)';
    g.lineWidth = 2 + rnd(i) * 3; g.beginPath(); const x = rnd(i * 3) * 512; g.moveTo(x, 0);
    g.bezierCurveTo(x + 10, 340, x - 10, 680, x + 4, 1024); g.stroke(); }
  const panel = (x: number, y: number, w: number, h: number) => {
    g.fillStyle = '#0f4744'; g.beginPath(); g.roundRect(x, y, w, h, 14); g.fill();
    g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
    g.fillStyle = '#1c6a64'; g.beginPath(); g.roundRect(x + 22, y + 22, w - 44, h - 44, 10); g.fill();
    g.lineWidth = 5; g.strokeStyle = 'rgba(36,26,32,0.75)'; g.stroke();
    g.strokeStyle = 'rgba(150,220,205,0.5)'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(x + 26, y + h - 26); g.lineTo(x + 26, y + 26); g.lineTo(x + w - 26, y + 26); g.stroke();
  };
  panel(52, 48, 182, 400); panel(278, 48, 182, 400); panel(52, 510, 182, 440); panel(278, 510, 182, 440);
  g.strokeStyle = INK; g.lineWidth = 12; g.strokeRect(6, 6, 500, 1012);
});
const ubinTex = () => makeTex('ubin', 512, 512, (g) => {
  g.fillStyle = '#8d7a5e'; g.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) {
    g.fillStyle = ['#cbb894', '#c2ac84', '#d4c09c'][Math.floor(rnd(r * 9 + i) * 3)];
    g.fillRect(i * 128 + 5, r * 128 + 5, 118, 118); }
  grain(g, 512, 512, 50, '#9a825f', 0.12);
});
const bataLumpurTex = () => makeTex('lumpur', 512, 512, (g) => {
  g.fillStyle = '#a87f4e'; g.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 7; r++) for (let i = -1; i < 4; i++) {
    g.fillStyle = ['#c9a06c', '#bf945c', '#d2aa76'][Math.floor(rnd(r * 9 + i) * 3)];
    g.beginPath(); g.roundRect(i * 170 + (r % 2) * 85 + 5, r * 74 + 5, 160, 64, 10); g.fill(); }
  grain(g, 512, 512, 60, '#8a683c', 0.12);
});
const kayuTex = (key = 'kayu', base = '#8a653f') => makeTex(key, 512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 42; i++) { g.strokeStyle = i % 3 ? 'rgba(70,45,24,0.38)' : 'rgba(190,150,95,0.42)';
    g.lineWidth = 2 + rnd(i) * 4; g.beginPath(); const x = rnd(i * 3) * 512; g.moveTo(x, 0);
    g.bezierCurveTo(x + 14, 170, x - 14, 340, x + 6, 512); g.stroke(); }
  for (let i = 0; i < 5; i++) { const x = 60 + rnd(i * 7) * 400, y = 60 + rnd(i * 11) * 400;
    g.strokeStyle = 'rgba(60,38,20,0.55)'; g.lineWidth = 4;
    g.beginPath(); g.ellipse(x, y, 12, 20, 0.2, 0, 7); g.stroke();
    g.beginPath(); g.ellipse(x, y, 5, 9, 0.2, 0, 7); g.stroke(); }
});
const papanKayuTex = () => makeTex('papan', 512, 512, (g) => {
  for (let i = 0; i < 5; i++) { g.fillStyle = ['#7a5230', '#835a34', '#724c2c'][i % 3]; g.fillRect(i * 103, 0, 103, 512); }
  for (let i = 0; i < 60; i++) { g.strokeStyle = i % 3 ? 'rgba(50,32,16,0.4)' : 'rgba(180,140,90,0.35)';
    g.lineWidth = 2 + rnd(i) * 3; g.beginPath(); const x = rnd(i * 3) * 512; g.moveTo(x, 0);
    g.bezierCurveTo(x + 8, 170, x - 8, 340, x + 4, 512); g.stroke(); }
  g.fillStyle = INK; for (let i = 0; i <= 5; i++) g.fillRect(i * 103 - 4, 0, 8, 512);
});
const kertas1861Tex = () => makeTex('kertas1861', 640, 800, (g) => {
  g.fillStyle = '#f3e6c8'; g.fillRect(0, 0, 640, 800); grain(g, 640, 800, 40, '#d8c096', 0.14);
  g.strokeStyle = '#4a3a28'; g.lineWidth = 6; g.strokeRect(24, 24, 592, 752);
  g.fillStyle = '#33261a'; g.textAlign = 'center';
  g.font = '900 150px "Archivo Black", sans-serif'; g.fillText('1861', 320, 190);
  g.lineWidth = 7; g.strokeStyle = '#33261a'; g.lineJoin = 'round';
  // gambar garis silinder: badan, menara pin, lima pin, kunci bergerigi
  g.strokeRect(110, 400, 420, 150); g.strokeRect(170, 270, 300, 130);
  g.beginPath(); g.moveTo(110, 400); g.lineTo(530, 400); g.stroke();
  const floors = [470, 445, 485, 452, 478];
  floors.forEach((fy, i) => { const x = 205 + i * 62;
    g.strokeRect(x - 13, fy, 26, 400 - fy + 0); g.strokeRect(x - 13, 330, 26, 70);
    g.beginPath(); for (let k = 0; k <= 6; k++) g.lineTo(x + (k % 2 ? 13 : -13), 282 + k * 8); g.stroke(); });
  g.beginPath(); g.moveTo(70, 505); g.lineTo(150, 505);
  floors.forEach((fy, i) => { const x = 205 + i * 62; g.lineTo(x - 22, 430); g.lineTo(x - 12, fy); g.lineTo(x + 12, fy); g.lineTo(x + 24, 430); });
  g.lineTo(520, 505); g.lineTo(520, 540); g.lineTo(70, 540); g.closePath(); g.stroke();
  g.beginPath(); g.arc(72, 500, 42, 0, 7); g.stroke(); g.beginPath(); g.arc(72, 500, 18, 0, 7); g.stroke();
  g.beginPath(); g.arc(320, 680, 62, 0, 7); g.stroke();
  g.beginPath(); g.arc(320, 680, 40, 0, 7); g.stroke(); g.fillRect(314, 660, 12, 62);
});
const karpetTex = () => makeTex('karpet', 512, 512, (g) => {
  g.fillStyle = '#9a4034'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = INK; g.lineWidth = 14; g.strokeRect(10, 10, 492, 492);
  g.strokeStyle = '#dcb26a'; g.lineWidth = 7; g.strokeRect(44, 44, 424, 424);
  g.fillStyle = 'rgba(220,178,106,0.75)';
  for (let i = 0; i < 8; i++) for (const [x, y] of [[70 + i * 54, 70], [70 + i * 54, 442], [70, 70 + i * 54], [442, 70 + i * 54]]) {
    g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillRect(-11, -11, 22, 22); g.restore(); }
  grain(g, 512, 512, 60, '#6e2a22', 0.14);
});
const lantaiKayuTex = () => makeTex('lantai', 512, 512, (g) => {
  for (let i = 0; i < 6; i++) { g.fillStyle = ['#a87c4e', '#9c7145', '#b18455'][i % 3]; g.fillRect(0, i * 86, 512, 86); }
  for (let i = 0; i < 70; i++) { g.strokeStyle = 'rgba(90,60,32,0.35)'; g.lineWidth = 2;
    g.beginPath(); const y = rnd(i * 3) * 512; g.moveTo(0, y); g.bezierCurveTo(170, y + 6, 340, y - 6, 512, y + 3); g.stroke(); }
  g.fillStyle = 'rgba(36,26,32,0.85)'; for (let i = 0; i <= 6; i++) g.fillRect(0, i * 86 - 3, 512, 6);
});

const bataTex = (key='bata', pal=['#9c4a34','#a8563a','#8f4230','#b06040','#94503a']) => makeTex(key,1024,1024,(g)=>{
  g.fillStyle='#5d4a3e'; g.fillRect(0,0,1024,1024);
  for(let r=0;r<14;r++) for(let i=-1;i<5;i++){ const x=i*256+(r%2)*128+6,y=r*74+6,w=244,h=62;
    g.fillStyle=pal[Math.floor(rnd(r*17+i*3)*pal.length)]; g.beginPath(); g.roundRect(x,y,w,h,9); g.fill();
    g.fillStyle='rgba(255,205,160,0.35)'; g.fillRect(x+6,y+4,w-12,7);
    g.fillStyle='rgba(40,16,10,0.38)'; g.fillRect(x+6,y+h-10,w-12,7);
    for(let k=0;k<26;k++){ g.fillStyle=k%3?'rgba(60,24,14,0.25)':'rgba(255,190,140,0.22)';
      g.beginPath(); g.ellipse(x+rnd(r*99+i*7+k)*w,y+rnd(k*13+r)*h,3+rnd(k)*9,2+rnd(k*3)*4,0,0,7); g.fill(); }
    if(rnd(r*31+i)>0.72){ g.strokeStyle='rgba(45,20,12,0.5)'; g.lineWidth=3; g.beginPath();
      let cx=x+40+rnd(r+i)*160; g.moveTo(cx,y+4); for(let k=1;k<5;k++) g.lineTo(cx+(rnd(k+r)-0.5)*36,y+k*14); g.stroke(); } }
  grain(g,1024,1024,60,'#3a2418',0.10); grain(g,1024,1024,36,'#ffdcb0',0.07);});
const batuTex = () => makeTex('batu',1024,1024,(g)=>{
  g.fillStyle='#4e463e'; g.fillRect(0,0,1024,1024);
  for(let r=0;r<8;r++) for(let i=-1;i<6;i++){ const x=i*190+(r%2)*95+8,y=r*132+8,w=174,h=116;
    g.fillStyle=['#8d8272','#9a8d78','#7e7468','#a3947c','#867a6a'][Math.floor(rnd(r*13+i*5)*5)];
    g.beginPath(); g.roundRect(x,y,w,h,42); g.fill();
    g.fillStyle='rgba(255,240,210,0.30)'; g.beginPath(); g.roundRect(x+12,y+8,w-24,26,20); g.fill();
    g.fillStyle='rgba(30,24,18,0.30)'; g.beginPath(); g.roundRect(x+12,y+h-26,w-24,20,16); g.fill();
    for(let k=0;k<18;k++){ g.fillStyle='rgba(50,42,32,0.22)'; g.beginPath();
      g.ellipse(x+rnd(k*7+r)*w,y+rnd(k*11+i)*h,4+rnd(k)*8,3,0,0,7); g.fill(); } }});
const kuninganTex = (key='kuningan', base='#c9973f') => { const t=makeTex(key,1024,512,(g)=>{
  const gr=g.createLinearGradient(0,0,0,512); gr.addColorStop(0,'#e8c476'); gr.addColorStop(0.35,base);
  gr.addColorStop(0.72,'#a87a30'); gr.addColorStop(1,'#d9b264'); g.fillStyle=gr; g.fillRect(0,0,1024,512);
  for(let i=0;i<420;i++){ g.strokeStyle=i%3?'rgba(120,82,26,0.20)':'rgba(255,236,180,0.28)'; g.lineWidth=1+rnd(i)*2;
    const y=rnd(i*3)*512; g.beginPath(); g.moveTo(rnd(i*7)*300,y); g.lineTo(500+rnd(i*11)*524,y+(rnd(i)-0.5)*8); g.stroke(); }
  grain(g,1024,512,46,'#6e5a26',0.13); grain(g,1024,512,20,'#4f6a5a',0.08);
  for(let i=0;i<26;i++){ g.strokeStyle='rgba(255,244,200,0.55)'; g.lineWidth=2; const x=rnd(i*13)*1024,y=rnd(i*17)*512;
    g.beginPath(); g.moveTo(x,y); g.lineTo(x+30+rnd(i)*90,y+(rnd(i*3)-0.5)*30); g.stroke(); }});
  t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; };
const hieroTex = () => makeTex('hiero',512,1024,(g)=>{
  g.fillStyle='#c8a06a'; g.fillRect(0,0,512,1024); grain(g,512,1024,70,'#9a7444',0.14); grain(g,512,1024,40,'#eed2a0',0.12);
  g.strokeStyle='rgba(110,80,44,0.7)'; g.lineWidth=5;
  for(let r=0;r<=6;r++){ g.beginPath(); g.moveTo(0,r*172); g.lineTo(512,r*172); g.stroke(); }
  const cols=['#175e5a','#9c3a26','#1d4e7a','#c9973f','#5a2d4a'];
  for(let r=0;r<12;r++) for(let i=0;i<4;i++){ const x=64+i*128,y=44+r*86,c=cols[Math.floor(rnd(r*7+i)*5)];
    g.strokeStyle=c; g.fillStyle=c; g.lineWidth=6; const k=Math.floor(rnd(r*19+i*3)*6);
    if(k===0){ g.beginPath(); g.arc(x,y,22,0,7); g.stroke(); g.beginPath(); g.arc(x,y,7,0,7); g.fill(); }
    else if(k===1){ g.beginPath(); g.ellipse(x,y,30,14,0,0,7); g.stroke(); g.beginPath(); g.arc(x,y,8,0,7); g.fill();
      g.beginPath(); g.moveTo(x-8,y+14); g.lineTo(x-8,y+34); g.stroke(); }
    else if(k===2){ for(let j=0;j<3;j++){ g.beginPath(); for(let q=0;q<=6;q++) g.lineTo(x-30+q*10,y-14+j*14+(q%2?7:-7)); g.stroke(); } }
    else if(k===3){ g.beginPath(); g.moveTo(x-26,y+24); g.quadraticCurveTo(x,y-34,x+28,y+6); g.quadraticCurveTo(x+6,y+18,x-26,y+24); g.stroke();
      g.beginPath(); g.moveTo(x-4,y+16); g.lineTo(x-4,y+34); g.moveTo(x+12,y+14); g.lineTo(x+12,y+34); g.stroke(); }
    else if(k===4){ g.beginPath(); g.ellipse(x,y-14,13,18,0,0,7); g.stroke(); g.beginPath(); g.moveTo(x,y+4); g.lineTo(x,y+34);
      g.moveTo(x-20,y+10); g.lineTo(x+20,y+10); g.stroke(); }
    else { g.beginPath(); g.moveTo(x,y+32); g.lineTo(x,y-6); g.stroke();
      for(let j=-2;j<=2;j++){ g.beginPath(); g.moveTo(x,y-4); g.quadraticCurveTo(x+j*14,y-30,x+j*17,y-12); g.stroke(); } } }});
const wallpaperTex = () => makeTex('wallpaper',512,512,(g)=>{
  g.fillStyle='#275e5c'; g.fillRect(0,0,512,512);
  for(let i=0;i<8;i++){ g.fillStyle=i%2?'rgba(255,230,180,0.06)':'rgba(0,0,0,0.10)'; g.fillRect(i*64,0,32,512); }
  g.strokeStyle='rgba(220,178,106,0.55)'; g.lineWidth=3;
  for(let r=0;r<4;r++) for(let i=0;i<4;i++){ const x=64+i*128+(r%2)*64,y=64+r*128;
    g.beginPath(); g.moveTo(x,y-36); g.quadraticCurveTo(x+30,y,x,y+36); g.quadraticCurveTo(x-30,y,x,y-36); g.stroke();
    g.beginPath(); g.arc(x,y,8,0,7); g.stroke(); }
  grain(g,512,512,30,'#123a38',0.12);});
const pasirTex = () => makeTex('pasir',512,512,(g)=>{
  g.fillStyle='#dcbd8a'; g.fillRect(0,0,512,512); grain(g,512,512,80,'#b8945e',0.16); grain(g,512,512,50,'#f4dcac',0.16);
  for(let i=0;i<300;i++){ g.fillStyle=i%3?'rgba(140,105,60,0.4)':'rgba(255,240,200,0.5)';
    g.fillRect(rnd(i*3)*512,rnd(i*7)*512,3,3); }});
const kanopiTex = () => makeTex('kanopi',512,256,(g)=>{
  for(let i=0;i<10;i++){ g.fillStyle=i%2?'#f0e2c4':'#b0402e'; g.fillRect(i*52,0,52,256);
    g.fillStyle='rgba(0,0,0,0.16)'; g.fillRect(i*52+40,0,12,256); }
  grain(g,512,256,24,'#6e4a2a',0.10);});

// ---------- primitif + ink ----------
const M: React.FC<{c?: string; map?: THREE.Texture; flat?: boolean; side?: THREE.Side; rough?: number}> =
  ({c = '#ffffff', map, flat, side, rough = 1}) => <meshStandardMaterial color={c} map={map} flatShading={flat} side={side} roughness={rough} metalness={0} />;
const Box: React.FC<{p: V3; s: V3; c?: string; map?: THREE.Texture; r?: V3; noCast?: boolean; rough?: number}> = ({p, s, c, map, r, noCast, rough}) => (
  <mesh position={p} rotation={r} castShadow={!noCast} receiveShadow><boxGeometry args={s} /><M c={c} map={map} rough={rough} /></mesh>);
const Cyl: React.FC<{p: V3; rt: number; rb?: number; h: number; c?: string; map?: THREE.Texture; r?: V3; seg?: number; open?: boolean; side?: THREE.Side; rough?: number}> =
  ({p, rt, rb, h, c, map, r, seg = 24, open, side, rough}) => (
    <mesh position={p} rotation={r} castShadow receiveShadow><cylinderGeometry args={[rt, rb ?? rt, h, seg, 1, open]} /><M c={c} map={map} side={side} rough={rough} /></mesh>);
const Rod: React.FC<{a: V3; b: V3; r: number; c: string}> = ({a, b, r, c}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length() || 0.001;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return <mesh position={A.clone().add(B).multiplyScalar(0.5)} quaternion={q} castShadow>
    <cylinderGeometry args={[r, r, len, 8]} /><M c={c} /></mesh>;
};
const geomCache = new Map<string, THREE.BufferGeometry>();
function rrGeom(w: number, h: number, r: number, depth: number) {
  const key = `rr${w},${h},${r},${depth}`; let g = geomCache.get(key); if (g) return g;
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  g = new THREE.ExtrudeGeometry(s, {depth, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 10});
  g.translate(0, 0, -depth / 2); geomCache.set(key, g); return g;
}
/** Panel membulat berink: cangkang ink sedikit lebih besar di belakang + bidang warna. */
const Panel: React.FC<{p: V3; w: number; h: number; r?: number; d?: number; c: string; ink?: number; rough?: number; rot?: V3; map?: THREE.Texture}> =
  ({p, w, h, r = 0.06, d = 0.12, c, ink = 0.035, rough = 0.9, rot, map}) => (
    <group position={p} rotation={rot}>
      {ink > 0 && <mesh position={[0, 0, -0.018]} geometry={rrGeom(w + ink * 2, h + ink * 2, r + ink, d * 0.9)}>
        <meshBasicMaterial color={INK} /></mesh>}
      <mesh geometry={rrGeom(w, h, r, d)} castShadow receiveShadow><M c={map ? '#ffffff' : c} map={map} rough={rough} /></mesh>
    </group>);
const Cakram: React.FC<{p: V3; r: number; d?: number; c: string; ink?: boolean; rough?: number; sy?: number}> =
  ({p, r, d = 0.08, c, ink = true, rough = 0.55, sy = 1}) => (
    <group position={p} scale={[1, sy, 1]}>
      {ink && <mesh position={[0, 0, -0.015]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[r * 1.09, r * 1.09, d * 0.9, 32]} /><meshBasicMaterial color={INK} /></mesh>}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow><cylinderGeometry args={[r, r, d, 32]} /><M c={c} rough={rough} /></mesh>
    </group>);
const Tinju: React.FC<{p: V3; r?: number}> = ({p, r = 0.052}) => (
  <mesh position={p} castShadow><sphereGeometry args={[r, 14, 10]} /><M c="#3a2a2c" /></mesh>);
const Sky = () => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: {},
    vertexShader: 'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec3 v; void main(){
      float h = normalize(v).y;
      vec3 top = vec3(0.110,0.322,0.737); vec3 mid = vec3(0.184,0.443,0.847);
      vec3 hor = vec3(0.318,0.569,0.890); vec3 haze = vec3(0.494,0.604,0.741);
      vec3 c = h > 0.16 ? mix(mid, top, smoothstep(0.16,0.62,h)) : mix(hor, mid, smoothstep(-0.02,0.16,h));
      c = mix(haze, c, smoothstep(-0.015, 0.055, h));
      gl_FragColor = vec4(c,1.0); }`,
  }), []);
  return <mesh material={mat} renderOrder={-10}><sphereGeometry args={[160, 32, 16]} /></mesh>;
};
const Cloud: React.FC<{p: V3; s: number}> = ({p, s}) => (
  <group position={p} scale={s}>
    {([[0, 0, 0, 1.7], [1.4, -0.14, 0, 1.15], [-1.4, -0.16, 0, 1.1], [0.5, 0.3, 0, 1.05]] as number[][]).map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} scale={[1, 0.40, 0.55]}><sphereGeometry args={[r, 20, 14]} />
        <meshStandardMaterial color="#f4f6f2" roughness={1} /></mesh>))}
  </group>);

// ---------- silinder belah + kunci (membaca model, tanpa animasi sendiri) ----------
const KUNINGAN = '#c99a4a', KUNINGAN_TUA = '#b98a3e', POTONG = '#dcb26a', INTI_C = '#e3c07c';
const RONGGA = '#5c422a', BAJA = '#7d8a96', NIKEL = '#aebac6';
function bilahGeom(j: JenisKunci) {
  const key = 'bilah' + j; let g = geomCache.get(key); if (g) return g;
  const p = profilTitik(j), s = new THREE.Shape();
  s.moveTo(p[0][0], -0.84); s.lineTo(p[0][0], p[0][1]);
  p.slice(1).forEach(([x, y]) => s.lineTo(x, y));
  s.lineTo(1.20, -0.84); s.closePath();
  g = new THREE.ExtrudeGeometry(s, {depth: 0.075, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1});
  g.translate(0, 0, -0.037); geomCache.set(key, g); return g;
}
/** Kunci pipih dalam koordinat model: mentok di geser 0, kepala di x -1,72. */
const Kunci: React.FC<{j: JenisKunci; geser: number; dx?: number; dy?: number; rz?: number; z?: number}> =
  ({j, geser, dx = 0, dy = 0, rz = 0, z = 0.24}) => (
    <group position={[-1.76 + geser + dx, -0.54 + dy, z]} rotation={[0, 0, rz]}><group position={[1.76, 0.54, 0]}>
      <mesh position={[0, 0, -0.02]} scale={[1.012, 1.10, 1]} geometry={bilahGeom(j)}><meshBasicMaterial color={INK} /></mesh>
      <mesh geometry={bilahGeom(j)} castShadow receiveShadow><M c={NIKEL} rough={0.32} /></mesh>
      {/* alur bilah + kilau logam lebar */}
      <Box p={[-0.05, -0.72, 0.045]} s={[2.3, 0.045, 0.012]} c="#9aa6b2" noCast />
      <Box p={[-0.05, -0.66, 0.045]} s={[2.3, 0.02, 0.012]} c="#ffffff" noCast />
      {/* bahu + kepala: kunci benar oranye kusam, salah nikel polos */}
      <Panel p={[-1.40, -0.54, 0]} w={0.14} h={0.78} r={0.05} d={0.10} c={j === 'benar' ? '#c96a28' : '#c3ccd4'} rough={0.4} />
      <Panel p={[-1.76, -0.54, 0]} w={0.56} h={0.86} r={0.26} d={0.11} c={j === 'benar' ? '#e07a2e' : '#cfd7de'} rough={0.42} />
      <Cakram p={[-1.76, -0.54, 0.065]} r={0.145} d={0.03} c="#3d2c1e" sy={1.35} />
      <Cakram p={[-1.76, -0.54, 0.085]} r={0.10} d={0.02} c={j === 'benar' ? '#f09a4e' : '#e8edf1'} ink={false} sy={1.35} />
    </group></group>);
function perGeom() {
  let g = geomCache.get('per'); if (g) return g;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 140; i++) { const u = i / 140, a = u * Math.PI * 2 * 6.5;
    pts.push(new THREE.Vector3(Math.cos(a) * 0.056, u, Math.sin(a) * 0.056)); }
  g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 220, 0.0135, 6);
  geomCache.set('per', g); return g;
}
const Pin: React.FC<{x: number; y0: number; y1: number; c: string; z: number; bulat?: boolean}> = ({x, y0, y1, c, z, bulat}) => (
  <group>
    <mesh position={[x, (y0 + y1) / 2, z - 0.016]}><cylinderGeometry args={[0.080, 0.080, Math.max(0.02, y1 - y0 + 0.03), 18]} /><meshBasicMaterial color={INK} /></mesh>
    <mesh position={[x, (y0 + y1) / 2, z]} castShadow><cylinderGeometry args={[0.066, 0.066, Math.max(0.02, y1 - y0), 18]} /><M c={c} rough={0.3} /></mesh>
    {bulat && <mesh position={[x, y0 + 0.01, z]} castShadow><sphereGeometry args={[0.066, 18, 12]} /><M c={c} rough={0.3} /></mesh>}
    {/* pita kilau logam */}
    <Box p={[x - 0.028, (y0 + y1) / 2, z + 0.058]} s={[0.022, Math.max(0.02, y1 - y0 - 0.03), 0.01]} c="#fff6dc" noCast />
  </group>);
export type Mech = {pin: JenisKunci | null; maju: number; putar: number; kilau?: number; sorot?: number;
  kunci?: {j: JenisKunci; geser: number; dx?: number; dy?: number; rz?: number; dalamInti?: boolean} | null;
  kunci2?: {j: JenisKunci; geser: number; dx?: number; dy?: number; rz?: number} | null};
/** Rumah kunci belah terang: menara pin, inti lebih pucat, batas = tepi dua benda di y=0. */
const Silinder: React.FC<{m: Mech; kam?: number}> = ({m, kam}) => {
  const st = tumpukan(m.pin, geserDari(m.maju));
  const k = m.kunci;
  return <group>
    {/* bayangan kontak + badan rumah kunci */}
    <Panel p={[0, -0.62, -0.10]} w={3.02} h={1.44} r={0.34} d={0.34} c={KUNINGAN_TUA} rough={0.38} map={kuninganTex('kuninganTua','#b98a3e')} />
    <Panel p={[0, 0.50, -0.10]} w={2.34} h={1.06} r={0.14} d={0.34} c={KUNINGAN_TUA} rough={0.38} map={kuninganTex('kuninganTua','#b98a3e')} />
    {/* bidang potong lebih terang */}
    <Panel p={[0, -0.62, 0.045]} w={2.86} h={1.30} r={0.30} d={0.06} c={POTONG} ink={0} rough={0.32} map={kuninganTex()} />
    <Panel p={[0, 0.50, 0.045]} w={2.20} h={0.94} r={0.11} d={0.06} c={POTONG} ink={0} rough={0.32} map={kuninganTex()} />
    {/* trim logam + rivet + pelat nama: bahan terbaca, bukan balok rata */}
    <Box p={[0, -1.30, 0.06]} s={[2.92, 0.07, 0.40]} c="#7d5a22" />
    <Box p={[0, 0.06, 0.02]} s={[2.36, 0.06, 0.42]} c="#7d5a22" />
    {[-1.38,-1.05,1.05,1.38].map((x)=>[-1.18,0.86].map((y)=>
      <Cakram key={x+'_'+y} p={[x, y, 0.10]} r={0.045} d={0.035} c="#6e4e1c" />))}
    <Panel p={[1.18, -1.08, 0.10]} w={0.52} h={0.16} r={0.05} d={0.03} c="#5a3f16" ink={0.012} rough={0.3} />
    {[0,1,2].map((i)=><Box key={i} p={[1.18, -1.045-i*0.045, 0.13]} s={[0.38-i*0.07, 0.016, 0.01]} c="#e8c476" noCast />)}
    {/* tutup menara + sekrup */}
    <Box p={[0, 1.005, 0.02]} s={[2.30, 0.09, 0.40]} c="#8a6528" />
    {[-1.02, 1.02].map((x) => <group key={x}>
      <Cakram p={[x, 0.88, 0.10]} r={0.07} d={0.04} c="#8a6528" />
      <Box p={[x, 0.88, 0.13]} s={[0.10, 0.018, 0.012]} c={INK} noCast r={[0, 0, x > 0 ? 0.6 : -0.4]} />
    </group>)}
    {/* ruang pin atas: rongga nyata berlantai belakang */}
    {st.map((p, i) => <Panel key={'r' + i} p={[p.x, 0.45, 0.085]} w={0.20} h={0.92} r={0.08} d={0.04} c={RONGGA} ink={0.018} />)}
    {/* inti berputar sebagai satu badan bersama kunci + pin bawah (sumbu y=-0,55) */}
    <group position={[0, -0.55, 0.10]} rotation={[m.putar, 0, 0]}>
      <group position={[0, 0.55, -0.10]}>
        <Panel p={[0, -0.55, 0.10]} w={2.62} h={1.10} r={0.24} d={0.16} c={INTI_C} ink={0.028} rough={0.30} map={kuninganTex('inti','#dcb26a')} />
        {/* alur kunci gelap hangat */}
        <Panel p={[0.02, -0.55, 0.185]} w={2.56} h={0.70} r={0.10} d={0.03} c={RONGGA} ink={0.014} />
        {st.map((p, i) => <Panel key={'c' + i} p={[p.x, -0.30, 0.19]} w={0.20} h={0.66} r={0.08} d={0.03} c="#6b4c2c" ink={0.012} />)}
        {k && k.dalamInti && <Kunci j={k.j} geser={k.geser} dx={k.dx} dy={k.dy} rz={k.rz} />}
        {st.map((p, i) => <Pin key={'b' + i} x={p.x} y0={p.bawahY} y1={p.celahY} c="#f2c96e" z={0.30} bulat />)}
        {/* muka inti kiri */}
        <Box p={[-1.34, -0.55, 0.10]} s={[0.10, 1.16, 0.34]} c="#c99a4a" />
      </group>
    </group>
    {/* pin atas + per tertinggal tegak di rumah kunci */}
    {st.map((p, i) => <group key={'a' + i}>
      <Pin x={p.x} y0={p.celahY + 0.012} y1={p.atasY} c={BAJA} z={0.30} />
      <mesh position={[p.x, p.atasY + 0.01, 0.30]} scale={[1, Math.max(0.05, p.perAtas - p.atasY - 0.01), 1]} geometry={perGeom()}>
        <M c="#4c565f" rough={0.35} /></mesh>
    </group>)}
    {/* batas inti ditegaskan tepi ink dua benda + kilau celah sesaat */}
    <Box p={[0, 0.004, 0.16]} s={[2.24, 0.022, 0.05]} c={INK} noCast />
    {(m.kilau ?? 0) > 0.02 && st.map((p, i) => (
      <mesh key={'k' + i} position={[p.x, 0, 0.42]} scale={[1.6, 0.55, 1]}>
        <sphereGeometry args={[0.16 * (m.kilau ?? 0) + 0.02, 12, 8]} />
        <meshBasicMaterial color="#ffe9a8" transparent opacity={0.85 * (m.kilau ?? 0)} depthWrite={false} /></mesh>))}
    {(m.sorot ?? -1) >= 0 && <mesh position={[st[m.sorot!].x, 0, 0.44]}>
      <torusGeometry args={[0.17, 0.018, 8, 32]} /><meshBasicMaterial color="#fff0b0" transparent opacity={0.9} /></mesh>}
    {k && !k.dalamInti && <Kunci j={k.j} geser={k.geser} dx={k.dx} dy={k.dy} rz={k.rz} />}
    {m.kunci2 && <Kunci j={m.kunci2.j} geser={m.kunci2.geser} dx={m.kunci2.dx} dy={m.kunci2.dy} rz={m.kunci2.rz} z={0.34} />}
    {kam !== undefined && <group position={[1.62, -0.55, 0.02]} rotation={[0, 0, -m.putar * 0.9]}>
      <Cakram p={[0, 0, 0]} r={0.34} d={0.10} c="#8a6528" />
      <Panel p={[0.30, 0.10, 0.04]} w={0.42} h={0.17} r={0.08} d={0.09} c="#a87c34" />
      <Cakram p={[0, 0, 0.08]} r={0.10} d={0.05} c={RONGGA} />
    </group>}
  </group>;
};

// ---------- set A: jalan + pintu luar ----------
const Jendela: React.FC<{p: V3; w?: number; h?: number; kaca?: string}> = ({p, w = 1.0, h = 1.3, kaca = '#7fa8c8'}) => (
  <group position={p}>
    <Panel p={[0, 0, 0]} w={w + 0.16} h={h + 0.16} r={0.05} d={0.12} c="#f0e2c4" />
    <Panel p={[0, 0, 0.05]} w={w} h={h} r={0.03} d={0.06} c={kaca} ink={0.02} rough={0.25} />
    <mesh position={[-w * 0.18, h * 0.10, 0.095]} rotation={[0, 0, 0.5]}>
      <planeGeometry args={[w * 0.30, h * 0.85]} /><meshBasicMaterial color="#eaf4fb" transparent opacity={0.55} /></mesh>
    <Box p={[0, 0, 0.10]} s={[0.055, h, 0.04]} c="#f0e2c4" />
    <Box p={[0, 0.08, 0.10]} s={[w, 0.055, 0.04]} c="#f0e2c4" />
    <Box p={[0, -h / 2 - 0.12, 0.10]} s={[w + 0.24, 0.09, 0.24]} c="#d8c4a0" />
  </group>);
const Tanaman: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 0.17, 0]} rt={0.20} rb={0.15} h={0.34} c="#b0663f" />
    <Cyl p={[0, 0.36, 0]} rt={0.22} h={0.07} c="#8a4c2c" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => { const a = i / 7 * Math.PI * 2, lean = 0.35 + rnd(i) * 0.4;
      return <group key={i} rotation={[Math.sin(a) * lean, a, Math.cos(a) * lean]}>
        <mesh position={[0, 0.72, 0]} scale={[0.32, 1, 0.10]} castShadow>
          <sphereGeometry args={[0.30, 12, 10]} /><M c={i % 2 ? '#2e6b4a' : '#387a52'} flat /></mesh></group>; })}
  </group>);
// ---------- dekor v2: set hidup berdetail ----------
const LampuGantung: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 0.55, 0]} rt={0.012} h={1.1} c="#2c2118" />
    <Cyl p={[0, 0.06, 0]} rt={0.05} rb={0.24} h={0.20} c="#1d4e4a" open side={THREE.DoubleSide} />
    <mesh position={[0, -0.06, 0]}><sphereGeometry args={[0.085, 16, 12]} />
      <meshBasicMaterial color="#ffe2a0" /></mesh>
    <mesh position={[0, -0.06, 0]}><sphereGeometry args={[0.20, 16, 12]} />
      <meshBasicMaterial color="#ffca6a" transparent opacity={0.20} depthWrite={false} /></mesh>
    <pointLight position={[0, -0.15, 0.2]} intensity={5} distance={6} color="#ffd9a0" />
  </group>);
const KunciKecil: React.FC<{p: V3; c?: string; s?: number; rz?: number}> = ({p, c = '#c9973f', s = 1, rz = 0}) => (
  <group position={p} scale={s} rotation={[0, 0, rz]}>
    <mesh castShadow><torusGeometry args={[0.055, 0.014, 8, 20]} /><M c={c} rough={0.3} /></mesh>
    <Box p={[0, -0.13, 0]} s={[0.028, 0.16, 0.016]} c={c} />
    <Box p={[0.035, -0.18, 0]} s={[0.045, 0.028, 0.016]} c={c} noCast />
    <Box p={[0.030, -0.115, 0]} s={[0.035, 0.024, 0.016]} c={c} noCast />
  </group>);
const Peti: React.FC<{p: V3; s?: number; ry?: number}> = ({p, s = 1, ry = 0}) => (
  <group position={p} scale={s} rotation={[0, ry, 0]}>
    <mesh castShadow receiveShadow><boxGeometry args={[0.72, 0.52, 0.52]} /><M map={papanKayuTex()} /></mesh>
    {[-0.24, 0.24].map((y) => <Box key={y} p={[0, y, 0.27]} s={[0.76, 0.09, 0.03]} map={kayuTex('kayuTua', '#6e4a2a')} />)}
    {[-0.32, 0.32].map((x) => <Box key={x} p={[x, 0, 0.27]} s={[0.09, 0.56, 0.03]} map={kayuTex('kayuTua', '#6e4a2a')} />)}
    <Box p={[0, 0, 0.28]} s={[0.80, 0.08, 0.025]} map={kayuTex('kayuTua', '#6e4a2a')} r={[0, 0, 0.62]} />
  </group>);
const Guci: React.FC<{p: V3; s?: number; c?: string}> = ({p, s = 1, c = '#b0663f'}) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.26, 0]} scale={[1, 1.25, 1]} castShadow receiveShadow>
      <sphereGeometry args={[0.20, 20, 14]} /><M c={c} rough={0.7} /></mesh>
    <Cyl p={[0, 0.56, 0]} rt={0.10} rb={0.07} h={0.14} c={c} />
    <mesh position={[0, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.195, 0.018, 8, 28]} /><M c="#175e5a" /></mesh>
    <mesh position={[0, 0.20, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.19, 0.014, 8, 28]} /><M c="#f0e2c4" /></mesh>
  </group>);
const RakIsi: React.FC<{p: V3; w?: number}> = ({p, w = 1.7}) => (
  <group position={p}>
    {[0, 0.62, 1.24].map((y, r) => <group key={r}>
      <Box p={[0, y, 0]} s={[w, 0.07, 0.36]} map={kayuTex('kayuTua', '#6e4a2a')} />
      {Array.from({length: 6}).map((_, i) => { const x = -w / 2 + 0.18 + i * (w - 0.3) / 5, k = Math.floor(rnd(r * 13 + i * 7) * 4);
        return k === 0 ? <Guci key={i} p={[x, y + 0.04, 0]} s={0.62} c={['#2f6f73', '#b0663f', '#6e2f3a', '#c9973f'][i % 4]} />
          : k === 1 ? <group key={i} position={[x, y + 0.04, 0]}>
              {[0, 1, 2].map((j) => <Box key={j} p={[-0.07 + j * 0.07, 0.17, 0]} s={[0.055, 0.34 - j * 0.04, 0.22]}
                c={['#7a2e2e', '#1d4e7a', '#275e4a', '#c9973f'][(i + j) % 4]} r={[0, 0, j === 2 ? 0.10 : 0]} />)}</group>
          : k === 2 ? <group key={i} position={[x, y + 0.04, 0.02]}>
              <Panel p={[0, 0.15, 0]} w={0.24} h={0.28} r={0.06} d={0.09} c="#4c565f" rough={0.35} />
              <mesh position={[0, 0.34, 0]}><torusGeometry args={[0.09, 0.018, 8, 20, Math.PI]} /><M c="#9aa6b2" rough={0.3} /></mesh>
              <Cakram p={[0, 0.15, 0.06]} r={0.045} d={0.02} c="#c9973f" /></group>
          : <group key={i} position={[x, y + 0.04, 0]}>
              <Cyl p={[0, 0.16, 0]} rt={0.085} rb={0.095} h={0.32} c={['#a8c8d8', '#d8b46a', '#8ab89a'][i % 3]} rough={0.2} />
              <Cyl p={[0, 0.35, 0]} rt={0.09} h={0.05} c="#5a3a22" /></group>; })}
    </group>)}
    {[-w / 2, w / 2].map((x) => <Box key={x} p={[x, 0.62, 0]} s={[0.07, 1.75, 0.36]} map={kayuTex('kayuTua', '#6e4a2a')} />)}
  </group>);
const PapanKunci: React.FC<{p: V3}> = ({p}) => (
  <group position={p}>
    <mesh castShadow receiveShadow><boxGeometry args={[1.25, 1.55, 0.07]} /><M map={papanKayuTex()} /></mesh>
    <Box p={[0, 0.82, 0.02]} s={[1.35, 0.10, 0.10]} map={kayuTex('kayuTua', '#6e4a2a')} />
    {Array.from({length: 4}).map((_, r) => Array.from({length: 5}).map((_, i) => (
      <KunciKecil key={r + '-' + i} p={[-0.46 + i * 0.23, 0.58 - r * 0.38, 0.09]}
        c={['#c9973f', '#aebac6', '#b0663f', '#dcb26a'][(r + i) % 4]} s={1.05} rz={(rnd(r * 9 + i) - 0.5) * 0.35} />)))}
  </group>);
const JamDinding: React.FC<{p: V3}> = ({p}) => (
  <group position={p}>
    <Cakram p={[0, 0, 0]} r={0.30} d={0.06} c="#5a3a22" />
    <Cakram p={[0, 0, 0.04]} r={0.255} d={0.03} c="#f4ead2" ink={false} />
    {Array.from({length: 12}).map((_, i) => { const a = i / 12 * Math.PI * 2;
      return <Box key={i} p={[Math.sin(a) * 0.21, Math.cos(a) * 0.21, 0.07]} s={[0.018, 0.05, 0.01]} c={INK} noCast r={[0, 0, -a]} />; })}
    <Rod a={[0, 0, 0.08]} b={[0.10, 0.12, 0.08]} r={0.014} c={INK} />
    <Rod a={[0, 0, 0.08]} b={[-0.05, 0.20, 0.08]} r={0.010} c={INK} />
  </group>);
const SinarJendela: React.FC<{p: V3; ry?: number}> = ({p, ry = 0.5}) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[0, 1, 2].map((i) => <mesh key={i} position={[0.7 + i * 0.25, -0.5 - i * 0.18, 0.6 + i * 0.3]} rotation={[0, 0, -0.62]}>
      <planeGeometry args={[2.6, 0.55 - i * 0.1]} />
      <meshBasicMaterial color="#ffe0a0" transparent opacity={0.13 - i * 0.03} depthWrite={false} side={THREE.DoubleSide} /></mesh>)}
  </group>);
const DekorJalan: React.FC = () => (
  <group>
    {/* kanopi bergaris + papan gantung kunci + lentera */}
    <group position={[-1.35, 2.78, 0.22]} rotation={[0.55, 0, 0]}>
      <mesh castShadow><boxGeometry args={[1.55, 0.05, 0.72]} /><M map={kanopiTex()} /></mesh>
    </group>
    {[0,1,2,3,4,5,6,7,8,9].map((i)=><mesh key={i} position={[-2.05+i*0.155,2.60,0.52]} scale={[1,0.6,0.4]}>
      <sphereGeometry args={[0.082,10,8]} /><M c={i%2?'#f0e2c4':'#b0402e'} /></mesh>)}
    <group position={[2.05, 0, 0.35]}>
      <Rod a={[0, 3.15, -0.3]} b={[0, 3.15, 0.45]} r={0.025} c="#2c2118" />
      <Rod a={[0, 2.72, -0.3]} b={[0, 3.15, 0.30]} r={0.016} c="#2c2118" />
      {[-0.16, 0.16].map((x) => <Rod key={x} a={[x, 3.15, 0.38]} b={[x, 2.98, 0.38]} r={0.010} c="#2c2118" />)}
      <group position={[0, 2.62, 0.38]} rotation={[0, 0.35, 0]}>
        <Panel p={[0, 0, 0]} w={0.72} h={0.58} r={0.08} d={0.06} c="#1d4e4a" />
        <KunciKecil p={[0, 0.10, 0.07]} s={2.4} rz={1.25} />
      </group>
    </group>
    {[[-0.28, 2.35], [1.55, 2.35]].map(([x, y], i) => <group key={i} position={[x, y, 0.18]}>
      <Box p={[0, 0.16, 0]} s={[0.16, 0.05, 0.16]} c="#2c2118" />
      <mesh><boxGeometry args={[0.13, 0.24, 0.13]} /><meshBasicMaterial color="#ffdf9e" /></mesh>
      <Box p={[0, -0.16, 0]} s={[0.16, 0.05, 0.16]} c="#2c2118" />
      <pointLight position={[0, 0, 0.25]} intensity={2.5} distance={3.5} color="#ffd9a0" />
    </group>)}
    {/* rambat daun mengelilingi pintu */}
    {Array.from({length: 80}).map((_, i) => { const u = rnd(i * 7), sisi = i % 3;
      const x = sisi === 0 ? -0.18 + rnd(i) * 0.22 : sisi === 1 ? 1.28 + rnd(i) * 0.22 : -0.1 + u * 1.5;
      const y = sisi === 2 ? 2.55 + rnd(i * 3) * 0.35 : 0.3 + u * 2.3;
      return <mesh key={i} position={[x, y, 0.10 + rnd(i * 5) * 0.12]} scale={[1.2, 0.8, 0.6]} castShadow>
        <sphereGeometry args={[0.055 + rnd(i * 11) * 0.045, 9, 7]} /><M c={['#2e6b4a', '#387a52', '#24543c', '#458a5c'][i % 4]} flat /></mesh>; })}
    {Array.from({length: 12}).map((_, i) => <mesh key={'b' + i} position={[-0.1 + rnd(i * 13) * 1.6, 0.7 + rnd(i * 17) * 2.1, 0.24]}>
      <sphereGeometry args={[0.038, 8, 6]} /><M c={i % 2 ? '#e85d6a' : '#f2c96e'} /></mesh>)}
    <Peti p={[-2.15, 0.26, 0.75]} ry={0.3} /><Peti p={[-2.05, 0.78, 0.70]} s={0.78} ry={-0.15} />
    <group position={[2.55, 0, 0.85]}>
      <Cyl p={[0, 0.34, 0]} rt={0.26} rb={0.22} h={0.68} map={papanKayuTex()} />
      {[0.10, 0.34, 0.58].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.255, 0.018, 8, 28]} /><M c="#3a3f46" rough={0.4} /></mesh>)}
    </group>
    <Guci p={[1.85, 0, 1.15]} s={1.1} /><Guci p={[-1.45, 0, 1.25]} s={0.85} c="#2f6f73" />
  </group>);
const DekorMesir: React.FC = () => (
  <group>
    {/* kolom hieroglif foreground + ambang + cakram matahari */}
    {[-1.85, 2.35].map((x) => <group key={x} position={[x, 0, -0.05]}>
      <Box p={[0, 0.18, 0]} s={[0.85, 0.36, 0.85]} c="#a87f4e" />
      <mesh position={[0, 2.15, 0]} castShadow receiveShadow><cylinderGeometry args={[0.34, 0.40, 3.6, 18]} /><M map={hieroTex()} /></mesh>
      <Cyl p={[0, 4.10, 0]} rt={0.55} rb={0.34} h={0.42} c="#175e5a" />
      <Box p={[0, 4.42, 0]} s={[0.95, 0.22, 0.95]} c="#c9973f" />
    </group>)}
    <group position={[0.3, 3.18, -0.20]}>
      <Cakram p={[0, 0, 0]} r={0.24} d={0.09} c="#e8b23f" rough={0.3} /><Cakram p={[0, 0, 0.06]} r={0.15} d={0.03} c="#c9973f" ink={false} />
      {[-1, 1].map((d) => <group key={d} scale={[d, 1, 1]}>
        {[0, 1, 2].map((i) => <mesh key={i} position={[0.58 + i * 0.07, 0.04 - i * 0.10, -0.02]} rotation={[0, 0, 0.18 - i * 0.16]} scale={[1, 0.32, 0.18]} castShadow>
          <sphereGeometry args={[0.46 - i * 0.08, 14, 10]} /><M c={['#1d4e7a', '#175e5a', '#c9973f'][i]} flat /></mesh>)}
      </group>)}
    </group>
    {[-0.72, 1.32].map((x) => <mesh key={x} position={[x, 1.30, -0.22]} castShadow receiveShadow>
      <boxGeometry args={[0.42, 2.3, 0.08]} /><M map={hieroTex()} /></mesh>)}
    {/* panji + guci pasar + keranjang */}
    {[-1.75, 2.35].map((x, j) => <group key={x} position={[x, 0, 0.25]}>
      <Cyl p={[0, 1.9, 0]} rt={0.035} h={3.8} c="#5a3a22" />
      <mesh position={[0.34, 3.35, 0]} castShadow><boxGeometry args={[0.68, 0.85, 0.035]} /><M c={j ? '#1d4e7a' : '#b0402e'} /></mesh>
      <Cakram p={[0.34, 3.42, 0.04]} r={0.17} d={0.02} c="#e8b23f" ink={false} />
      {[0, 1, 2].map((i) => <Box key={i} p={[0.34, 3.08 - i * 0.09, 0.04]} s={[0.42 - i * 0.08, 0.035, 0.015]} c="#f0e2c4" noCast />)}
    </group>)}
    <Guci p={[-2.2, 0, 1.5]} s={1.25} /><Guci p={[-1.75, 0, 1.75]} s={0.9} c="#175e5a" />
    <Guci p={[2.55, 0, 1.6]} s={1.1} c="#c9973f" /><Peti p={[2.1, 0.26, 1.9]} ry={-0.4} s={0.9} />
    {/* menara pylon jauh */}
    {[-5.6, 6.2].map((x) => <group key={x} position={[x, 0, -4.5]}>
      <mesh castShadow><cylinderGeometry args={[1.15, 1.7, 4.6, 4]} /><M map={hieroTex()} /></mesh>
      <Box p={[0, 2.45, 0]} s={[2.0, 0.3, 2.0]} c="#a87f4e" />
    </group>)}
  </group>);
const DekorDalam: React.FC = () => (
  <group>
    <RakIsi p={[3.55, 0.55, -0.85]} w={1.5} />
    <LampuGantung p={[0.4, 3.35, 0.4]} s={1.25} />
    <JamDinding p={[1.35, 2.85, -1.0]} />
    <Peti p={[-2.9, 0.26, 0.7]} ry={0.4} s={0.9} />
    <Guci p={[2.45, 0, 0.75]} s={1.05} c="#6e2f3a" />
    {[[-0.75, 2.7, '#b0402e'], [0.95, 2.35, '#1d4e7a']].map(([x, y, c]: any, i) => <group key={i} position={[x, y, -1.02]}>
      <Panel p={[0, 0, 0]} w={0.52} h={0.66} r={0.03} d={0.06} c="#c9973f" />
      <Panel p={[0, 0, 0.04]} w={0.42} h={0.56} r={0.02} d={0.03} c={c} ink={0} />
      <mesh position={[0, -0.10, 0.07]} scale={[1.3, 0.6, 0.2]}><sphereGeometry args={[0.17, 12, 9]} /><M c="#f0e2c4" flat /></mesh>
      <Cakram p={[0.10, 0.15, 0.07]} r={0.07} d={0.015} c="#f2c96e" ink={false} />
    </group>)}
  </group>);
const Jalan: React.FC<{daun?: number; cahaya?: number}> = ({daun = 0, cahaya = 0}) => (
  <group>
    <Cloud p={[-7, 6.4, -16]} s={1.2} /><Cloud p={[6.5, 7.4, -18]} s={1.5} /><Cloud p={[0.5, 8.6, -20]} s={1.0} />
    {/* tetangga jauh lebih pudar */}
    {[[-5.6, '#b85c3e', '#5a3a30'], [5.9, '#2f6f73', '#3a3430'], [-9.2, '#d8a84e', '#6e4a30'], [9.4, '#7a4a6e', '#40303a']] .map(([x, c, a]: any, i) => (
      <group key={i} position={[x, 0, -1.6]}>
        <Box p={[0, 1.7, 0]} s={[3.4, 3.4, 0.6]} c={c} />
        <Box p={[0, 3.65, 0.1]} s={[3.7, 0.55, 1.1]} c={a} r={[0.35, 0, 0]} />
        <Jendela p={[-0.7, 2.0, 0.35]} w={0.7} h={1.0} kaca="#8fa8bc" />
        <Box p={[0.8, 1.0, 0.35]} s={[0.85, 2.0, 0.12]} c="#5c4a3c" />
      </group>))}
    {/* fasad utama rendah, satu pintu + satu jendela besar */}
    <mesh position={[0.25, 1.75, -0.35]} castShadow receiveShadow><boxGeometry args={[5.6, 3.5, 0.5]} /><meshStandardMaterial map={(() => { const t = bataTex('bataKrem', ['#c8a678','#d0ae7e','#bd9a6c','#d8b888','#c29e70']).clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3.2, 2); t.needsUpdate = true; return t; })()} roughness={1} /></mesh>
    <Box p={[0.25, 0.22, -0.06]} s={[5.6, 0.44, 0.10]} c="#b49a74" />
    <Box p={[0.25, 3.56, -0.05]} s={[5.85, 0.16, 0.85]} c="#f0e2c4" />
    <Box p={[0.25, 3.92, -0.35]} s={[5.9, 0.62, 1.5]} c="#7d6050" r={[0.38, 0, 0]} />
    {[0, 1, 2, 3].map((i) => <Box key={i} p={[0.25, 3.72 + i * 0.13, 0.28 - i * 0.30]} s={[5.9, 0.045, 0.06]} c="#5c463c" noCast />)}
    <Jendela p={[-1.35, 1.95, -0.02]} w={1.05} h={1.35} />
    {/* kotak bunga bawah jendela */}
    <Box p={[-1.35, 1.08, 0.12]} s={[1.1, 0.16, 0.26]} c="#6e2f3a" />
    {[0, 1, 2, 3, 4, 5].map((i) => <group key={i} position={[-1.78 + i * 0.18, 1.24 + rnd(i) * 0.07, 0.14]}>
      <mesh castShadow><sphereGeometry args={[0.10, 10, 8]} /><M c="#2e6b4a" flat /></mesh>
      <mesh position={[0.03, 0.08, 0.06]}><sphereGeometry args={[0.045, 8, 6]} /><M c={i % 2 ? '#e85d1f' : '#f2c96e'} /></mesh></group>)}
    {/* kusen batu + lubang pintu + cahaya interior */}
    <Box p={[0.62, 1.22, -0.08]} s={[1.42, 2.50, 0.16]} c="#d8c4a0" />
    <Box p={[0.62, 1.16, 0.0]} s={[1.14, 2.28, 0.08]} c="#2c2118" />
    {cahaya > 0.02 && <mesh position={[0.62, 1.16, 0.05]}>
      <planeGeometry args={[1.14, 2.28]} /><meshBasicMaterial color="#ffdf9e" transparent opacity={cahaya} /></mesh>}
    <Box p={[0.62, 2.52, 0.02]} s={[1.56, 0.14, 0.30]} c="#f0e2c4" />
    {/* daun pintu engsel kiri */}
    <group position={[0.07, 0, 0.06]} rotation={[0, -daun, 0]}>
      <mesh position={[0.55, 1.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.10, 2.28, 0.09]} /><M map={pintuTex()} /></mesh>
      <Rod a={[0.92, 0.78, 0.13]} b={[0.92, 1.34, 0.13]} r={0.022} c="#a87c34" />
      <Cakram p={[0.92, 1.34, 0.08]} r={0.045} d={0.04} c="#a87c34" />
      <Cakram p={[0.92, 0.78, 0.08]} r={0.045} d={0.04} c="#a87c34" />
      <Cakram p={[0.92, 1.52, 0.07]} r={0.105} d={0.06} c={KUNINGAN} />
      <Cakram p={[0.92, 1.52, 0.11]} r={0.065} d={0.04} c={POTONG} />
      <Box p={[0.92, 1.52, 0.14]} s={[0.022, 0.085, 0.02]} c={INK} noCast />
    </group>
    <Box p={[0.62, 0.06, 0.35]} s={[1.7, 0.12, 0.85]} c="#cbb894" />
    <Tanaman p={[1.85, 0, 0.25]} s={1.15} />
    {/* tiang lampu foreground kiri */}
    <group position={[-2.55, 0, 1.15]}>
      <Cyl p={[0, 0.10, 0]} rt={0.13} rb={0.17} h={0.20} c="#2c3440" />
      <Cyl p={[0, 1.55, 0]} rt={0.035} h={2.9} c="#2c3440" />
      <Cakram p={[0, 3.12, 0]} r={0.17} d={0.10} c="#ffe9b0" />
      <Cyl p={[0, 3.34, 0]} rt={0.03} rb={0.20} h={0.16} c="#2c3440" />
    </group>
    {/* trotoar sumbu kedalaman + jalan */}
    <mesh position={[0, 0, 2.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[22, 4.6]} /><meshStandardMaterial map={(() => { const t = batuTex().clone();
        t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 1.2); t.needsUpdate = true; return t; })()} roughness={1} /></mesh>
    <Box p={[0, 0.035, 4.55]} s={[22, 0.07, 0.16]} c="#9a825f" noCast />
    <mesh position={[0, -0.01, 8.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[26, 8]} /><M c="#5c6068" /></mesh>
    <DekorJalan />
    {[-6, -3.4, -0.8, 1.8, 4.4, 7].map((x) => <Box key={x} p={[x, 0.005, 7.2]} s={[1.3, 0.012, 0.14]} c="#e8e2d2" noCast />)}
  </group>);

// ---------- set B v2: bengkel tukang kunci hidup ----------
const MakroSet: React.FC = () => (
  <group>
    {/* dinding bata per balok + dinding samping kayu: ruang nyata 3 lapis */}
    <mesh position={[0.2, 2.1, -1.35]} receiveShadow><boxGeometry args={[12, 4.8, 0.3]} />
      <meshStandardMaterial map={(() => { const t = bataTex().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(4.5, 2); t.needsUpdate = true; return t; })()} roughness={1} /></mesh>
    {[-4.4, 4.8].map((x, i) => <mesh key={x} position={[x, 2.1, 0.4]} rotation={[0, i ? -1.15 : 1.15, 0]} receiveShadow>
      <boxGeometry args={[5.5, 4.8, 0.25]} /><M map={papanKayuTex()} /></mesh>)}
    {/* balok langit-langit */}
    {[-0.9, 0.5, 1.9].map((z) => <Box key={z} p={[0.2, 3.95, z]} s={[10, 0.22, 0.28]} map={kayuTex('kayuTua', '#5a3a22')} />)}
    {/* jendela lengkung besar kiri, cahaya masuk */}
    <group position={[-2.75, 2.25, -1.12]}>
      <Panel p={[0, 0, 0]} w={1.55} h={2.5} r={0.7} d={0.14} c="#e8d8ba" />
      <Panel p={[0, 0, 0.06]} w={1.32} h={2.28} r={0.62} d={0.06} c="#9ec4e4" ink={0.02} rough={0.15} />
      <mesh position={[0, 0.25, 0.10]}><planeGeometry args={[1.2, 1.9]} />
        <meshBasicMaterial color="#ffe8b8" transparent opacity={0.55} /></mesh>
      {[-0.33, 0, 0.33].map((x) => <Box key={x} p={[x, 0, 0.13]} s={[0.055, 2.2, 0.04]} c="#3d2c1e" />)}
      {[-0.75, -0.25, 0.25, 0.75].map((y) => <Box key={y} p={[0, y, 0.13]} s={[1.28, 0.055, 0.04]} c="#3d2c1e" />)}
      <Box p={[0, -1.32, 0.14]} s={[1.7, 0.10, 0.34]} c="#d8c4a0" />
    </group>
    <SinarJendela p={[-2.4, 2.6, -0.9]} />
    {/* papan kunci + rak isi + jam + lembar gambar */}
    <PapanKunci p={[-1.25, 2.35, -1.12]} />
    <RakIsi p={[2.85, 1.15, -1.0]} w={1.9} />
    <JamDinding p={[1.45, 3.15, -1.12]} />
    <group position={[0.55, 3.05, -1.14]} rotation={[0, 0, -0.03]}>
      <mesh><planeGeometry args={[0.62, 0.78]} /><meshStandardMaterial map={kertas1861Tex()} roughness={1} /></mesh>
    </group>
    <LampuGantung p={[-0.7, 3.45, 0.7]} /><LampuGantung p={[1.9, 3.55, 0.2]} s={0.9} />
    {/* meja kerja besar foreground: papan tebal, laci, ragum, alat */}
    <group>
      <mesh position={[0.35, 0.84, -0.30]} castShadow receiveShadow>
        <boxGeometry args={[5.6, 0.15, 1.05]} /><M map={kayuTex()} /></mesh>
      <Box p={[0.35, 0.72, 0.20]} s={[5.3, 0.12, 0.08]} map={kayuTex('kayuTua', '#6e4a2a')} />
      {[-1.85, -0.65, 0.55, 1.75].map((x, i) => <group key={i}>
        <Panel p={[x + 0.35, 0.48, 0.18]} w={1.02} h={0.34} r={0.03} d={0.06} c={i % 2 ? '#275e5c' : '#6e4a2a'} />
        <Rod a={[x + 0.18, 0.48, 0.26]} b={[x + 0.52, 0.48, 0.26]} r={0.018} c="#c9973f" />
      </group>)}
      {[[-2.25, -0.55], [2.95, -0.55], [-2.25, 0.35], [2.95, 0.35]].map(([x, z], i) => (
        <Box key={i} p={[x, 0.38, z]} s={[0.20, 0.78, 0.20]} map={kayuTex('kayuTua', '#6e4a2a')} />))}
      {/* dudukan besi silinder belah */}
      <Box p={[0.52, 0.95, -0.02]} s={[1.15, 0.07, 0.42]} c="#3a3f46" />
      {[-0.05, 1.09].map((x) => <Box key={x} p={[x, 1.02, -0.10]} s={[0.09, 0.22, 0.30]} c="#4c565f" />)}
      {/* ragum kanan + lampu meja menyorot mekanisme */}
      <group position={[2.15, 0.92, 0.15]}>
        <Box p={[0, 0.08, 0]} s={[0.52, 0.16, 0.30]} c="#1d4e7a" />
        <Box p={[-0.20, 0.28, 0]} s={[0.10, 0.30, 0.32]} c="#2a6394" />
        <Box p={[0.14, 0.28, 0]} s={[0.10, 0.30, 0.32]} c="#2a6394" />
        <Rod a={[0.18, 0.14, 0]} b={[0.55, 0.14, 0]} r={0.025} c="#9aa6b2" />
        <Rod a={[0.55, -0.02, 0]} b={[0.55, 0.30, 0]} r={0.016} c="#9aa6b2" />
      </group>
      <group position={[1.78, 0.92, -0.45]}>
        <Cakram p={[0, 0.03, 0]} r={0.16} d={0.05} c="#2c2118" />
        <Rod a={[0, 0.05, 0]} b={[-0.12, 0.85, 0.05]} r={0.022} c="#2c2118" />
        <Rod a={[-0.12, 0.85, 0.05]} b={[-0.55, 1.12, 0.18]} r={0.020} c="#2c2118" />
        <group position={[-0.62, 1.10, 0.22]} rotation={[0.5, 0, 1.0]}>
          <Cyl p={[0, 0, 0]} rt={0.07} rb={0.20} h={0.24} c="#b0402e" open side={THREE.DoubleSide} />
        </group>
        <mesh position={[-0.70, 1.04, 0.28]}><sphereGeometry args={[0.075, 14, 10]} /><meshBasicMaterial color="#ffe2a0" /></mesh>
        <pointLight position={[-0.75, 1.05, 0.55]} intensity={6} distance={5} color="#ffd9a0" />
      </group>
      {/* alat + kunci berserak + cangkir + gembok di meja */}
      <group position={[-1.55, 0.95, 0.22]} rotation={[0, 0.5, 0]}>
        <Cyl p={[0, 0, 0]} rt={0.032} h={0.58} c="#a87c4e" r={[0, 0, Math.PI / 2]} />
        <Box p={[0.32, 0.04, 0]} s={[0.15, 0.15, 0.28]} c="#4c565f" />
      </group>
      {Array.from({length: 7}).map((_, i) => (
        <KunciKecil key={i} p={[-1.1 + rnd(i * 7) * 0.9, 0.94, 0.30 - rnd(i * 3) * 0.25]}
          c={['#c9973f', '#aebac6', '#dcb26a'][i % 3]} s={0.95} rz={1.2 + rnd(i) * 0.9} />))}
      <group position={[1.45, 0.92, 0.30]}>
        <Cyl p={[0, 0.09, 0]} rt={0.085} rb={0.07} h={0.18} c="#b0402e" />
        <mesh position={[0.11, 0.09, 0]}><torusGeometry args={[0.055, 0.014, 8, 18]} /><M c="#b0402e" /></mesh>
      </group>
      <group position={[-2.0, 0.92, -0.25]}>
        <Panel p={[0, 0.17, 0]} w={0.34} h={0.34} r={0.07} d={0.12} c="#c9973f" rough={0.3} map={kuninganTex()} />
        <mesh position={[0, 0.38, 0]}><torusGeometry args={[0.13, 0.026, 8, 22, Math.PI]} /><M c="#9aa6b2" rough={0.25} /></mesh>
        <Cakram p={[0, 0.17, 0.08]} r={0.06} d={0.025} c="#3d2c1e" />
      </group>
    </group>
    <Peti p={[-2.65, 0.26, 1.15]} ry={0.35} /><Peti p={[3.15, 0.26, 1.0]} ry={-0.3} s={1.1} />
    <Tanaman p={[2.55, 0, 0.65]} s={1.25} />
    <mesh position={[0, 0, 2.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[20, 8]} /><meshStandardMaterial map={(() => { const t = lantaiKayuTex().clone();
        t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 2); t.needsUpdate = true; return t; })()} roughness={1} /></mesh>
    <mesh position={[0.2, 0.012, 1.15]} rotation={[-Math.PI / 2, 0, 0.03]} receiveShadow>
      <planeGeometry args={[3.6, 1.4]} /><meshStandardMaterial map={karpetTex()} roughness={1} /></mesh>
  </group>);

// ---------- set C: Mesir ----------
const Palem: React.FC<{p: V3; s?: number; miring?: number}> = ({p, s = 1, miring = 0.12}) => (
  <group position={p} scale={s} rotation={[0, 0, miring]}>
    {[0, 1, 2, 3, 4].map((i) => <Cyl key={i} p={[Math.sin(i * 0.35) * 0.10, 0.45 + i * 0.82, 0]} rt={0.13 - i * 0.012} rb={0.15 - i * 0.012} h={0.86} c={i % 2 ? '#8a6a44' : '#7a5c38'} r={[0, 0, -i * 0.045]} />)}
    <group position={[0.38, 4.35, 0]}>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i / 8 * Math.PI * 2;
        return <group key={i} rotation={[Math.sin(a) * 0.85, a, Math.cos(a) * 0.85]}>
          <mesh position={[0, 0.85, 0]} scale={[0.20, 1, 0.06]} castShadow>
            <sphereGeometry args={[0.95, 10, 8]} /><M c={i % 2 ? '#2e6b4a' : '#357552'} flat /></mesh></group>; })}
      {[0, 1, 2].map((i) => <mesh key={i} position={[0.14 * Math.cos(i * 2.2), -0.16, 0.14 * Math.sin(i * 2.2)]} castShadow>
        <sphereGeometry args={[0.11, 10, 8]} /><M c="#c96a28" /></mesh>)}
    </group>
  </group>);
const Mesir: React.FC<{pinY: number; palangX: number; kunciY: number; kunciX: number; debu: number; t: number}> =
  ({pinY, palangX, kunciY, kunciX, debu, t}) => (
  <group>
    <Cloud p={[-8, 7.5, -18]} s={1.1} /><Cloud p={[8, 8.5, -20]} s={1.3} />
    {/* piramida pudar + bukit pasir jauh */}
    <mesh position={[-7.5, 1.35, -13]} rotation={[0, Math.PI / 4, 0]}>
      <coneGeometry args={[3.4, 2.7, 4]} /><M c="#cbb28e" flat /></mesh>
    <mesh position={[8, 0.5, -11]} scale={[1, 0.22, 0.5]}><sphereGeometry args={[5, 20, 12]} /><M c="#dec294" /></mesh>
    <mesh position={[-3, 0.35, -9]} scale={[1, 0.18, 0.45]}><sphereGeometry args={[6, 20, 12]} /><M c="#e4c89a" /></mesh>
    <Palem p={[-3.0, 0, -1.6]} s={1.0} miring={0.10} />
    <Palem p={[3.4, 0, -1.8]} s={0.9} miring={-0.14} />
    {/* dinding bata lumpur rendah + gerbang kayu */}
    <Box p={[-3.1, 1.25, -0.55]} s={[4.4, 2.5, 0.5]} map={bataLumpurTex()} />
    <Box p={[3.6, 1.25, -0.55]} s={[4.2, 2.5, 0.5]} map={bataLumpurTex()} />
    <Box p={[0.3, 2.78, -0.55]} s={[3.2, 0.62, 0.5]} map={bataLumpurTex()} />
    <Box p={[-3.1, 2.58, -0.5]} s={[4.5, 0.16, 0.65]} c="#a87f4e" />
    <Box p={[3.6, 2.58, -0.5]} s={[4.3, 0.16, 0.65]} c="#a87f4e" />
    {[-1.02, 1.62].map((x) => <Box key={x} p={[x, 1.35, -0.28]} s={[0.30, 2.75, 0.34]} map={kayuTex('kayuTua', '#6e4a2a')} />)}
    <Box p={[0.3, 2.62, -0.28]} s={[3.1, 0.30, 0.36]} map={kayuTex('kayuTua', '#6e4a2a')} />
    <mesh position={[0.3, 1.28, -0.38]} castShadow receiveShadow>
      <boxGeometry args={[2.45, 2.56, 0.14]} /><M map={papanKayuTex()} /></mesh>
    {[0.45, 2.15].map((y) => <Box key={y} p={[0.3, y, -0.26]} s={[2.45, 0.20, 0.08]} map={kayuTex('kayuTua', '#6e4a2a')} />)}
    {/* rumah pin kayu di atas palang */}
    <Panel p={[0.72, 2.02, -0.08]} w={0.52} h={0.78} r={0.06} d={0.30} c="#8a5f34" />
    <Panel p={[0.72, 1.98, 0.09]} w={0.24} h={0.68} r={0.08} d={0.05} c="#3d2a16" ink={0.015} />
    {/* palang horizontal panjang (bergeser sesudah pin terangkat) */}
    <group position={[palangX, 0, 0]}>
      <Box p={[0.25, 1.42, 0.02]} s={[3.1, 0.30, 0.22]} map={kayuTex()} />
      <Box p={[0.25, 1.60, 0.02]} s={[3.1, 0.05, 0.24]} c={INK} noCast />
      <Box p={[0.72, 1.42, 0.15]} s={[0.20, 0.32, 0.04]} c="#3d2a16" noCast />
      {[-1.15, 1.62].map((x) => <Cakram key={x} p={[x, 1.42, 0.15]} r={0.075} d={0.05} c="#5a3a22" />)}
      <Rod a={[1.30, 1.42, 0.20]} b={[1.30, 1.10, 0.20]} r={0.035} c="#5a3a22" />
    </group>
    {/* penahan palang */}
    {[-0.85, 1.55].map((x) => <Box key={x} p={[x, 1.42, 0.10]} s={[0.14, 0.52, 0.10]} c="#5a3a22" />)}
    {/* pin kayu tunggal */}
    <group position={[0, pinY, 0]}>
      <Cyl p={[0.72, 1.72, 0.17]} rt={0.085} h={0.62} c="#dcb26a" />
      <mesh position={[0.72, 2.05, 0.17]} castShadow><sphereGeometry args={[0.11, 14, 10]} /><M c="#c99a4a" /></mesh>
      <Box p={[0.72, 1.42, 0.26]} s={[0.05, 0.5, 0.02]} c="#f4dc9e" noCast />
    </group>
    {/* kunci kayu besar berpasak di tangan Raka */}
    <group position={[kunciX, kunciY, 0.30]} rotation={[0, 0, 0.03]}>
      <Box p={[0, 0, 0]} s={[1.75, 0.17, 0.17]} map={kayuTex()} />
      <Box p={[-0.92, 0.02, 0]} s={[0.16, 0.52, 0.18]} map={kayuTex('kayuTua', '#6e4a2a')} />
      {[0.62, 0.30, -0.05].map((x, i) => <Cyl key={i} p={[x, 0.20 + (i === 0 ? 0.10 : 0), 0]} rt={0.055} h={i === 0 ? 0.48 : 0.28} c="#dcb26a" />)}
    </group>
    {debu > 0.03 && Array.from({length: 16}).map((_, i) => {
      const u = ((t * 0.9 + rnd(i * 7)) % 1);
      return <mesh key={i} position={[-0.6 + rnd(i) * 2.2 + u * 0.4, 1.25 + rnd(i * 3) * 0.35 - u * 0.35, 0.35 + rnd(i * 5) * 0.3]}>
        <sphereGeometry args={[0.025 + rnd(i) * 0.035, 8, 6]} />
        <meshBasicMaterial color="#e4c89a" transparent opacity={debu * (1 - u) * 0.9} depthWrite={false} /></mesh>; })}
    {/* tanah pasir + jalan padat + batu besar */}
    <mesh position={[0, 0, 3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[30, 14]} /><meshStandardMaterial map={(() => { const t = pasirTex().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 3); t.needsUpdate = true; return t; })()} roughness={1} /></mesh>
    <mesh position={[-0.4, 0.012, 2.6]} rotation={[-Math.PI / 2, 0, 0.10]} receiveShadow>
      <planeGeometry args={[2.6, 7]} /><M c="#cda878" /></mesh>
    {[[-2.6, 1.2, 0.22], [2.9, 0.7, 0.30], [-1.8, 3.2, 0.16], [3.6, 2.6, 0.18]].map(([x, z, r], i) => (
      <mesh key={i} position={[x, r * 0.45, z]} scale={[1.3, 0.7, 1]} castShadow receiveShadow>
        <icosahedronGeometry args={[r, 1]} /><M c="#b49a74" flat /></mesh>))}
    <Tanaman p={[2.35, 0, 0.35]} s={0.9} /><DekorMesir />
  </group>);

// ---------- set D: meja 1861 ----------
const Meja1861: React.FC<{m: Mech}> = ({m}) => (
  <group>
    <mesh position={[0, 1.9, -1.15]} receiveShadow><boxGeometry args={[10, 4.2, 0.3]} /><meshStandardMaterial map={(() => { const t = bataTex().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4.2, 2); t.needsUpdate = true; return t; })()} roughness={1} /></mesh>
    <PapanKunci p={[0.35, 2.55, -0.95]} /><LampuGantung p={[-0.6, 3.4, 0.6]} /><LampuGantung p={[2.0, 3.5, 0.1]} s={0.9} /><JamDinding p={[-1.15, 3.2, -0.95]} /><SinarJendela p={[-2.2, 2.7, -0.8]} /><Peti p={[-2.8, 0.26, 1.1]} ry={0.35} /><Peti p={[3.1, 0.26, 0.9]} ry={-0.3} />
    <Jendela p={[-2.5, 2.35, -0.90]} w={1.25} h={1.7} kaca="#a8c8e0" />
    {/* rak + botol/alat besar jauh */}
    <Box p={[2.7, 2.55, -0.85]} s={[1.9, 0.09, 0.34]} map={kayuTex()} />
    {[2.05, 2.45, 2.95, 3.35].map((x, i) => <group key={i}>
      <Cyl p={[x, 2.82, -0.85]} rt={0.11} rb={0.13} h={0.44} c={['#2f6f73', '#b0663f', '#6e2f3a', '#c99a4a'][i]} />
      <Cyl p={[x, 3.10, -0.85]} rt={0.05} h={0.14} c="#3d2c1e" /></group>)}
    {/* meja kayu besar menyudut */}
    <group rotation={[0, 0.06, 0]}>
      <mesh position={[0.15, 0.86, 0.25]} castShadow receiveShadow>
        <boxGeometry args={[4.6, 0.14, 1.55]} /><M map={kayuTex()} /></mesh>
      <Box p={[0.15, 0.74, 0.95]} s={[4.3, 0.16, 0.10]} c="#6e4a2a" />
      {[[-1.95, -0.35], [2.25, -0.35], [-1.95, 0.85], [2.25, 0.85]].map(([x, z], i) => (
        <Box key={i} p={[x, 0.40, z]} s={[0.17, 0.80, 0.17]} c="#6e4a2a" />))}
      {/* kunci kayu besar berbaring kiri */}
      <group position={[-1.35, 1.04, 0.42]} rotation={[0, 0.22, 0]}>
        <Box p={[0, 0, 0]} s={[1.85, 0.18, 0.18]} map={kayuTex()} />
        <Box p={[-0.98, 0.10, 0]} s={[0.17, 0.55, 0.19]} map={kayuTex('kayuTua', '#6e4a2a')} />
        {[0.68, 0.34, -0.02].map((x, i) => <Cyl key={i} p={[x, 0.24, 0]} rt={0.058} h={i === 0 ? 0.50 : 0.30} c="#dcb26a" />)}
      </group>
      {/* lembar paten 1861 miring ke kamera */}
      <group position={[-0.85, 1.22, -0.05]} rotation={[-0.42, 0.05, 0]}>
        <mesh castShadow receiveShadow><boxGeometry args={[0.86, 1.08, 0.035]} /><M c="#d8c096" /></mesh>
        <mesh position={[0, 0, 0.025]}><planeGeometry args={[0.82, 1.03]} />
          <meshStandardMaterial map={kertas1861Tex()} roughness={1} /></mesh>
      </group>
      <Box p={[-0.85, 0.96, -0.22]} s={[0.7, 0.07, 0.3]} c="#6e4a2a" />
      {/* alat: palu + kikir besar */}
      <group position={[-0.55, 0.99, 0.72]} rotation={[0, -0.5, 0]}>
        <Cyl p={[0, 0, 0]} rt={0.035} h={0.62} c="#a87c4e" r={[0, 0, Math.PI / 2]} />
        <Box p={[0.34, 0.05, 0]} s={[0.16, 0.16, 0.30]} c="#4c565f" />
      </group>
      <group position={[0.75, 0.98, 0.78]} rotation={[0, 0.4, 0]}>
        <Box p={[0.12, 0, 0]} s={[0.55, 0.035, 0.09]} c="#7d8a96" />
        <Cyl p={[-0.28, 0, 0]} rt={0.05} h={0.26} c="#6e2f3a" r={[0, 0, Math.PI / 2]} />
      </group>
      {/* silinder kuningan kecil di dudukan kanan */}
      <Box p={[1.12, 1.00, 0.05]} s={[1.05, 0.14, 0.42]} c="#5a3a22" />
      <group position={[1.12, 1.55, 0.05]} scale={0.38}><Silinder m={m} /></group>
    </group>
    <mesh position={[0, 0, 2.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[20, 8]} /><meshStandardMaterial map={(() => { const t = lantaiKayuTex().clone();
        t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 2); t.needsUpdate = true; return t; })()} roughness={1} /></mesh>
  </group>);

// ---------- set E: interior terang ----------
const Interior: React.FC<{m: Mech; daun: number}> = ({m, daun}) => (
  <group>
    <mesh position={[0.4, 1.9, -1.25]} receiveShadow><boxGeometry args={[11, 4.2, 0.3]} /><meshStandardMaterial map={(() => { const t = wallpaperTex().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3.5, 1.4); t.needsUpdate = true; return t; })()} roughness={1} /></mesh><DekorDalam />
    <Box p={[0.4, 0.13, -1.05]} s={[11, 0.26, 0.12]} c="#c8ab7c" noCast />
    <Jendela p={[2.55, 2.25, -1.02]} w={1.35} h={1.85} kaca="#b8d4e8" />
    {/* bidang cahaya jendela di lantai, tepi kusen */}
    <mesh position={[1.55, 0.018, 0.55]} rotation={[-Math.PI / 2, 0, 0.22]}>
      <planeGeometry args={[2.2, 2.6]} /><meshBasicMaterial color="#ffe4a8" transparent opacity={0.55} depthWrite={false} /></mesh>
    {/* pintu terbuka kiri dengan silinder belah yang sama */}
    <Box p={[-1.55, 1.35, -1.02]} s={[1.55, 2.75, 0.16]} c="#d8c4a0" />
    <Box p={[-1.55, 1.30, -0.96]} s={[1.30, 2.55, 0.08]} c="#ffe0a0" noCast />
    <group position={[-2.18, 0, -0.55]} rotation={[0, daun, 0]}>
      <mesh position={[0.65, 1.30, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.30, 2.55, 0.09]} /><M map={pintuTex()} /></mesh>
      <group position={[0.92, 1.56, 0.10]} scale={0.28}><Silinder m={m} /></group>
      <Rod a={[1.12, 0.82, 0.12]} b={[1.12, 1.18, 0.12]} r={0.022} c="#a87c34" />
    </group>
    {/* sofa rendah + bantal */}
    <group position={[1.35, 0, -0.55]}>
      <Panel p={[0, 0.62, -0.28]} w={2.1} h={0.85} r={0.20} d={0.28} c="#4a6a8a" />
      <Panel p={[0, 0.34, 0.05]} w={2.15} h={0.42} r={0.16} d={0.75} c="#55779a" />
      {[-1.02, 1.02].map((x) => <Panel key={x} p={[x, 0.52, 0.02]} w={0.30} h={0.72} r={0.14} d={0.80} c="#41607e" />)}
      {[-0.5, 0.05, 0.58].map((x, i) => <Panel key={i} p={[x, 0.66, -0.08]} w={0.46} h={0.46} r={0.14} d={0.18}
        c={['#e85d1f', '#f2c96e', '#6e2f3a'][i]} rot={[0, 0, (i - 1) * 0.10]} />)}
    </group>
    {/* lukisan + tanaman + lampu */}
    <group position={[0.15, 2.55, -1.05]}>
      <Panel p={[0, 0, 0]} w={1.05} h={0.78} r={0.04} d={0.07} c="#6e4a2a" />
      <Panel p={[0, 0, 0.045]} w={0.90} h={0.63} r={0.02} d={0.03} c="#7fa8c8" ink={0} />
      <mesh position={[-0.12, -0.16, 0.07]} scale={[1.4, 0.55, 0.2]}><sphereGeometry args={[0.30, 14, 10]} /><M c="#2e6b4a" flat /></mesh>
      <Cakram p={[0.26, 0.16, 0.07]} r={0.10} d={0.02} c="#f2c96e" ink={false} />
    </group>
    <Tanaman p={[3.35, 0, -0.35]} s={1.45} />
    <group position={[-0.35, 0, -0.75]}>
      <Cyl p={[0, 0.75, 0]} rt={0.025} h={1.5} c="#3d2c1e" />
      <Cyl p={[0, 1.62, 0]} rt={0.20} rb={0.28} h={0.36} c="#f2c96e" open side={THREE.DoubleSide} />
    </group>
    <mesh position={[0, 0, 2.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[20, 8]} /><meshStandardMaterial map={(() => { const t = lantaiKayuTex().clone();
        t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 2); t.needsUpdate = true; return t; })()} roughness={1} /></mesh>
    <mesh position={[0.45, 0.012, 0.75]} rotation={[-Math.PI / 2, 0, 0.04]} receiveShadow>
      <planeGeometry args={[3.4, 2.5]} /><meshStandardMaterial map={karpetTex()} roughness={1} /></mesh>
  </group>);

// ---------- set B2: kam + palang di tepi pintu ----------
const TepiPintu: React.FC<{m: Mech; palang: number; daun: number; cahaya: number}> = ({m, palang, daun, cahaya}) => (
  <group>
    <Cloud p={[-7, 6.8, -16]} s={1.2} /><Cloud p={[7, 7.8, -18]} s={1.4} />
    <mesh position={[0.2, 1.85, -0.85]} receiveShadow><boxGeometry args={[9.5, 4.0, 0.35]} /><meshStandardMaterial map={(() => { const t = bataTex('bataKrem', ['#c8a678','#d0ae7e','#bd9a6c','#d8b888','#c29e70']).clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4.2, 2); t.needsUpdate = true; return t; })()} roughness={1} /></mesh><DekorJalan />
    <Jendela p={[-2.7, 2.1, -0.62]} w={1.0} h={1.35} />
    {/* lubang pintu + cahaya interior */}
    <Box p={[0.45, 1.35, -0.62]} s={[2.75, 2.85, 0.18]} c="#d8c4a0" />
    <Box p={[0.45, 1.30, -0.56]} s={[2.45, 2.62, 0.10]} c="#3a2a1c" noCast />
    <mesh position={[0.45, 1.30, -0.50]}><planeGeometry args={[2.45, 2.62]} />
      <meshBasicMaterial color="#ffdf9e" transparent opacity={0.25 + cahaya * 0.75} /></mesh>
    {/* daun berengsel kiri; silinder + kam + palang ikut daun */}
    <group position={[-0.78, 0, -0.35]} rotation={[0, -daun, 0]}>
      <mesh position={[1.22, 1.30, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.45, 2.62, 0.13]} /><M map={pintuTex()} /></mesh>
      <group position={[1.35, 1.66, 0.12]} scale={0.36}><Silinder m={m} kam={1} /></group>
      {/* palang bergerak sepanjang lebar daun, tegak lurus sumbu kunci, ke kusen kanan */}
      <group position={[-palang * 0.62, 0, 0]}>
        <Panel p={[2.18, 1.30, 0.16]} w={1.05} h={0.20} r={0.05} d={0.12} c="#9aa6b2" rough={0.3} />
        <Box p={[2.18, 1.36, 0.23]} s={[0.95, 0.045, 0.02]} c="#e8eef4" noCast />
        <Panel p={[1.72, 1.30, 0.16]} w={0.20} h={0.42} r={0.06} d={0.12} c="#7d8a96" rough={0.3} />
      </group>
      <Panel p={[2.02, 1.30, 0.10]} w={0.72} h={0.52} r={0.07} d={0.07} c="#8a6528" />
    </group>
    {/* kusen kanan + lubang palang */}
    <Box p={[1.95, 1.35, -0.45]} s={[0.34, 2.85, 0.34]} c="#c8ab7c" />
    <Box p={[1.82, 1.30, -0.22]} s={[0.16, 0.30, 0.10]} c="#2c2118" noCast />
    <Tanaman p={[2.85, 0, 0.1]} s={1.2} />
    <mesh position={[0, 0, 2.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[20, 6.5]} /><meshStandardMaterial map={(() => { const t = batuTex().clone();
        t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 2); t.needsUpdate = true; return t; })()} roughness={1} /></mesh>
  </group>);

// ---------- keadaan mekanisme menerus (waktu kata suara H nyata) ----------
const MX = 0.52, MY = 1.58, MS = 0.44; // makro: batas inti y=1,48 di daun pintu besar
const duniaX = (x: number) => MX + x * MS, duniaY = (y: number) => MY + y * MS;
function keadaan(t: number): {m: Mech; kepala: V3; kepala2?: V3} {
  const majuS = seg(t, [[11.95, 1], [13.55, 0], [20.15, 0], [21.55, 1], [38.16, 1], [38.95, 0]]);
  const majuB = seg(t, [[40.05, 0], [43.30, 0.82], [45.10, 0.94], [46.92, 0.975], [47.22, 1]]);
  const dxS = seg(t, [[13.9, 0], [14.9, 2.70], [19.35, 2.70], [20.0, 0], [38.95, 0], [39.55, 0.95]]);
  const dyS = seg(t, [[13.6, 0], [14.2, -0.82], [19.7, -0.82], [20.15, 0], [38.9, 0], [39.4, -0.80], [39.7, -0.80], [40.3, -2.00]]);
  const dyB = seg(t, [[38.65, -1.25], [39.25, 0.62], [39.78, 0.62], [40.05, 0]]);
  const dxB = seg(t, [[38.65, 0.55], [39.25, 0]]);
  const rzB = 0;
  let putar = seg(t, [[17.8, 0], [18.35, 0.075], [18.75, 0.02], [19.15, 0], [23.9, 0], [24.5, 0.095],
    [25.6, 0.095], [26.2, 0.025], [38.0, 0.025], [38.2, 0], [53.45, 0], [55.7, 0.82], [57.65, 0.82],
    [59.3, 1.28], [61.1, 1.28], [62.0, 0]]);
  putar += Math.sin(t * 26) * 0.012 * (denyut(t, 24.4, 25.6, 0.1) + denyut(t, 18.2, 18.8, 0.1)); // getar tertahan pin
  const benarAktif = t >= 40.05;
  const pin: JenisKunci | null = benarAktif ? 'benar' : (t < 13.55 || (t >= 20.15 && t < 38.95)) ? 'salah' : null;
  const kilau = Math.max(denyut(t, 47.12, 48.15, 0.10), denyut(t, 61.95, 62.75, 0.12) * 0.8,
    denyut(t, 21.45, 21.9, 0.08) * 0.45);
  const m: Mech = {pin, maju: benarAktif ? majuB : majuS, putar, kilau,
    kunci: benarAktif
      ? {j: 'benar', geser: geserDari(majuB), dx: dxB, dy: dyB, rz: rzB, dalamInti: true}
      : {j: 'salah', geser: geserDari(majuS), dx: dxS, dy: dyS, dalamInti: Math.abs(dyS) < 0.02 && Math.abs(dxS) < 0.02},
    kunci2: t >= 38.65 && !benarAktif ? {j: 'benar', geser: geserDari(0), dx: dxB, dy: dyB}
      : benarAktif && t < 40.35 ? {j: 'salah', geser: geserDari(0), dx: dxS, dy: dyS} : null};
  const kepalaS: V3 = [duniaX(-1.76 + geserDari(majuS) + dxS), duniaY(-0.54 + dyS), 0.30];
  const kepalaB: V3 = [duniaX(-1.76 + geserDari(benarAktif ? majuB : 0) + dxB), duniaY(-0.54 + dyB), 0.34];
  const k = sm(cl((t - 38.70) / 0.38));
  return {m, kepala: t < 38.65 ? kepalaS : l3(kepalaS, kepalaB, k), kepala2: kepalaS};
}
type Shot = {cam: V3; look: V3; fov?: number; people: PersonP[]; node: React.ReactNode; cahaya: 'luar' | 'makro' | 'mesir' | 'dalam'};
type Kunci2 = [number, V3, V3, number?];
function lacak(t: number, ks: Kunci2[]): {cam: V3; look: V3; fov?: number} {
  const ez = (u: number) => { u = cl(u); return u * u * (3 - 2 * u) * (1 - 0.12 * u) + 0.12 * u * u * u; };
  if (t < ks[0][0] || t > ks[ks.length - 1][0]) {
    const awal = t < ks[0][0], a = awal ? ks[1] : ks[ks.length - 2], b = awal ? ks[0] : ks[ks.length - 1];
    const dt = (t - b[0]) / Math.max(0.2, Math.abs(b[0] - a[0])) * 0.35;
    const geser = (x: V3, y: V3): V3 => [x[0] + (x[0] - y[0]) * dt, x[1] + (x[1] - y[1]) * dt, x[2] + (x[2] - y[2]) * dt];
    return {cam: geser(b[1], a[1]), look: geser(b[2], a[2]), fov: b[3]};
  }
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) {
    const u = ez((t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0]));
    return {cam: l3(ks[i - 1][1], ks[i][1], u), look: l3(ks[i - 1][2], ks[i][2], u),
      fov: lerp(ks[i - 1][3] ?? 44, ks[i][3] ?? 44, u)};
  }
  const l = ks[ks.length - 1]; return {cam: l[1], look: l[2], fov: l[3]};
}
const KunciPintu: React.FC<{kepalaX: number; kunciX: number; y: number; z: number; miring: number}> =
  ({kepalaX, kunciX, y, z, miring}) => (
    <group position={[0, y, z]} rotation={[miring, 0, 0]}>
      <Box p={[(kepalaX + kunciX) / 2 + 0.04, -0.018, 0]} s={[Math.max(0.05, kunciX - kepalaX - 0.02), 0.075, 0.025]} c={NIKEL} rough={0.3} />
      {[0, 1, 2, 3].map((i) => <Box key={i} p={[kunciX - 0.05 - i * 0.055, 0.035 - (i % 2) * 0.025, 0]}
        s={[0.035, 0.05, 0.025]} c={NIKEL} noCast />)}
      <Panel p={[kepalaX, 0, 0.01]} w={0.17} h={0.27} r={0.08} d={0.045} c="#cfd7de" rough={0.35} />
      <Cakram p={[kepalaX, 0, 0.045]} r={0.045} d={0.02} c="#3d2c1e" sy={1.4} />
    </group>);

function rakaMakro(t: number, grip: V3, extra?: Partial<PersonP>): PersonP {
  return {who: 'rakaKunci', p: [grip[0] - 0.42, 0, 0.85], view: 'front', seed: 3, pace: 1.7,
    gaze: [0.35, 1.42, 0], gripPts: {r: grip},
    ...peran(t, [[0, 'pull', 'surprised'], [7.0, 'pull', 'neutral'], [11.95, 'walk', 'neutral'],
      [13.6, 'pull', 'worried'], [14.0, 'walk', 'worried'], [15.0, 'pull', 'worried'],
      [17.8, 'pull', 'angry'], [19.3, 'walk', 'neutral'], [20.15, 'walk', 'neutral'],
      [21.55, 'pull', 'worried'], [23.9, 'pull', 'angry'], [26.1, 'pull', 'surprised'],
      [38.16, 'walk', 'neutral'], [38.95, 'pull', 'grin'], [40.05, 'walk', 'neutral'],
      [43.3, 'pull', 'neutral'], [47.15, 'pull', 'grin'], [51.4, 'pull', 'neutral'],
      [53.45, 'pull', 'grin']]), ...extra};
}
function sceneAt(t: number, take: number): Shot {
  const {m, kepala, kepala2} = keadaan(t);
  const makro = (ks: Kunci2[], people?: PersonP[], extra?: React.ReactNode): Shot => { const c0 = lacak(t, ks);
    return {cam: [c0.cam[0] - 1.05, c0.cam[1] + 0.02, Math.max(3.6, c0.cam[2] * 0.88)] as V3,
      look: [c0.look[0] * 0.45, c0.look[1] + 0.30, 0] as V3, fov: (c0.fov ?? 44) + 6, cahaya: 'makro', people: people ?? [rakaMakro(t, kepala)],
    node: <group><MakroSet />
      <group position={[MX, MY, 0]} scale={MS}><Silinder m={m} /></group>
      <Tinju p={[kepala[0], kepala[1], kepala[2] + 0.07]} />{extra}</group>}; };
  switch (take) {
    case 0: { // hook: ECU kunci masuk -> pull-back pintu, macet
      const masuk = seg(t, [[0.12, 0], [0.95, 1]]);
      const kepalaX = lerp(0.34, 0.74, masuk);
      const miring = seg(t, [[1.15, 0], [1.75, 0.22], [2.3, 0.05], [2.95, 0.05], [3.6, 0.34], [4.3, 0.10], [5.14, 0.16]])
        + Math.sin(t * 30) * 0.03 * (denyut(t, 1.7, 2.3, 0.08) + denyut(t, 3.55, 4.35, 0.08));
      const grip: V3 = [kepalaX, 1.52, 0.30];
      return {...lacak(t, [[0, [0.82, 1.58, 2.05], [0.70, 1.40, 0], 44], [0.95, [0.92, 1.50, 1.90], [0.80, 1.30, 0], 44],
          [2.25, [-0.15, 1.55, 5.6], [0.18, 1.08, 0], 42], [3.6, [0.05, 1.42, 4.7], [0.28, 1.02, 0], 43],
          [5.14, [-0.28, 1.38, 4.15], [0.10, 1.05, 0], 44]]), cahaya: 'luar',
        people: [{who: 'rakaKunci', p: [lerp(0.02, 0.32, masuk), 0, 0.48], view: 'front', seed: 3,
          gaze: [0.99, 1.52, 0], gripPts: {r: grip, ...(t > 2.8 ? {l: [0.62, 1.08, 0.22] as V3} : {})},
          ...peran(t, [[0, 'walk', 'grin'], [0.95, 'pull', 'neutral'], [1.75, 'pull', 'surprised'],
            [2.95, 'pull', 'rage'], [4.35, 'pull', 'angry']])}],
        node: <group><Jalan /><KunciPintu kepalaX={kepalaX} kunciX={1.00} y={1.52} z={0.20} miring={miring} />
          <Tinju p={[grip[0], grip[1], 0.34]} /></group>};
    }
    case 1: return makro([[5.14, [0.05, 1.55, 5.6], [0.08, 1.12, 0], 44], [7.2, [0.10, 1.55, 5.4], [0.10, 1.12, 0], 44], [8.3, [0.52, 1.58, 3.6], [0.52, 1.22, 0], 44], [9.14, [0.52, 1.56, 3.3], [0.52, 1.22, 0], 44]]);
    case 2: return makro([[9.14, [0.52, 1.56, 3.3], [0.52, 1.22, 0], 44], [10.6, [0.45, 1.58, 3.0], [0.45, 1.24, 0], 45], [11.8, [0.30, 1.58, 3.8], [0.30, 1.18, 0], 44], [12.8, [-0.45, 1.58, 7.0], [-0.45, 1.08, 0], 44], [13.88, [-0.45, 1.58, 7.2], [-0.40, 1.06, 0], 43]]);
    case 3: { // tanpa kunci: tangan pada bibir inti
      const bibir: V3 = [-0.07, 1.34, 0.30];
      const orang = rakaMakro(t, kepala, t > 15.0 ? {gripPts: {l: kepala, r: bibir}} : {});
      return makro([[13.88, [-0.45, 1.58, 7.2], [-0.40, 1.06, 0], 43], [15.4, [-0.05, 1.58, 6.0], [0.0, 1.10, 0], 44], [17.4, [0.35, 1.64, 5.4], [0.10, 1.12, 0], 44], [19.42, [0.25, 1.60, 5.0], [0.15, 1.12, 0], 44]],
        [orang], t > 15.0 ? <Tinju p={[bibir[0], bibir[1], 0.38]} /> : null);
    }
    case 4: return makro([[19.42, [0.10, 1.58, 5.2], [0.10, 1.12, 0], 44], [20.2, [-0.40, 1.58, 7.0], [-0.35, 1.06, 0], 43], [21.2, [-0.15, 1.58, 6.2], [-0.10, 1.10, 0], 44], [22.0, [0.40, 1.58, 3.8], [0.42, 1.18, 0], 44], [23.62, [0.62, 1.58, 3.1], [0.62, 1.22, 0], 45]]);
    case 5: return makro([[23.62, [0.62, 1.58, 3.1], [0.62, 1.22, 0], 45], [25.0, [0.70, 1.58, 2.7], [0.70, 1.24, 0], 45], [26.3, [0.35, 1.58, 4.2], [0.35, 1.15, 0], 44], [27.7, [0.20, 1.58, 5.2], [0.15, 1.12, 0], 44], [28.92, [0.55, 1.58, 3.4], [0.55, 1.20, 0], 44]]);
    case 6: { // Mesir: EWS -> crane turun, pin kayu, palang
      const kunciY = seg(t, [[29.2, 0.70], [30.4, 0.86], [31.2, 1.12], [32.8, 1.12], [33.46, 0.96]]);
      const pinY = seg(t, [[30.4, 0], [31.2, 0.37], [32.9, 0.37], [33.46, 0.30]]);
      const palangX = seg(t, [[31.35, 0], [32.55, 0.55]]);
      const g1: V3 = [-0.72, kunciY, 0.42], g2: V3 = [-0.22, kunciY + 0.02, 0.42];
      const gJ: V3 = [1.30 + palangX, 1.22, 0.32];
      return {...lacak(t, [[28.92, [-1.2, 2.7, 8.8], [0.2, 1.50, 0], 41], [30.2, [-0.6, 2.0, 7.2], [0.15, 1.35, 0], 42], [31.4, [-0.3, 1.85, 7.0], [0.20, 1.32, 0], 43], [33.46, [0.0, 1.80, 7.0], [0.25, 1.30, 0], 44]]), cahaya: 'mesir',
        people: [
          {who: 'rakaMesir', p: [-1.02, 0, 0.55], view: 'front', seed: 3, gaze: [0.72, 1.6, 0], gripPts: {l: g1, r: g2},
            ...peran(t, [[28.92, 'pull', 'surprised'], [30.2, 'pull', 'rage'], [31.3, 'pull', 'grin'], [32.6, 'pull', 'happy']])},
          {who: 'juru', p: [1.45 + palangX * 0.82, 0, 0.50], view: 'front', seed: 8, gaze: [0.72, 1.5, 0],
            gripPts: {l: gJ}, pace: 1.6,
            ...peran(t, [[28.92, 'pull', 'neutral'], [31.35, 'walk', 'angry'], [32.55, 'pull', 'happy']])}],
        node: <group><Mesir pinY={pinY} palangX={palangX} kunciY={kunciY} kunciX={0.10}
          debu={denyut(t, 31.4, 32.9, 0.2)} t={t} />
          <Tinju p={g1} /><Tinju p={g2} /><Tinju p={gJ} /></group>};
    }
    case 7: { // meja 1861
      const maju = seg(t, [[36.15, 0.55], [37.45, 0.95]]);
      const mm: Mech = {pin: 'benar', maju, putar: 0,
        kunci: {j: 'benar', geser: geserDari(maju), dalamInti: true}};
      const grip: V3 = [1.12 + (-1.76 + geserDari(maju)) * 0.38, 1.55 - 0.54 * 0.38, 0.28];
      const xR = seg(t, [[33.46, -0.25], [35.0, -0.15], [36.15, grip[0] - 0.62], [38.16, grip[0] - 0.62]]);
      const pegang = t >= 35.7;
      return {...lacak(t, [[33.46, [-1.3, 1.95, 6.4], [-0.1, 1.25, 0], 43], [35.1, [-1.0, 1.90, 5.9], [0.05, 1.28, 0], 44], [36.4, [-0.7, 1.85, 5.4], [0.25, 1.30, 0], 44], [38.16, [-0.5, 1.80, 5.0], [0.40, 1.32, 0], 44]]), cahaya: 'dalam',
        people: [{who: 'rakaKunci', p: [xR, 0, 1.12], view: 'front', seed: 3, pace: 1.6,
          gaze: t < 35.5 ? [-0.85, 1.25, 0] : [1.12, 1.45, 0], gripPts: pegang ? {r: grip} : undefined,
          ...peran(t, [[33.46, 'walk', 'surprised'], [35.0, 'present', 'grin'], [35.7, 'walk', 'neutral'], [37.45, 'pull', 'grin']])}],
        node: <group><Meja1861 m={mm} />{pegang && <Tinju p={[grip[0], grip[1], 0.36]} r={0.046} />}</group>};
    }
    case 8: return makro([[38.16, [0.10, 1.58, 5.2], [0.10, 1.12, 0], 44], [39.0, [-0.40, 1.58, 7.6], [-0.40, 1.06, 0], 43], [39.8, [-0.40, 1.58, 7.4], [-0.35, 1.08, 0], 44], [40.8, [-0.25, 1.58, 6.8], [-0.20, 1.08, 0], 44], [42.0, [0.0, 1.58, 5.8], [0.05, 1.12, 0], 44], [43.30, [0.45, 1.58, 3.6], [0.48, 1.20, 0], 44]],
      [rakaMakro(t, kepala, t < 40.35 && kepala2 ? {gripPts: {r: kepala, l: kepala2}} : {})],
      t < 40.35 && kepala2 ? <Tinju p={[kepala2[0], kepala2[1], kepala2[2] + 0.07]} /> : null);
    case 9: return makro([[43.30, [0.45, 1.58, 3.6], [0.48, 1.20, 0], 44], [44.6, [0.52, 1.58, 3.0], [0.52, 1.23, 0], 45], [45.6, [0.35, 1.58, 3.1], [0.35, 1.22, 0], 45], [46.92, [0.45, 1.58, 3.3], [0.48, 1.20, 0], 44]]);
    case 10: return makro([[46.92, [0.52, 1.58, 3.2], [0.52, 1.22, 0], 44], [47.8, [0.52, 1.58, 3.4], [0.52, 1.20, 0], 44], [49.2, [0.25, 1.58, 4.6], [0.25, 1.14, 0], 44], [51.40, [0.10, 1.58, 5.4], [0.10, 1.12, 0], 44]]);
    case 11: return makro([[51.40, [0.10, 1.58, 5.4], [0.10, 1.12, 0], 44], [53.3, [0.05, 1.60, 5.0], [0.15, 1.14, 0], 44], [55.2, [-1.30, 1.85, 4.4], [0.25, 1.18, 0], 44], [57.62, [-1.55, 1.78, 4.2], [0.28, 1.16, 0], 44]]);
    case 12: { // kam menarik palang, baru daun membuka
      const palang = seg(t, [[58.15, 0], [59.45, 1]]);
      const daun = seg(t, [[59.75, 0], [61.02, 0.92]]);
      const gripK: V3 = [-0.06, 1.47, 0.30];
      const dorong = sm(cl((t - 59.55) / 0.35));
      const grip = l3(gripK, [-0.10, 1.22, 0.75], dorong);
      const xR = seg(t, [[57.62, -0.52], [59.55, -0.52], [61.02, -0.62]]);
      return {...lacak(t, [[57.62, [0.15, 1.65, 6.4], [0.20, 1.10, 0], 44], [58.8, [0.25, 1.62, 6.0], [0.30, 1.12, 0], 44], [59.7, [0.25, 1.68, 6.2], [0.20, 1.10, 0], 43], [61.02, [-0.10, 1.72, 7.2], [0.10, 1.08, 0], 42]]), cahaya: 'luar',
        people: [{who: 'rakaKunci', p: [xR, 0, 0.62], view: 'front', seed: 3, pace: 1.7, gaze: [1.1, 1.3, 0],
          gripPts: {r: grip}, ...peran(t, [[57.62, 'pull', 'grin'], [59.55, 'walk', 'happy']])}],
        node: <group><TepiPintu m={m} palang={palang} daun={daun} cahaya={daun} /><Tinju p={grip} /></group>};
    }
    default: { // interior: bukti lima celah, kunci tetap di pintu, Raka masuk bidang cahaya
      const grip: V3 = [-1.87, 1.34, -0.05];
      const pegang = t < 62.45;
      const xR = seg(t, [[61.02, -2.22], [62.45, -2.22], [63.9, -0.55], [64.7, -0.25], [65.21, -0.25]]);
      return {...lacak(t, [[61.02, [-1.35, 1.58, 4.4], [-1.35, 1.16, -0.4], 45], [62.3, [-1.25, 1.58, 4.8], [-1.25, 1.14, -0.4], 44],
          [63.6, [-0.70, 1.68, 6.4], [-0.60, 1.08, 0], 43], [64.5, [-0.40, 1.68, 6.6], [-0.35, 1.06, 0], 42],
          [65.21, [-0.30, 1.60, 5.6], [-0.28, 1.04, 0], 44]]), cahaya: 'dalam',
        people: [{who: 'rakaKunci', p: [xR, 0, 0.28], view: 'front', seed: 3, pace: 1.7,
          gaze: t < 62.45 ? [-1.25, 1.5, -0.4] : 'cam', gripPts: pegang ? {r: grip} : undefined,
          ...peran(t, [[61.02, 'pull', 'neutral'], [62.0, 'pull', 'proud'], [62.45, 'walk', 'proud'],
            [64.0, 'walk', 'happy'], [64.7, 'present', 'happy']])}],
        node: <group><Interior m={m} daun={0.15} />{pegang && <Tinju p={[grip[0], grip[1], 0.04]} r={0.048} />}</group>};
    }
  }
}

const CamRig: React.FC<{s: Shot}> = ({s}) => {
  const {camera} = useThree();
  const c = camera as THREE.PerspectiveCamera;
  c.position.set(s.look[0] + (s.cam[0] - s.look[0]) * 0.86, s.look[1] + (s.cam[1] - s.look[1]) * 0.86, s.look[2] + (s.cam[2] - s.look[2]) * 0.86); c.fov = (s.fov ?? 44) + 9; c.lookAt(s.look[0], s.look[1] + 0.10, s.look[2]); c.updateProjectionMatrix();
  return null;
};
const CAHAYA = {
  luar: {sun: [8, 11, 7] as V3, i: 3.4, hemi: ['#7fa8e0', '#cbb28a', 0.95] as any, isi: 0.95, langit: true},
  makro: {sun: [-7, 8, 6] as V3, i: 3.3, hemi: ['#b8cce4', '#8a6a4a', 0.75] as any, isi: 0.7, langit: false},
  mesir: {sun: [-7, 12, 7] as V3, i: 3.6, hemi: ['#8fb4e0', '#dcbd8a', 0.95] as any, isi: 0.85, langit: true},
  dalam: {sun: [-6, 8, 6] as V3, i: 3.0, hemi: ['#c4d4e8', '#8a6a4a', 0.85] as any, isi: 0.8, langit: false},
};
const Scene: React.FC<{t: number; f: number; take: number}> = ({t, f, take}) => {
  const s = sceneAt(t, take), c = CAHAYA[s.cahaya];
  const cam = new THREE.Vector3(...s.cam);
  return <>
    {c.langit ? <Sky /> : <color attach="background" args={['#efe3c8']} />}
    {c.langit && <fog attach="fog" args={['#9db4cc', 26, 80]} />}
    <CamRig s={s} />
    <hemisphereLight args={c.hemi} />
    <directionalLight position={c.sun} intensity={c.i} color="#fff0d2" castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12}
      shadow-camera-bottom={-12} shadow-camera-near={1} shadow-camera-far={45} shadow-bias={-0.0003} shadow-normalBias={0.02} />
    <directionalLight position={[-7, 3, 10]} intensity={c.isi} color="#dfe9f5" />
    {s.node}
    {s.people.map((p, i) => <Character key={i} c={p} f={f} cam={cam} />)}
  </>;
};

// 13 dissolve 3-6 frame; take lama dan baru sama-sama dievaluasi pada t berjalan
const DIS = [0, 4, 4, 4, 4, 4, 6, 6, 6, 3, 3, 4, 4, 4];
export const Video: React.FC = () => {
  const f = useCurrentFrame(), {width, height} = useVideoConfig();
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => { document.fonts.load('400 80px "Archivo Black"').then(() => document.fonts.ready).then(() => { setReady(true); continueRender(h); }); }, [h]);
  if (!ready) return null;
  const t = f / 30;
  let take = TAKES.findIndex((a, i) => i < 14 && t >= a && t < TAKES[i + 1]);
  if (take < 0) take = 13;
  const batas = TAKES[take], lama = DIS[take] / 30, dis = take > 0 && t < batas + lama;
  const cap = CAPS.find(([, a, bb]) => t >= a && t < bb) ?? CAPS.find(([, a, bb]) => t >= a && t <= bb + 0.10);
  const k = width / 1080;
  const canvas = (tk: number) => (
    <ThreeCanvas width={width} height={height} shadows="soft"
      gl={{antialias: true, toneMapping: THREE.NoToneMapping}} camera={{fov: 44, near: 0.05, far: 400}}>
      <Scene t={t} f={f} take={tk} />
    </ThreeCanvas>);
  return <AbsoluteFill style={{backgroundColor: '#2c5ca8'}}>
    <Audio src={staticFile('audio.wav')} />
    {dis && <div style={{position: 'absolute', inset: 0}}>{canvas(take - 1)}</div>}
    <div style={{position: 'absolute', inset: 0, opacity: dis ? cl((t - batas) / lama) : 1}}>{canvas(take)}</div>
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none',
      background: 'radial-gradient(ellipse 82% 70% at 50% 42%, rgba(255,240,210,0.05) 0%, rgba(0,0,0,0) 60%, rgba(20,20,54,0.16) 100%)'}} />
    {cap && <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.708, transform: 'translateY(-50%)', textAlign: 'center',
      fontFamily: '"Archivo Black", Impact, sans-serif', fontSize: Math.min(70, 1020 / (cap[0].length * 0.66)) * k, whiteSpace: 'nowrap', lineHeight: 1.1, color: '#fff', letterSpacing: 0.5 * k,
      WebkitTextStroke: `${11 * k}px #000`, paintOrder: 'stroke fill', textShadow: `0 ${4 * k}px 0 rgba(0,0,0,.5)`, padding: `0 ${46 * k}px`}}>
      {cap[0].toLowerCase()}</div>}
  </AbsoluteFill>;
};
