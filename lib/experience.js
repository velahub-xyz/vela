// @ts-nocheck
/* WebGL scroll experience: a night sky of stars (the agents) linked into constellations */
import * as THREE from 'three';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {CustomEase} from 'gsap/CustomEase';
import Lenis from 'lenis';

let started = false;

export async function runExperience() {
if (started) return; // guard against React StrictMode double-mount
started = true;

const IMG = {"sky-up.jpg":"/images/sky-up.webp","moon.jpg":"/images/moon.webp","dawn.jpg":"/images/dawn.webp","crystals.jpg":"/images/crystals.webp"};
const Q = new URLSearchParams(location.search);
gsap.registerPlugin(ScrollTrigger, CustomEase);
ScrollTrigger.config({ignoreMobileResize: true});
CustomEase.create('camInOut', 'M0,0 C0.1,0 0.1,0.1 0.5,0.5 0.9,0.9 0.9,1 1,1');
CustomEase.create('customInOut', 'M0,0 C0.32,0.02 0,1 1,1');

const V3 = THREE.Vector3, V2 = THREE.Vector2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const map = (v, a, b, c, d) => c + (v - a) * (d - c) / (b - a);
const fract = x => x - Math.floor(x);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const rr = (a, b) => a + (b - a) * rnd();
const REC = Q.has('rec'); // recording only: tighter scrub + static grain so the 7 s take stays readable and small
const SCRUB = REC ? .6 : 1.5;
const isTouch = matchMedia('(hover: none)').matches;
const isMobile = innerWidth < 744;

/* ---------------- scene data (exported camera/paths/instances) ---------------- */
const DATA = {"s1":{"camera":{"focal-length":[[80,0],[80,0.0693]],"film-gauge":100,"cam-marker":[[0,0],[1,1]],"tgt-marker":[[0,0],[1,1]],"ui-marker":[[0,0],[0.3686,0.3686]],"cam-path":[[0,-16.1408,0],[0,-7.9607,0]],"tgt-path":[[0,-9.3537,0],[0,-0.5669,0]]},"empties":{"shoal":[[-0.1145,-6.0547,0],[0,0,0,1],[1,1,1]],"surface":[[0,0,0],[0,0.9571,0,0.2899],[1,1,1]]},"paths":{},"objects":{"sardine-low":[[0,0,0],[0,0,0,1],[1,1,1]]},"instances":{}},"s2":{"camera":{"focal-length":[[65,-0.0017],[80,1]],"film-gauge":100,"cam-marker":[[0,0],[0,0.596],[1,1]],"tgt-marker":[[0,0],[0,0.596],[1,1]],"ui-marker":[[0,0.0818],[0,0.207],[0,0.3322],[0,0.4574],[0,0.5826],[0.3044,0.7162]],"cam-path":[[0,-4.7923,-23.277],[0.285,-3.8584,-22.0058],[0.8017,-3.729,-20.9838],[0.9678,-4.6098,-20.7366],[0.9688,-7.3717,-20.7359]],"tgt-path":[[0,-4.7923,-17.8219],[0.5203,-4.4738,-17.8219],[1.2697,-4.4301,-17.8219],[1.6758,-4.8978,-17.8219],[1.7095,-5.8607,-17.8219],[1.7095,-8.4414,-17.8219]]},"empties":{"surface":[[0,0,0],[0,0.7071,0,-0.7071],[1,1,1]]},"paths":{"sardine-low-1":[[3.9386,-4.3706,-20.5378],[0.2552,-6.0128,-20.299],[-4.2074,-6.1072,-19.7174]],"sardine-low-2":[[-4.0513,-3.9438,-18.7252],[-2.2827,-3.2139,-17.2501],[0.4138,-4.7276,-13.6991]],"sardine-low-2-pat":[[0.8226,-3.8194,-13.3795],[3.2274,-3.8977,-15.9616],[4.6625,-5.4632,-18.9568]],"sardine-low-3":[[0.8226,-3.8194,-13.3795],[3.2274,-3.8977,-15.9616],[4.6625,-5.4632,-18.9568]]},"objects":{"earth":[[0,-4.7923,-17.8219],[-0.159,0,0,0.9873],[2.834,2.834,2.834]],"sardine-low":[[0,0,0],[0,0,0,1],[1,1,1]]},"instances":{}},"s3":{"camera":{"focal-length":[[80,0],[80,0.0763]],"film-gauge":100,"cam-marker":[[0,0],[1,1]],"tgt-marker":[[0,0],[1,1]],"ui-marker":[[0.2902,0.2892],[0.8276,0.8273]],"cam-path":[[0,41.3504,-25],[0,-12.7566,-25]],"tgt-path":[[0,50.0032,0],[0,-20.2228,0]]},"empties":{"birds":[[-10.934,8.8948,10.2434],[-0.0505,-0.0565,-0.0221,0.9969],[1.5503,1.5503,1.5503]],"surface":[[0,0,0],[0,0.7071,0,-0.7071],[1,1,1]]},"paths":{"sardine-low-1":[[-27.1326,-7.5064,10.0115],[-18.4386,-5.5285,13.842],[-5.9891,-5.7797,13.0373],[-9.7526,-10.8618,6.8248],[-23.2146,-11.149,5.3777]],"seagul-1":[[-62.4246,34.883,36.2124],[-41.4013,41.6774,6.9572],[-6.7597,39.4798,35.2546],[-34.7444,34.8221,64.1752]],"seagul-2":[[-2.5218,45.2605,90.0159],[27.4012,49.1621,48.127],[76.134,47.9214,88.2157],[36.516,47.6197,129.3197]]},"objects":{"sardine-low":[[0,0,0],[0,0,0,1],[1,1,1]],"seagul":[[-1.9512,4.7796,-14.0071],[0,0,0,1],[1,1,1]]},"instances":{}},"s4":{"camera":{"focal-length":[[80,0],[80,0.0238]],"film-gauge":100,"cam-marker":[[0,0],[1,1]],"tgt-marker":[[0,-0.0013],[1,0.8048],[1,1]],"ui-marker":[[0.2003,0.2003],[0.4982,0.4981],[0.6809,0.6809],[0.8311,0.831],[0.9287,0.9287]],"cam-path":[[0,-6,55.1432],[0,-6,-0.0855],[0,-6,-1.8722],[-1.2914,-5.9606,-2.3088],[-1.7217,-5.921,-1.4372],[-1.5363,-5.8354,-0.1971],[-0.7147,-5.675,0.7562],[0.1514,-5.5373,1.1893],[2.1304,-5.4238,1.3347],[2.9056,-7.2787,1.0157],[2.9056,-10.0813,1.0157]],"tgt-path":[[0,-6,61.9111],[0,-6,56.8927],[0,-6,16.9843],[0,-6,5.7415],[0,-6,0.0024]]},"empties":{},"paths":{},"objects":{"krill-inside":[[0,0,0],[0,0,0,1],[1,1,1]],"phyto1":[[0,-6,39.6839],[0,0.7071,-0.7071,0],[0.2161,0.2161,0.2161]]},"instances":{"whale":[[[0.2293,-5.782,0.121],[0,-0.866,0,0.5],[0.1302,0.1302,0.1302]],[[-2.4474,-4.9895,-1.0082],[0,-0.866,0,0.5],[0.1053,0.1053,0.1053]],[[-4.0729,-7.0073,-0.5384],[0,-0.866,0,0.5],[0.1165,0.1165,0.1165]],[[0.0943,-7.2004,-1.3249],[0,-0.866,0,0.5],[0.1216,0.1216,0.1216]],[[-2.7921,-6.1997,-2.9492],[0,-0.866,0,0.5],[0.1165,0.1165,0.1165]],[[-5.4375,-5.3861,-0.6226],[0,-0.866,0,0.5],[0.1053,0.1053,0.1053]],[[-0.2489,-5.3505,-2.7199],[0,-0.866,0,0.5],[0.07,0.07,0.07]],[[0.9414,-4.1919,-1.9893],[0,-0.866,0,0.5],[0.07,0.07,0.07]],[[-2.8148,-7.8463,-2.4112],[0,-0.866,0,0.5],[0.1165,0.1165,0.1165]],[[1.0631,-6.0137,-1.8668],[0,-0.866,0,0.5],[0.1216,0.1216,0.1216]],[[-2.2466,-5.405,0.8027],[0,-0.866,0,0.5],[0.0577,0.0577,0.0577]]],"krill":[[[0,-5.7859,24.6423],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[-2.2518,-4.9732,24.6505],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[0.8212,-6.878,22.9805],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[-2.2213,-6.8306,23.4943],[0,-0.866,0,0.5],[0.2069,0.2069,0.2069]],[[3.6298,-5.9894,28.446],[0,-0.866,0,0.5],[0.2106,0.2106,0.2106]],[[1.1569,-4.2863,28.9657],[0,-0.866,0,0.5],[0.316,0.316,0.316]],[[3.8022,-6.7705,27.2957],[0,-0.866,0,0.5],[0.1524,0.1524,0.1524]],[[6.5491,-4.5357,30.8806],[0,-0.866,0,0.5],[0.2067,0.2067,0.2067]],[[1.5946,-6.4361,27.7526],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[2.4595,-4.2909,25.8272],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[-2.5749,-6.195,27.4209],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[-4.9109,-5.4137,28.3336],[0,-0.866,0,0.5],[0.1828,0.1828,0.1828]],[[-1.3317,-3.9771,27.0224],[0,-0.866,0,0.5],[0.1971,0.1971,0.1971]],[[-1.4299,-7.7107,29.5103],[0,-0.866,0,0.5],[0.2016,0.2016,0.2016]],[[-4.9688,-6.5413,27.1204],[0,-0.866,0,0.5],[0.2696,0.2696,0.2696]],[[-5.171,-4.834,24.7626],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[-1.774,-8.2432,25.9394],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[-4.663,-6.7618,23.5495],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[1.3503,-5.3962,22.9211],[0,-0.866,0,0.5],[0.1732,0.1732,0.1732]],[[-2.7071,-7.0425,20.9801],[0,-0.866,0,0.5],[0.1381,0.1381,0.1381]],[[-0.0917,-4.2971,21.3226],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[-2.261,-4.2971,22.2908],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[4.0247,-6.1294,25.0441],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[2.059,-7.1834,21.8016],[0,-0.866,0,0.5],[0.1624,0.1624,0.1624]],[[1.1007,-3.5457,25.981],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[-4.3559,-5.926,21.8712],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[-2.4112,-5.2812,30.1083],[0,-0.866,0,0.5],[0.1832,0.1832,0.1832]],[[2.0823,-5.2812,31.4068],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[4.218,-5.2812,31.3556],[0,-0.866,0,0.5],[0.1867,0.1867,0.1867]],[[4.6426,-5.0472,23.7933],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[-0.44,-8.5672,22.3821],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[3.1051,-6.5197,21.4927],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[4.0544,-3.6935,22.8033],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[2.6659,-4.5139,22.3837],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[-3.4825,-8.5197,22.8959],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[2.541,-8.4596,26.6973],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[-2.6912,-9.3999,28.9119],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[-3.0352,-9.9323,25.341],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[-5.9242,-8.4509,22.9511],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[-3.9683,-8.7316,20.3817],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[2.5278,-8.4619,23.711],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[3.9361,-7.9837,23.4021],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[5.6959,-6.9469,29.3327],[0,-0.866,0,0.5],[0.3211,0.3211,0.3211]],[[6.2892,-8.1672,27.7917],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[5.486,-5.2337,26.9607],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[6.1611,-7.1331,25.9465],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[-1.9691,-3.5924,19.966],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]],[[-5.1783,-4.2725,20.0227],[0,-0.866,0,0.5],[0.2312,0.2312,0.2312]]],"sardine":[[[0.1138,-5.7676,12.7738],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[1.4285,-4.6984,12.6585],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[-1.0139,-4.7221,13.216],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[-0.6342,-7.1794,11.3642],[0,0.5,0,0.866],[1.6552,1.6551,1.6551]],[[3.4916,-5.6152,15.1383],[0,0.5,0,0.866],[1.7686,1.7686,1.7686]],[[1.7018,-5.2768,15.1899],[0,0.5,0,0.866],[1.6598,1.6598,1.6598]],[[1.6132,-6.4381,13.9864],[0,0.5,0,0.866],[1.8559,1.8559,1.8559]],[[-0.7057,-6.598,14.9674],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[-2.8856,-5.6877,14.9336],[0,0.5,0,0.866],[1.3729,1.3728,1.3728]],[[-3.43,-6.4319,13.5592],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[0.0739,-3.7788,16.3381],[0,0.5,0,0.866],[1.7491,1.7491,1.7491]],[[1.6777,-4.7223,9.3552],[0,0.5,0,0.866],[1.6867,1.6867,1.6867]],[[-4.1761,-4.2918,11.9982],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[-2.3848,-5.2006,10.2251],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[2.9686,-5.0278,11.6784],[0,0.5,0,0.866],[2.2222,2.2221,2.2221]],[[3.0857,-6.671,12.7267],[0,0.5,0,0.866],[1.8673,1.8673,1.8673]],[[0.5983,-7.6241,10.5265],[0,0.5,0,0.866],[1.8043,1.8043,1.8043]],[[-3.5056,-7.1185,12.4202],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[-0.9026,-4.0141,9.7944],[0,0.5,0,0.866],[1.2101,1.2101,1.2101]],[[-1.5319,-7.6983,8.4687],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[1.4491,-7.0915,11.5896],[0,0.5,0,0.866],[1.0193,1.0193,1.0193]],[[4.4543,-4.4849,13.3211],[0,0.5,0,0.866],[1.236,1.236,1.236]],[[6.0889,-5.6562,15.8013],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[4.5452,-5.0559,15.8529],[0,0.5,0,0.866],[1.4639,1.4639,1.4639]],[[4.4719,-6.1775,14.6494],[0,0.5,0,0.866],[2.1843,2.1842,2.1842]],[[5.5659,-5.0687,12.3415],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[5.8308,-6.2035,13.3897],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[3.1702,-7.6922,11.1896],[0,0.5,0,0.866],[2.3304,2.3304,2.3304]],[[4.1145,-7.1099,12.2527],[0,0.5,0,0.866],[1.4928,1.4928,1.4928]],[[-0.1559,-2.8256,12.0241],[0,0.5,0,0.866],[1.9778,1.9778,1.9778]],[[-2.771,-3.6005,12.4697],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[-0.3495,-2.7697,8.6877],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[-4.1671,-2.9474,11.3307],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[-4.2725,-4.0501,9.5577],[0,0.5,0,0.866],[1.4424,1.4424,1.4424]],[[2.029,-3.4754,11.061],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[-1.9834,-3.3317,9.1262],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[1.0502,-3.0854,14.2267],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[6.4394,-3.3154,15.6416],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[4.1768,-2.9055,16.1204],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[5.8729,-3.4915,12.3384],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[1.9681,-1.4229,14.9813],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[-0.9095,-3.543,13.6395],[0,0.5,0,0.866],[2.1978,2.1977,2.1977]],[[7.6325,-3.7812,14.6616],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[4.3715,-3.019,12.8502],[0,0.5,0,0.866],[1.4155,1.4154,1.4154]],[[9.0366,-3.3564,16.3047],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[-5.8058,-5.7817,14.9336],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[-5.9095,-6.9551,13.559],[0,0.5,0,0.866],[1.5371,1.5371,1.5371]],[[-3.8026,-5.448,8.2707],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[-3.7761,-7.9437,11.44],[0,0.5,0,0.866],[1.6547,1.6547,1.6547]],[[-4.8839,-7.1854,8.9016],[0,0.5,0,0.866],[1.443,1.4429,1.4429]],[[0.4452,-8.0283,8.9016],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[3.1838,-7.8373,8.9016],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[3.8984,-2.813,11.061],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[6.0081,-7.4162,12.2527],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[-4.1876,-8.1582,8.4687],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]],[[-6.6309,-6.2076,10.9143],[0,0.5,0,0.866],[1.9212,1.9212,1.9212]]]}}};

/* ---------------- renderer ---------------- */
const canvas = document.querySelector('canvas.webgl');
const renderer = new THREE.WebGLRenderer({canvas, antialias: false, powerPreference: 'high-performance'});
const DPR = Math.min(devicePixelRatio, isMobile ? 1.75 : 1.5);
renderer.setPixelRatio(DPR);
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
const W = {w: innerWidth, h: innerHeight};
const pointer = {gl: new V2(0, 0), prev: new V2(0, 0), px: new V2(-1, -1), moved: false};
addEventListener('pointermove', e => {
  pointer.gl.set(e.clientX / W.w * 2 - 1, -(e.clientY / W.h) * 2 + 1);
  pointer.px.set(e.clientX, e.clientY); pointer.moved = true;
});

const globalU = {uTime: {value: 0}, uResolution: {value: new V2(W.w, W.h)}};
const rtOpts = {type: THREE.HalfFloatType, colorSpace: THREE.LinearSRGBColorSpace, depthBuffer: true};
const makeRT = () => new THREE.WebGLRenderTarget(W.w * DPR, W.h * DPR, rtOpts);

/* ---------------- loading ---------------- */
const manager = new THREE.LoadingManager();
let loadedFrac = 0;
manager.onProgress = (u, l, t) => { loadedFrac = l / t; };
const texLoader = new THREE.TextureLoader(manager);
const tex = (f, srgb = true) => { const t = texLoader.load(IMG[f]); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

/* soft round sprite points (snow, motes, bokeh) */
function pointsMat({color = 0xeeeff2, opacity = .16, size = 1, soft = .5, fog = true} = {}) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog,
    uniforms: {...THREE.UniformsLib.fog, uColor: {value: new THREE.Color(color)}, uOpacity: {value: opacity}, uSize: {value: size}, uSoft: {value: soft}, uScale: {value: W.h * DPR / 2}, uTime: globalU.uTime, uFall: {value: 0}},
    vertexShader: `attribute float aSize;attribute vec3 aRand;uniform float uSize,uScale,uTime,uFall;varying float vA;
      #include <fog_pars_vertex>
      void main(){vec3 p=position;p.y-=uFall*uTime*(.4+aRand.x*.6);p.x+=sin(uTime*.3+aRand.y*6.28)*.25*uFall;p.y=mod(p.y+aRand.z,aRand.z*2.)-aRand.z;
      vec4 mvPosition=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;gl_PointSize=uSize*aSize*uScale/-mvPosition.z;vA=1.;
      #include <fog_vertex>
      }`,
    fragmentShader: `uniform vec3 uColor;uniform float uOpacity,uSoft;varying float vA;
      #include <fog_pars_fragment>
      void main(){float d=length(gl_PointCoord-.5)*2.;float a=1.-smoothstep(1.-uSoft,1.,d);gl_FragColor=vec4(uColor,a*uOpacity);
      #include <fog_fragment>
      }`
  });
}
function pointsGeo(n, fn) {
  const pos = new Float32Array(n * 3), size = new Float32Array(n), rand = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const o = fn(i); pos.set(o.p, i * 3); size[i] = o.s; rand.set(o.r || [rnd(), rnd(), 1e4], i * 3); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
  g.setAttribute('aRand', new THREE.BufferAttribute(rand, 3));
  return g;
}

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new V3(), _p = new V3(), _x = new V3(), _y = new V3(), _z = new V3();

/* ---------------- stars: each one an agent, linked into constellations ---------------- */
// Replaces the bird meshes. A Stars object takes a position and a size per star every frame (like the old
// setBird calls) and draws them as glowing points, plus thin lines between neighbours: the constellations.
const STAR_VERT = `attribute float aSize;attribute vec3 aRand;uniform float uScale;uniform vec2 uNear,uFar;varying float vFade;varying vec3 vRand;
  void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;float z=-mv.z;
  gl_PointSize=min(aSize*uScale/z,320.);vRand=aRand;
  vFade=(uNear.y>0.?smoothstep(uNear.x,uNear.y,z):1.)*(1.-smoothstep(uFar.x,uFar.y,z));}`;
const STAR_FRAG = `uniform float uOpacity,uTime;varying float vFade;varying vec3 vRand;
  void main(){vec2 p=gl_PointCoord-.5;float d=length(p)*2.;if(d>1.)discard;
  float core=smoothstep(.2,0.,d);float halo=pow(1.-d,3.)*.5;
  float spike=(max(0.,1.-abs(p.x)*26.)+max(0.,1.-abs(p.y)*26.))*pow(1.-d,2.)*.55;
  float tw=.7+.3*sin(uTime*(1.1+vRand.x*2.3)+vRand.y*6.283);
  vec3 col=mix(vec3(1.,.96,.9),vec3(.8,.87,1.),vRand.z);
  gl_FragColor=vec4(col*(core*1.4+halo+spike)*tw*uOpacity*vFade,1.);}`;
const starU = () => ({uTime: globalU.uTime, uScale: {value: W.h * DPR / 2}, uOpacity: {value: 1}, uNear: {value: new V2(0, 0)}, uFar: {value: new V2(1e5, 2e5)}});
const allStarMats = [];

// nearest-neighbour pairs (k per point, closer than max), each pair once
function nearPairs(pts, k, max, n = pts.length, out = []) {
  const seen = new Set();
  for (let i = 0; i < n; i++) {
    const best = [];
    for (let j = 0; j < n; j++) {
      if (j === i) continue;
      const d = pts[i].distanceToSquared(pts[j]);
      if (d > max * max) continue;
      if (best.length < k) { best.push([d, j]); best.sort((a, b) => a[0] - b[0]); }
      else if (d < best[k - 1][0]) { best[k - 1] = [d, j]; best.sort((a, b) => a[0] - b[0]); }
    }
    for (const [, j] of best) { const key = i < j ? i * 65536 + j : j * 65536 + i; if (!seen.has(key)) { seen.add(key); out.push(i, j); } }
  }
  return out;
}

class Stars {
  constructor(count, {size = 1, near = null, far = null, pairs = null, link = null, linkOpacity = .4} = {}) {
    this.n = count; this.size = size; this.link = link; this.linkOpacity = linkOpacity; this.opacity = 1;
    this.pos = Array.from({length: count}, () => new V3(0, -1e4, 0));
    this.vis = new Float32Array(count).fill(1);
    this.base = new Float32Array(count); for (let i = 0; i < count; i++) this.base[i] = rr(.7, 1.35) * (rnd() < .08 ? 1.8 : 1);
    const g = new THREE.BufferGeometry();
    this.aPos = new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.aSize = new THREE.BufferAttribute(new Float32Array(count), 1).setUsage(THREE.DynamicDrawUsage);
    const rand = new Float32Array(count * 3); for (let i = 0; i < count * 3; i++) rand[i] = rnd();
    g.setAttribute('position', this.aPos); g.setAttribute('aSize', this.aSize); g.setAttribute('aRand', new THREE.BufferAttribute(rand, 3));
    this.u = starU(); if (near) this.u.uNear.value.set(...near); if (far) this.u.uFar.value.set(...far);
    const mat = new THREE.ShaderMaterial({transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: this.u, vertexShader: STAR_VERT, fragmentShader: STAR_FRAG});
    allStarMats.push(mat);
    this.points = new THREE.Points(g, mat); this.points.frustumCulled = false;
    this.obj = new THREE.Group(); this.obj.add(this.points);
    // lines: static pairs, or recomputed each frame among the first link.m stars
    this.pairs = pairs; const segs = pairs ? pairs.length / 2 : link ? link.m * link.k : 0;
    if (segs) {
      const lg = new THREE.BufferGeometry();
      this.lPos = new THREE.BufferAttribute(new Float32Array(segs * 6), 3).setUsage(THREE.DynamicDrawUsage);
      this.lCol = new THREE.BufferAttribute(new Float32Array(segs * 6), 3).setUsage(THREE.DynamicDrawUsage);
      lg.setAttribute('position', this.lPos); lg.setAttribute('color', this.lCol);
      this.lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending}));
      this.lines.frustumCulled = false; this.obj.add(this.lines);
      this._near = this.u.uNear.value; this._far = this.u.uFar.value;
    }
  }
  set(i, p, scale, vis = 1) { this.pos[i].copy(p); this.aSize.array[i] = scale * this.size * this.base[i]; this.vis[i] = vis; }
  setOpacity(v) { this.opacity = v; this.u.uOpacity.value = v; this.obj.visible = v > .001; }
  update(camera) {
    const P = this.aPos.array;
    for (let i = 0; i < this.n; i++) { const p = this.pos[i]; P[i * 3] = p.x; P[i * 3 + 1] = p.y; P[i * 3 + 2] = p.z; }
    this.aPos.needsUpdate = true; this.aSize.needsUpdate = true;
    if (!this.lines) return;
    const pr = this.pairs || nearPairs(this.pos, this.link.k, this.link.max, this.link.m);
    const L = this.lPos.array, C = this.lCol.array, max = this.link ? this.link.max : 0;
    let s = 0;
    for (let q = 0; q < pr.length; q += 2) {
      const a = this.pos[pr[q]], b = this.pos[pr[q + 1]];
      let k = this.linkOpacity * this.opacity * Math.min(this.vis[pr[q]], this.vis[pr[q + 1]]);
      if (max) k *= 1 - a.distanceTo(b) / max;
      if (camera) { // same near / far fade as the stars
        const z = Math.min(a.distanceTo(camera.position), b.distanceTo(camera.position));
        if (this._near.y > 0) k *= THREE.MathUtils.smoothstep(z, this._near.x, this._near.y);
        k *= 1 - THREE.MathUtils.smoothstep(z, this._far.x, this._far.y);
      }
      if (k <= .002) continue;
      L.set([a.x, a.y, a.z, b.x, b.y, b.z], s * 6);
      C.fill(k, s * 6, s * 6 + 6);
      s++;
    }
    this.lines.geometry.setDrawRange(0, s * 2);
    this.lPos.needsUpdate = true; this.lCol.needsUpdate = true;
  }
}

/* ---------------- brownian camera motion ---------------- */
class Brownian {
  constructor() { this.t = rnd() * 100; this.matrix = new THREE.Matrix4(); this.e = new THREE.Euler(); this.q = new THREE.Quaternion(); this.p = new V3(); }
  n(t, k) { return (Math.sin(t * 1.0 + k) * .5 + Math.sin(t * 2.31 + k * 1.7) * .3 + Math.sin(t * 4.17 + k * 2.3) * .2); }
  update(dt, pa, ra, pf, rf) {
    this.t += dt;
    const tp = this.t * pf * 6.283, tr = this.t * rf * 6.283;
    this.p.set(this.n(tp, 1) * pa, this.n(tp, 7) * pa, this.n(tp, 13) * pa);
    this.e.set(this.n(tr, 3) * ra, this.n(tr, 5) * ra, this.n(tr, 11) * ra * .5);
    this.matrix.compose(this.p, this.q.setFromEuler(this.e), _s.set(1, 1, 1));
  }
}

/* ---------------- UI blocks ---------------- */
function lines(el) { return el ? [...el.querySelectorAll('.l')].length ? [...el.querySelectorAll('.l')] : [el] : []; }
function fadeUp(tl, el, pos, stagger = .1) {
  if (!el) return; tl.fromTo(lines(el), {y: 30, autoAlpha: 0}, {y: 0, autoAlpha: 1, duration: 1, ease: 'customInOut', stagger}, pos);
  if (el.querySelector('.l')) tl.set(el, {autoAlpha: 1}, pos);
}
const vw = () => W.w / 100;
class Block {
  constructor(el, kind, th = {}) {
    this.el = el; this.kind = kind;
    this.thresholdIn = th.in ?? .15; this.thresholdOut = th.out ?? .15; this.thresholdVisible = th.vis ?? 0;
    this.build();
  }
  build() {
    const el = this.el, k = this.kind;
    if (this.tl) { this.tl.kill(); }
    const tl = this.tl = gsap.timeline({paused: true, defaults: {ease: 'none'}});
    if (k === 'landing' || k === 'intro1') {
      const inner = el.querySelector('.inner');
      tl.fromTo(inner, {scale: .8}, {scale: 1.1, duration: 1}, 0)
        .fromTo(inner, {autoAlpha: 0}, {autoAlpha: 1, duration: .3333}, 0)
        .fromTo(inner, {autoAlpha: 1}, {autoAlpha: 0, overwrite: false, immediateRender: false, duration: .3333}, .666);
      if (k === 'landing') tl.fromTo('.js-scroll-prompt', {autoAlpha: 1}, {autoAlpha: 0, duration: .3, immediateRender: false}, .666);
    } else if (k === 'question') {
      const mq = W.w < 744 ? [45, 55] : W.w < 1024 ? [50, 48] : [50, 40];
      const t = el.querySelector('.t'), p = el.querySelector('.persp');
      tl.set(p, {perspective: '60rem'})
        .fromTo(t, {x: -mq[0] * vw(), rotateY: -mq[1], z: -400, transformOrigin: 'center'}, {x: 0, rotateY: 0, z: 0, duration: 1.5, ease: 'sine.out'})
        .fromTo(t, {autoAlpha: 0}, {autoAlpha: 1, duration: 1, ease: 'sine.out'}, '<+=0.5')
        .to(t, {x: mq[0] * vw(), rotateY: mq[1], z: -400, duration: 1.5, ease: 'sine.in'})
        .to(t, {autoAlpha: 0, duration: 1, ease: 'sine.in'}, '<');
    } else if (k === 'project') {
      const t = el.querySelector('.t'), sub = el.querySelector('.sub'), p = el.querySelector('.p'), b = el.querySelector('.btns');
      fadeUp(tl, t, 0); fadeUp(tl, sub, .6); fadeUp(tl, p, .7);
      tl.fromTo(b, {autoAlpha: 0}, {autoAlpha: 1, duration: 1, ease: 'customInOut'}, .8);
      tl.addLabel('half', '>').to([t, sub, p, b], {autoAlpha: 0, duration: tl.labels.half});
    } else if (k === 'capture') {
      const t = el.querySelector('.t'); fadeUp(tl, t, 0);
      tl.addLabel('half', '>').to(el.querySelector('.inner'), {yPercent: -100, ease: 'sine.in', duration: tl.labels.half});
    } else if (k === 'close') {
      const t = el.querySelector('.t'), b = el.querySelector('.btns'); fadeUp(tl, t, 0);
      tl.fromTo(b, {autoAlpha: 0}, {autoAlpha: 1, duration: .2}, .4);
      tl.addLabel('half', '>').to(el, {autoAlpha: 0, duration: tl.labels.half});
    } else {
      const t = el.querySelector('.t'), p = el.querySelector('.p'); fadeUp(tl, t, 0); fadeUp(tl, p, .2);
      tl.addLabel('half', '>').to([t, p], {autoAlpha: 0, duration: tl.labels.half});
    }
    tl.progress(1).progress(0);
  }
  set(cam, s) {
    const o = s - this.thresholdIn, a = s + this.thresholdOut + this.thresholdVisible;
    const l = clamp(map(cam, o, s, 0, .5), 0, .5), c = clamp(map(cam, s + this.thresholdVisible, a, 0, .5), 0, .5);
    this.tl.progress(l + c);
  }
}

/* ---------------- base scene (port of the original Zr class) ---------------- */
class Section {
  constructor(name, data, opts = {}) {
    this.name = name; this.data = data;
    this.options = Object.assign({
      scrollPosition: 0, cameraPathProgress: 0, cameraTargetPathProgress: 0,
      cameraFocalLength: data.camera['focal-length'][0][0] || 50,
      mouseMoveAngle: new V2(.024, .024), cameraMotionSpeed: .8, cameraMotionPosAmplitude: .082, cameraMotionRotAmplitude: .046,
      cameraMotionPosFrequency: .29, cameraMotionRotFrequency: .1, cameraXTranslate: 0, cameraYTranslate: 0, cameraZTranslate: 0, cameraZOffset: 5,
      pointerNormalize1: .032, pointerNormalize2: .025, pathRange: {start: 0, end: 1},
      scrollTrigger: {start: 'top top+=35%', end: 'bottom top-=35%'}, vignette: .5
    }, opts, {pathRange: Object.assign({start: 0, end: 1}, opts.pathRange || {}), scrollTrigger: Object.assign({start: 'top top+=35%', end: 'bottom top-=35%'}, opts.scrollTrigger || {})});
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, W.w / W.h, .1, 2000); this.camera.filmGauge = 100;
    this.smoothMouse = [new V2(), new V2()];
    this.brownian = new Brownian(); this._e = new THREE.Euler(); this._qq = new THREE.Quaternion();
    this.camPathPosition = 0; this.deltaScroll = 0;
    this.cameraPosition = new V3(); this.cameraLookAt = new V3();
    this.rt = makeRT(); this.blocks = []; this.active = false;
    const P = pts => new THREE.CatmullRomCurve3(pts.map(p => new V3(...p)));
    this.cameraPath = P(data.camera['cam-path']); this.cameraTargetPath = P(data.camera['tgt-path']);
    this.paths = {}; for (const k in data.paths || {}) this.paths[k] = P(data.paths[k]);
    this.buildPathTween();
  }
  buildPathTween() {
    const cam = this.data.camera, cm = cam['cam-marker'], tm = cam['tgt-marker'], fl = cam['focal-length'];
    this.pathTween = gsap.timeline({paused: true}); this.tgtPathTween = gsap.timeline({paused: true});
    let t = 'none';
    for (let n = 0; n < cm.length - 1; n++) {
      const s = clamp(cm[n + 1][0], 0, 1), o = cm[n + 1][1], a = cm[n][1];
      if (cm.length > 2 && n !== cm.length - 1) t = 'camInOut';
      this.pathTween.to(this.options, {cameraPathProgress: s, cameraFocalLength: fl[n + 1] ? fl[n + 1][0] : fl[0][0], duration: o - a, ease: t});
    }
    for (let n = 0; n < tm.length - 1; n++) {
      const s = clamp(tm[n + 1][0], 0, 1), o = tm[n + 1][1], a = tm[n][1];
      if (cm.length > 2 && n !== cm.length - 1) t = 'camInOut';
      this.tgtPathTween.to(this.options, {cameraTargetPathProgress: s, duration: o - a, ease: t});
    }
  }
  buildScrollTrigger(layer, last) {
    const st = this.options.scrollTrigger;
    this.scrollPosTween = gsap.timeline({paused: true, scrollTrigger: {trigger: '.js-' + this.name, start: st.start, end: st.end, scrub: SCRUB}})
      .fromTo(this.options, {scrollPosition: 0}, {scrollPosition: 1, immediateRender: false, ease: 'none', duration: 1})
      .set(layer, {autoAlpha: 1}, .001);
    this.scrollPosTween.set(layer, {autoAlpha: last ? 1 : 0}, .999);
  }
  addBlocks(els, idx) { const mk = this.data.camera['ui-marker']; els.forEach((b, i) => { b.marker = mk[idx ? idx[i] : i][1]; this.blocks.push(b); }); }
  updateUI() { for (const b of this.blocks) b.set(this.camPathPosition, b.marker); }
  update(dt, nd) {
    this.smoothMouse[0].lerp(pointer.gl, Math.min(1, this.options.pointerNormalize1 * nd));
    this.smoothMouse[1].lerp(pointer.gl, Math.min(1, this.options.pointerNormalize2 * nd));
    const prev = this.camPathPosition;
    const o = this.options;
    this.camPathPosition = map(o.scrollPosition, 0, 1, o.pathRange.start, o.pathRange.end);
    this.pathTween.progress(this.camPathPosition); this.tgtPathTween.progress(this.camPathPosition);
    this.deltaScroll = this.camPathPosition - prev;
    this.updateCamera(dt);
    this.animate(dt, nd);
  }
  updateCamera(dt) {
    const o = this.options, c = this.camera;
    if (c.getFocalLength() !== o.cameraFocalLength) c.setFocalLength(o.cameraFocalLength);
    this.cameraPath.getPointAt(clamp(o.cameraPathProgress, 0, 1), this.cameraPosition);
    this.cameraTargetPath.getPointAt(clamp(o.cameraTargetPathProgress, 0, 1), this.cameraLookAt);
    c.position.copy(this.cameraPosition); c.lookAt(this.cameraLookAt);
    c.translateX(o.cameraXTranslate); c.translateY(o.cameraYTranslate); c.translateZ(o.cameraZTranslate);
    if (!isTouch) {
      this.brownian.update(dt * o.cameraMotionSpeed, o.cameraMotionPosAmplitude, o.cameraMotionRotAmplitude, o.cameraMotionPosFrequency, o.cameraMotionRotFrequency);
      c.updateMatrix(); c.matrix.multiply(this.brownian.matrix); c.matrix.decompose(c.position, c.quaternion, c.scale);
      c.translateZ(-o.cameraZOffset);
      this._e.set(this.smoothMouse[0].y * o.mouseMoveAngle.y, -this.smoothMouse[0].x * o.mouseMoveAngle.x, 0);
      c.quaternion.multiply(this._qq.setFromEuler(this._e));
      this._e.set(0, 0, (this.smoothMouse[0].x - this.smoothMouse[1].x) * -.05);
      c.quaternion.multiply(this._qq.setFromEuler(this._e));
      c.translateZ(o.cameraZOffset);
    }
    c.updateMatrixWorld();
  }
  animate() {}
  resize() { this.camera.aspect = W.w / W.h; this.camera.updateProjectionMatrix(); this.rt.setSize(W.w * DPR, W.h * DPR); this.camera.setFocalLength(this.options.cameraFocalLength); }
}

/* sky dome helper: gradient + optional texture by direction */
function gradientDome(top, mid, bottom, {radius = 900, glow = null} = {}) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {uTop: {value: new THREE.Color(top)}, uMid: {value: new THREE.Color(mid)}, uBot: {value: new THREE.Color(bottom)}, uGlowDir: {value: glow ? glow.dir : new V3(0, 1, 0)}, uGlowCol: {value: new THREE.Color(glow ? glow.color : 0)}, uGlowPow: {value: glow ? glow.pow : 8}, uTime: globalU.uTime},
    vertexShader: `varying vec3 vDir;void main(){vDir=normalize(position);vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;}`,
    fragmentShader: `uniform vec3 uTop,uMid,uBot,uGlowDir,uGlowCol;uniform float uGlowPow;varying vec3 vDir;
      void main(){float y=vDir.y;vec3 c=y>0.?mix(uMid,uTop,smoothstep(0.,.8,y)):mix(uMid,uBot,smoothstep(0.,.6,-y));
      c+=uGlowCol*pow(max(dot(normalize(vDir),normalize(uGlowDir)),0.),uGlowPow);gl_FragColor=vec4(c,1.);}`
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 24), m);
  mesh.renderOrder = -10; mesh.onBeforeRender = (r, s, cam) => mesh.position.copy(cam.position);
  return mesh;
}

/* ======================= S1 — the vortex (orig dC) ======================= */
class S1 extends Section {
  constructor(assets) {
    super('section-1', DATA.s1, {cameraZTranslate: Q.has('nointro') ? 0 : 3, cameraZOffset: 16, cameraMotionPosAmplitude: 0, cameraMotionRotAmplitude: 0, pathRange: {end: .6}, scrollTrigger: {start: 'top top'}, vignette: .5});
    const sc = this.scene;
    sc.background = new THREE.Color(0x1d1b1d);
    sc.fog = new THREE.Fog(0x55525a, 12, 42);
    sc.add(new THREE.HemisphereLight(0xf4f4f8, 0xc9c8cf, 2.4));
    const dl = new THREE.DirectionalLight(0xffffff, 1.4); dl.position.set(.3, 1, .2); sc.add(dl);
    // the bright overcast sky we look up into (the original's water surface at y=0)
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.ShaderMaterial({
      fog: false, depthWrite: false,
      uniforms: {tSky: {value: assets.skyUp}, uTime: globalU.uTime},
      vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform sampler2D tSky;uniform float uTime;varying vec2 vUv;
        void main(){vec2 c=(vUv-.5)/.13;float r=length(c);float a=uTime*.01;vec2 uv=mat2(cos(a),-sin(a),sin(a),cos(a))*c*.42+.5;
        vec3 s=texture2D(tSky,uv).rgb;s=pow(s,vec3(1.5))*.42;
        vec3 dark=vec3(.13,.125,.135);s=mix(s,dark,smoothstep(.35,1.25,r)*.85);
        gl_FragColor=vec4(s,1.);}`
    }));
    sky.rotation.x = Math.PI / 2; sky.position.y = 0; sky.renderOrder = -5; sc.add(sky);
    // shoal loop: closed CatmullRom, radius 4.5, tension .85
    const sh = DATA.s1.empties.shoal[0];
    this.center = new V3(sh[0], sh[1], sh[2]);
    const loopPts = []; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; loopPts.push(new V3(Math.cos(a) * 4.5, 0, Math.sin(a) * 4.5)); }
    const loop = new THREE.CatmullRomCurve3(loopPts, true, 'catmullrom', .85);
    this.N = 512; this.lp = []; this.lt = [];
    for (let i = 0; i < this.N; i++) { this.lp.push(loop.getPointAt(i / this.N)); this.lt.push(loop.getTangentAt(i / this.N)); }
    const count = isMobile ? 1000 : 2000;
    // the vortex of agents: stars circling overhead, the nearest ones linked into constellations
    this.stars = new Stars(count, {size: .5, far: [26, 46], link: {m: isMobile ? 140 : 240, k: 2, max: 1.8}, linkOpacity: .55});
    this.inst = [];
    for (let i = 0; i < count; i++) this.inst.push({u: rnd(), spd: clamp(rnd(), .5, 1), o: new V3(rr(-1, 1), rr(-3, 3), rr(-1, 1)), s: rr(.3, 1)});
    sc.add(this.stars.obj);
    // particles: .01–.03, bounds 10, opacity .16
    const pg = pointsGeo(isMobile ? 1500 : 3000, () => ({p: [rr(-10, 10), rr(-16, 0), rr(-10, 10)], s: rr(.01, .03) * 2.2}));
    this.particles = new THREE.Points(pg, pointsMat({opacity: .16 * 2.2, size: 1, soft: .6})); this.particles.frustumCulled = false; sc.add(this.particles);
    this.up = new V3(0, 1, 0); this._n = new V3(); this._t = new V3();
  }
  animate(dt) {
    const T = globalU.uTime.value, N = this.N, b = this.stars;
    for (let i = 0; i < this.inst.length; i++) {
      const it = this.inst[i];
      const u = fract(it.u + T * .1 * it.spd), f = u * N, k = Math.floor(f) % N, k2 = (k + 1) % N, w = f - Math.floor(f);
      _p.lerpVectors(this.lp[k], this.lp[k2], w); this._t.lerpVectors(this.lt[k], this.lt[k2], w).normalize();
      this._n.crossVectors(this._t, this.up).normalize();
      _p.addScaledVector(this._n, it.o.x).addScaledVector(this.up, it.o.y).addScaledVector(this._t, it.o.z).add(this.center);
      b.set(i, _p, it.s * .78);
    }
    b.update(this.camera);
  }
}

/* ======================= S2 — the moon (orig AC) ======================= */
class S2 extends Section {
  constructor(assets) {
    super('section-2', DATA.s2, {cameraZOffset: 9.5, cameraMotionPosAmplitude: 0, cameraMotionRotAmplitude: 0, pathRange: {end: .82}, cameraZTranslate: 2.5, vignette: .2});
    const sc = this.scene;
    sc.fog = new THREE.FogExp2(0x1f1d20, .022);
    sc.add(gradientDome(0x3a373d, 0x201e22, 0x0f0e10, {glow: {dir: new V3(0, .55, 1), color: 0x1c1b1f, pow: 3}}));
    sc.add(new THREE.AmbientLight(0xffffff, .25));
    const dl = new THREE.DirectionalLight(0xffffff, 2.6); dl.position.set(-2, 3, -6); sc.add(dl);
    // light shafts from above
    const shafts = new THREE.Mesh(new THREE.PlaneGeometry(70, 50), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, uniforms: {uTime: globalU.uTime},
      vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float uTime;varying vec2 vUv;
        void main(){vec2 p=vUv-vec2(.5,1.05);float a=atan(p.x,-p.y);float r=length(p);
        float rays=.5+.5*sin(a*23.+uTime*.15)*sin(a*37.-uTime*.11+1.3);rays=pow(rays,3.);
        float m=smoothstep(1.05,.1,r)*smoothstep(.7,.0,abs(a));gl_FragColor=vec4(vec3(.85,.86,.9)*rays*m*.06,1.);}`
    }));
    shafts.position.set(0, 4, 4); sc.add(shafts);
    // moon (the original earth: same position, scale and tilt)
    const e = DATA.s2.objects.earth;
    this.moon = new THREE.Group(); this.moon.position.set(...e[0]); this.moon.quaternion.set(...e[1]); this.moon.scale.setScalar(e[2][0]);
    const moonMat = new THREE.MeshStandardMaterial({map: assets.moon, roughness: 1, metalness: 0, emissive: 0xffffff, emissiveMap: assets.moon, emissiveIntensity: .38});
    this.sphere = new THREE.Mesh(new THREE.SphereGeometry(.355, 96, 64), moonMat); this.moon.add(this.sphere); sc.add(this.moon);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
      vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 vUv;void main(){float r=length(vUv-.5)*2.;float g=smoothstep(1.,.33,r)*.45+smoothstep(.5,.33,r)*.25;gl_FragColor=vec4(vec3(.92,.93,.96)*g*.34,1.);}`
    }));
    glow.scale.setScalar(2.3 * e[2][0]); glow.position.set(...e[0]); glow.renderOrder = -1;
    this.glow = glow; sc.add(glow);
    // snowflakes in place of the 100 bubbles (r .1–.3)
    const bg = pointsGeo(100, () => ({p: [rr(-7, 7), rr(-11, 1), rr(-26, -12)], s: rr(.1, .3) * 2, r: [rnd(), rnd(), 7]}));
    this.flakes = new THREE.Points(bg, pointsMat({opacity: .42, size: 1, soft: .85}));
    this.flakes.material.uniforms.uFall.value = .35; this.flakes.frustumCulled = false; sc.add(this.flakes);
    const dust = pointsGeo(1200, () => ({p: [rr(-10, 10), rr(-12, 3), rr(-30, -8)], s: rr(.015, .04), r: [rnd(), rnd(), 8]}));
    this.dust = new THREE.Points(dust, pointsMat({opacity: .35, soft: .5})); this.dust.material.uniforms.uFall.value = .5; this.dust.frustumCulled = false; sc.add(this.dust);
    // three small constellations of 50 stars drifting on the exported paths
    this.shoals = [];
    ['sardine-low-1', 'sardine-low-2', 'sardine-low-3'].forEach((k, si) => {
      const it = []; for (let i = 0; i < 50; i++) it.push({o: new V3(rr(-.5, .5), rr(-.35, .35), rr(-.6, .6)), du: rr(-.06, .06), s: rr(.22, .34)});
      const m = new Stars(50, {size: 1.5, pairs: nearPairs(it.map(x => x.o), 1, .38), linkOpacity: .32}); sc.add(m.obj);
      this.shoals.push({m, it, path: this.paths[k], ph: si * .33, spd: 1 / rr(16, 22)});
    });
    this.spin = 0; this.drag = {on: false, x: 0, v: 0};
    addEventListener('pointerdown', ev => { if (this.active && !ev.target.closest('a,button')) { this.drag.on = true; this.drag.x = ev.clientX; } });
    addEventListener('pointerup', () => this.drag.on = false);
    addEventListener('pointermove', ev => { if (this.drag.on) { this.drag.v += (ev.clientX - this.drag.x) * .0004; this.drag.x = ev.clientX; } });
    this.up = new V3(0, 1, 0); this._t = new V3(); this._n = new V3(); this._b = new V3();
  }
  animate(dt, nd) {
    // spin 1e-4 rev/frame, sped up by scroll, clamped
    const k = Math.min(1 + Math.abs(this.deltaScroll) * 3000, 13.043);
    this.spin += 1e-4 * Math.PI * 2 * k * nd + this.drag.v; this.drag.v *= .92;
    this.sphere.rotation.y = this.spin;
    this.glow.quaternion.copy(this.camera.quaternion);
    // camera dolly-in at the start of the section: 2.5 → 0 over scroll 0–.3
    this.options.cameraZTranslate = 2.5 * (1 - clamp(this.options.scrollPosition / .3, 0, 1));
    const T = globalU.uTime.value;
    for (const s of this.shoals) {
      const base = fract(T * s.spd + s.ph);
      for (let i = 0; i < s.it.length; i++) {
        const it = s.it[i]; const u = clamp(base + it.du, 0, 1);
        s.path.getPointAt(u, _p); s.path.getTangentAt(u, this._t);
        this._n.crossVectors(this._t, this.up).normalize(); this._b.crossVectors(this._n, this._t);
        _p.addScaledVector(this._n, it.o.x).addScaledVector(this._b, it.o.y).addScaledVector(this._t, it.o.z);
        const edge = Math.min(1, u / .08, (1 - u) / .08);
        s.m.set(i, _p, it.s * Math.max(edge, .001), edge);
      }
      s.m.update(this.camera);
    }
  }
}

/* ======================= S3 — frozen dawn (orig GC) ======================= */
const DOME_GLSL = `
  uniform sampler2D tDawn;uniform float uSun;
  vec3 domeCol(vec3 d,float sk){
    float el=asin(clamp(d.y,-1.,1.));float az=atan(d.x,d.z);
    float v=clamp(map01(el,radians(-6.),radians(28.)),0.,1.);
    float u=.5+az/2.3;u=abs(fract(u*.5)*2.-1.);u=.15+u*.7;
    vec3 img=texture2D(tDawn,vec2(u,mix(.6,.95,v))).rgb;
    vec3 zen=vec3(.3,.29,.31);
    vec3 c=mix(img,zen,smoothstep(radians(24.),radians(55.),el));
    vec3 sd=normalize(vec3(0.,mix(-.02,.06,uSun),1.));
    float s=max(dot(d,sd),0.);
    c+=vec3(1.,.97,.92)*(pow(s,900.)*1.6*sk+pow(s,60.)*.25+pow(s,8.)*.1)*mix(.55,1.,uSun);
    return c*mix(.78,1.,uSun);
  }`;
class S3 extends Section {
  constructor(assets) {
    super('section-3', DATA.s3, {cameraZOffset: 50, scrollTrigger: {end: 'bottom top-=120%'}, vignette: .45});
    const sc = this.scene;
    this.fogCol = new THREE.Color(0x3a3739);
    const U = {tDawn: {value: assets.dawn}, uSun: {value: 0}, uTime: globalU.uTime, tNoise: {value: assets.skyUp}, uDepth: {value: 0}};
    this.U = U;
    const mapFn = 'float map01(float v,float a,float b){return (v-a)/(b-a);}';
    // dome built from the dawn matte painting, mapped by view direction
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1500, 64, 32), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U,
      vertexShader: `varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: mapFn + DOME_GLSL + `varying vec3 vW;void main(){vec3 d=normalize(vW);vec3 c=domeCol(d,1.);
        float under=smoothstep(.0,-.08,d.y);c=mix(c,vec3(.12,.115,.12),under*.0);gl_FragColor=vec4(c,1.);}`
    }));
    dome.renderOrder = -10; dome.onBeforeRender = (r, s, cam) => dome.position.copy(cam.position); sc.add(dome);
    this.dome = dome;
    // frozen lake surface at y=0 (the original water surface), seen from above and from below
    const ice = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000, 1, 1), new THREE.ShaderMaterial({
      side: THREE.DoubleSide, fog: false, uniforms: U,
      vertexShader: `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: mapFn + DOME_GLSL + `uniform sampler2D tNoise;uniform float uTime,uDepth;varying vec3 vW;
        void main(){vec3 V=normalize(vW-cameraPosition);float dist=length(vW-cameraPosition);
        float n1=texture2D(tNoise,vW.xz*.004).r,n2=texture2D(tNoise,vW.xz*.021+.3).r,n3=texture2D(tNoise,vW.xz*.09).r;
        vec3 base=mix(vec3(.43,.43,.46),vec3(.78,.78,.8),n1*.6+n2*.4);
        float crack=smoothstep(.02,0.,abs(n2-.52))*.5+smoothstep(.015,0.,abs(n3-.5))*.25;base=mix(base,vec3(.93,.94,.96),crack);
        if(cameraPosition.y>0.){
          vec3 R=reflect(V,vec3(0,1,0));R.y=max(R.y,.002);
          float fr=.25+.75*pow(1.-max(-V.y,0.),5.);
          vec3 c=mix(base,domeCol(normalize(normalize(R)+vec3(n2-.5,0.,n3-.5)*.04),0.),fr*.8);
          float far=smoothstep(250.,1400.,dist);c=mix(c,domeCol(normalize(vec3(V.x,-.012-.03*(1.-far),V.z)),0.),far);
          gl_FragColor=vec4(c,1.);
        }else{
          float up=max(V.y,0.);vec3 c=mix(vec3(.16,.155,.165),vec3(.72,.72,.75)*(.7+.5*n2),pow(up,1.2));
          c+=vec3(.9,.9,.95)*crack*.4*up;c=mix(c,mix(vec3(.42,.42,.44),vec3(.12,.115,.125),uDepth),smoothstep(10.,120.,dist));
          gl_FragColor=vec4(c,1.);
        }}`
    }));
    ice.rotation.x = -Math.PI / 2; sc.add(ice);
    // under-ice volume
    const deep = new THREE.Mesh(new THREE.BoxGeometry(600, 300, 600), new THREE.ShaderMaterial({side: THREE.BackSide, fog: false, uniforms: U,
      vertexShader: `varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: `uniform float uDepth;varying vec3 vW;void main(){vec3 V=normalize(vW-cameraPosition);float up=smoothstep(-.3,.6,V.y);
        vec3 shallow=mix(vec3(.24,.235,.25),vec3(.46,.46,.48),up);gl_FragColor=vec4(mix(shallow,vec3(.071,.067,.075),uDepth),1.);}`}));
    deep.position.y = -150.5; sc.add(deep);
    sc.add(new THREE.HemisphereLight(0xf2efe9, 0x6a6770, 2.2));
    const dl = new THREE.DirectionalLight(0xfff5e6, 1.5); dl.position.set(0, .4, 1); sc.add(dl);
    // 5000 crystals drifting below the ice
    const pg = pointsGeo(isMobile ? 2500 : 5000, () => ({p: [rr(-40, 40), rr(-30, -.5), rr(-40, 60)], s: rr(.02, .07), r: [rnd(), rnd(), 1e4]}));
    this.crystals = new THREE.Points(pg, pointsMat({opacity: .5, soft: .55, fog: false})); this.crystals.frustumCulled = false; sc.add(this.crystals);
    // light snowfall in the sky
    const sg = pointsGeo(2500, () => ({p: [rr(-60, 60), rr(-2, 70), rr(-40, 80)], s: rr(.05, .14), r: [rnd(), rnd(), 40]}));
    this.snow = new THREE.Points(sg, pointsMat({opacity: .45, soft: .6, fog: false})); this.snow.material.uniforms.uFall.value = 1.2; this.snow.frustumCulled = false; sc.add(this.snow);
    // two constellations in V formation crossing the dawn sky, each star linked to the next one on its arm
    this.flocks = ['seagul-1', 'seagul-2'].map((k, fi) => {
      const pts = DATA.s3.paths[k].map(p => new V3(...p));
      const path = new THREE.CatmullRomCurve3(pts, true);
      const n = 11, pairs = [0, 1, 0, 2]; for (let i = 1; i + 2 < n; i++) pairs.push(i, i + 2);
      const m = new Stars(n, {size: 3.6, pairs, linkOpacity: 1}); sc.add(m.obj);
      const slots = []; for (let i = 0; i < n; i++) { const r = Math.ceil(i / 2), sd = i === 0 ? 0 : (i % 2 ? 1 : -1); slots.push(new V3(-r * 1.5, rr(-.15, .15), sd * r * 1.6)); }
      return {m, path, slots, spd: 1 / rr(55, 70), ph: fi * .5};
    });
    // the Vela constellation itself, high in the dawn sky, fading as the sun comes up
    const VP = [[-120, 10], [-60, 70], [10, 95], [80, 60], [125, -5], [70, -40], [0, -30], [-70, -45], [20, 30]];
    this.velaPts = VP.map(([x, y]) => new V3(x, y, 0));
    this.vela = new Stars(VP.length, {size: 36, pairs: [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 0, 2, 8, 8, 6], linkOpacity: .8}); sc.add(this.vela.obj);
    this.velaDir = new V3(-.42, .36, 1).normalize();
    // sun glow billboard (godrays)
    this.sunMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, uniforms: {uTime: globalU.uTime, uSun: U.uSun},
      vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform float uTime,uSun;varying vec2 vUv;void main(){vec2 p=vUv-.5;float r=length(p)*2.;float a=atan(p.y,p.x);
        float rays=pow(.5+.5*sin(a*18.+uTime*.05)*sin(a*29.-uTime*.04+2.),4.);
        float g=(smoothstep(1.,0.,r)*rays*.35+smoothstep(.5,0.,r)*.15)*mix(.4,1.,uSun);gl_FragColor=vec4(vec3(1.,.97,.92)*g*.8,1.);}`
    });
    this.sun = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.sunMat); this.sun.scale.setScalar(430); sc.add(this.sun);
    this.up = new V3(0, 1, 0); this._t = new V3(); this._n = new V3(); this._b = new V3();
  }
  animate() {
    const cam = this.camPathPosition;
    this.U.uSun.value = THREE.MathUtils.smoothstep(cam, 0, .7);
    this.U.uDepth.value = THREE.MathUtils.smoothstep(-this.camera.position.y, 0, 6);
    const sd = _p.set(0, THREE.MathUtils.lerp(-.02, .06, this.U.uSun.value), 1).normalize();
    this.sun.position.copy(this.camera.position).addScaledVector(sd, 1400); this.sun.quaternion.copy(this.camera.quaternion);
    this.sun.visible = this.camera.position.y > 0;
    this.snow.visible = this.camera.position.y > -2;
    // keep the constellation on the sky dome: a fixed direction from the camera, facing it
    const vc = _z.copy(this.camera.position).addScaledVector(this.velaDir, 900);
    this.velaPts.forEach((q, i) => { _p.copy(q).applyQuaternion(this.camera.quaternion).add(vc); this.vela.set(i, _p, 1); });
    this.vela.setOpacity((1 - this.U.uSun.value * .55) * (this.camera.position.y > 0 ? 1 : 0));
    this.vela.update();
    const T = globalU.uTime.value;
    for (const f of this.flocks) {
      const u = fract(T * f.spd + f.ph);
      const p0 = f.path.getPointAt(u), t = f.path.getTangentAt(u);
      this._n.crossVectors(t, this.up).normalize(); this._b.crossVectors(this._n, t);
      f.slots.forEach((s, i) => {
        _p.copy(p0).addScaledVector(t, s.x).addScaledVector(this._b, s.y + Math.sin(T * .8 + i) * .1).addScaledVector(this._n, s.z);
        f.m.set(i, _p, 1.55);
      });
      f.m.update(this.camera);
    }
  }
}

/* ======================= S4 — the creature pass (orig rM) ======================= */
class S4 extends Section {
  constructor(assets) {
    super('section-4', DATA.s4, {pathRange: {end: .99}, scrollTrigger: {start: 'top top+=100%', end: 'bottom bottom'}, vignette: .55});
    const sc = this.scene;
    sc.fog = new THREE.Fog(0x2b292c, 6, 60);
    sc.add(gradientDome(0x5f5b60, 0x3a373b, 0x1c1a1c, {glow: {dir: new V3(.2, .35, 1), color: 0x3a383c, pow: 4}}));
    // overcast cloud layer behind everything
    const clouds = new THREE.Mesh(new THREE.SphereGeometry(800, 48, 24), new THREE.ShaderMaterial({
      side: THREE.BackSide, transparent: true, depthWrite: false, fog: false, uniforms: {tSky: {value: assets.skyUp}, uTime: globalU.uTime},
      vertexShader: `varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform sampler2D tSky;uniform float uTime;varying vec3 vD;void main(){vec2 uv=vD.xz/(abs(vD.y)+.35)*.35+.5+vec2(uTime*.002,0.);
        vec3 c=texture2D(tSky,uv).rgb;float m=smoothstep(-.05,.25,vD.y)*.55+smoothstep(.05,-.35,vD.y)*.25;gl_FragColor=vec4(c*.62,m);}`
    }));
    clouds.renderOrder = -9; clouds.onBeforeRender = (r, s, cam) => clouds.position.copy(cam.position); sc.add(clouds);
    sc.add(new THREE.HemisphereLight(0xf1f2f6, 0x9d9ba3, 2.5));
    const dl = new THREE.DirectionalLight(0xffffff, 1.6); dl.position.set(-.4, 1, -.6); sc.add(dl);
    const I = DATA.s4.instances;
    const mk = (asset, list, opts, flip, scaleK, glide) => {
      const qf = new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), flip ? Math.PI : 0);
      const items = list.map(d => {
        const q = new THREE.Quaternion(...d[1]).multiply(qf);
        return {p: new V3(...d[0]), q, s: d[2][0] * scaleK, ph: rnd() * 6.28};
      });
      const m = new Stars(list.length, {size: opts.size, near: opts.near, pairs: nearPairs(items.map(x => x.p), 2, opts.link), linkOpacity: opts.lo}); sc.add(m.obj);
      m.setOpacity(0);
      return {m, items, glide};
    };
    // the close pass: bright lead stars (the big agents), then two denser fields, revealed one after the other
    this.owls = mk(null, I.whale, {size: .5, near: [.6, 1.6], link: 40, lo: .35}, true, 14, .25);
    this.buntings = mk(null, I.krill, {size: .7, near: [.3, 1.4], link: 3, lo: .45}, true, 1.7, .12);
    this.geese = mk(null, I.sardine, {size: .9, near: [.4, 1.8], link: 2, lo: .5}, false, .33, .2);
    // ice crystal sprites (the plankton): one big one at the exported phyto1 spot, a field in front of the camera start
    const cryT = assets.crystals;
    const cryMat = q => { const m = new THREE.SpriteMaterial({map: cryT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: true, opacity: .9}); m.map = cryT.clone(); m.map.repeat.set(.5, .5); m.map.offset.set((q % 2) * .5, q < 2 ? .5 : 0); m.map.needsUpdate = true; return m; };
    this.sprites = [];
    this.lens = new THREE.Sprite(cryMat(0)); this.lens.scale.setScalar(1.9); sc.add(this.lens); this.sprites.push({o: this.lens, ph: 1, spin: .05});
    const ph = DATA.s4.objects.phyto1[0];
    const big = new THREE.Sprite(cryMat(0)); big.position.set(...ph); big.scale.setScalar(2.6); sc.add(big); this.sprites.push({o: big, ph: 0});
    for (let i = 0; i < 46; i++) {
      const s = new THREE.Sprite(cryMat(i % 4)); const z = rr(30, 80);
      const ang = rr(0, 6.28), rad = rr(.9, 4.5) * (z - 22) / 25; s.position.set(Math.cos(ang) * rad, -6 + Math.sin(ang) * rad * .7, z); s.scale.setScalar(rr(.2, .75)); s.material.rotation = rr(0, 6.28);
      sc.add(s); this.sprites.push({o: s, ph: rnd() * 6.28, spin: rr(-.15, .15)});
    }
    // particles (reveal at .37), wind lines (the original's current lines 40/40/50)
    const pg = pointsGeo(isMobile ? 1500 : 3000, () => ({p: [rr(-8, 8), rr(-12, 0), rr(-6, 62)], s: rr(.01, .035), r: [rnd(), rnd(), 1e4]}));
    this.motes = new THREE.Points(pg, pointsMat({opacity: 0, soft: .5})); this.motes.frustumCulled = false; sc.add(this.motes);
    const lg = new THREE.BufferGeometry(), lp = [];
    for (let i = 0; i < 130; i++) { const x = rr(-9, 9), y = rr(-11, -1), z = rr(-8, 60), L = rr(1.5, 5); lp.push(x, y, z, x, y + rr(-.05, .05), z + L); }
    lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
    this.lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({color: 0xd3d5db, transparent: true, opacity: .12, fog: true, depthWrite: false}));
    sc.add(this.lines);
    this.reveal = {p: 0, k: 0, g: 0, o: 0};
  }
  placeLens(o) { // the crystal the magnifier lands on: in front of the start camera, under the lens
    const d = 9, asp = W.w / W.h, hh = d * 50 / Math.max(asp, 1) / 80, hw = hh * asp;
    this.lens.position.set(-(o.x * 2 - 1) * hw, -6 + (o.y * 2 - 1) * hh, 55.14 + d);
  }
  animate(dt) {
    const c = this.camPathPosition, T = globalU.uTime.value;
    const rv = (s) => gsap.parseEase('sine.inOut')(clamp((c - s) / .08, 0, 1));
    const r = this.reveal; r.p = rv(.37); r.k = rv(.42); r.g = rv(.62); r.o = rv(.78);
    this.motes.material.uniforms.uOpacity.value = .32 * r.p;
    this.lines.material.opacity = .12 * r.p;
    this.lines.position.z = -(T * .8 % 8);
    for (const sp of this.sprites) {
      sp.o.material.rotation += (sp.spin || 0) * dt; sp.o.position.y += Math.sin(T * .4 + sp.ph) * .0015;
      const dz = sp.o.position.z - this.camera.position.z; sp.o.material.opacity = .9 * THREE.MathUtils.smoothstep(dz, sp.o.scale.x * .8, sp.o.scale.x * 3.2);
    }
    const upd = (g, rev) => {
      g.m.setOpacity(rev);
      if (!g.m.obj.visible) return;
      g.items.forEach((it, i) => {
        _x.set(1, 0, 0).applyQuaternion(it.q);
        _p.copy(it.p).addScaledVector(_x, Math.sin(T * .35 + it.ph) * g.glide);
        _p.y += Math.sin(T * .6 + it.ph * 2) * g.glide * .4;
        g.m.set(i, _p, it.s);
      });
      g.m.update(this.camera);
    };
    upd(this.buntings, r.k); upd(this.geese, r.g); upd(this.owls, r.o);
  }
}

/* ---------------- transitions ---------------- */
const FS_VERT = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const PRE = `varying vec2 vUv;uniform sampler2D uFromScene,uToScene;uniform float uProgress,uTime;uniform vec2 uResolution;
  float map(float v,float a,float b,float c,float d){return c+(v-a)*(d-c)/(b-a);}`;
const SH_CIRCLE = PRE + `uniform float uRevealSmoothness;
  void main(){vec4 fromScene=texture2D(uFromScene,vUv);vec4 toScene=texture2D(uToScene,vUv);float easeProgress=uProgress;
  float resolution=uResolution.x/uResolution.y;if(resolution<1.)resolution=1.;
  vec2 uOrigin=vec2(.5);vec2 co=vUv-uOrigin;co.x*=uResolution.x/uResolution.y;float dist=length(co);
  float furthest=length(uOrigin);float initialRad=-uRevealSmoothness;float requiredRad=furthest*resolution+uRevealSmoothness;
  float rad=map(easeProgress,0.,1.,initialRad,requiredRad);
  float noiseEdge=(1.-dot(fromScene.rgb,vec3(.2125,.7154,.0721)))*.3;float rs=uRevealSmoothness-noiseEdge;
  dist=smoothstep(rad-rs,rad+rs,dist);gl_FragColor=mix(fromScene,toScene,1.-dist);}`;
const SH_TILT = PRE + `uniform float uAngle,uLineAnimationDuration;
  mat2 rotate2d(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
  void main(){vec3 fromScene=texture2D(uFromScene,vUv).rgb;vec3 toScene=texture2D(uToScene,vUv).rgb;
  vec2 mirrorUV=vUv;mirrorUV.x=1.-mirrorUV.x;mirrorUV*=vec2(-1.,1.);
  float ang=map(clamp(uProgress,0.,uLineAnimationDuration),0.,uLineAnimationDuration,uAngle,0.);
  vec2 coords=rotate2d(ang)*mirrorUV;float g=smoothstep(-.001,.001,coords.y-uProgress);
  gl_FragColor=vec4(mix(fromScene,toScene,1.-g),1.);}`;
const SH_MAG = PRE + `uniform vec2 uOrigin;uniform float uRevealSmoothness,uDistortionToAmount,uDistortionExponent,uBeginUndistort,uNoiseScale,uNoiseStrength,uNoiseSpeed,
  uZoomInEndPoint,uZoomMinScale,uZoomMaxScale,uZoomRadiusEndPoint,uRippleAmplitude,uRippleSpeed,uRippleFrequency,uRippleSmoothness,uRipplePadding,uStartUnripple,uRippleStart,uRippleShakeEnd,uRippleShakeAmount;
  vec2 getPinchUVs(vec2 uv,vec2 origin,float distortion,float exponent,float progress,float noiseScale,float noiseAmount,float noiseSpeed){
    vec2 p=uv-origin;float uva=atan(p.x,p.y);float uvd=sqrt(dot(p,p));
    float amount=-distortion-progress*map(sin((p.x+p.y)*noiseScale+uTime*noiseSpeed),-1.,1.,0.,noiseAmount);
    uvd=uvd*(1.+amount*pow(uvd,exponent));return origin+vec2(sin(uva),cos(uva))*uvd;}
  vec2 getRippleUVs(vec2 uvs,vec2 origin,float progress){
    vec2 r=uvs-uOrigin;r.x*=uResolution.x/uResolution.y;float rl=length(r);
    float amp=map(clamp(progress,uStartUnripple,1.),uStartUnripple,1.,uRippleAmplitude,0.)*smoothstep(0.,uRippleStart,progress);
    float shake=map(clamp(progress,0.,uRippleShakeEnd),0.,uRippleShakeEnd,uRippleShakeAmount,0.);
    vec2 f=((r/rl)+origin)*cos(rl*uRippleFrequency-uTime*uRippleSpeed+shake)*amp;
    float fac=1.-smoothstep(uRipplePadding,uRipplePadding+uRippleSmoothness,length(r));return mix(f,vec2(0.),fac);}
  void main(){float e=uProgress;float resolution=uResolution.x/uResolution.y;if(resolution<1.)resolution=1.;
    vec2 co=vUv-uOrigin;co.x*=uResolution.x/uResolution.y;float dist=length(co);float furthest;
    if(uOrigin.x>=.5){if(uOrigin.y>=.5)furthest=length(uOrigin);else furthest=abs(length(vec2(0.,1.)-uOrigin));}
    else{if(uOrigin.y>.5)furthest=abs(length(vec2(1.,0.)-uOrigin));else furthest=abs(length(vec2(1.,1.)-uOrigin));}
    float rad=map(e,0.,1.,0.,furthest*resolution);
    dist=smoothstep(rad-uRevealSmoothness*2.,rad-uRevealSmoothness,dist);
    vec2 rippleUVs=getRippleUVs(vUv,uOrigin,e);
    float dTo=map(clamp(e,uBeginUndistort,1.),uBeginUndistort,1.,uDistortionToAmount,0.);
    vec2 s2p=getPinchUVs(vUv,uOrigin,dTo,uDistortionExponent,1.-e,uNoiseScale,uNoiseStrength,uNoiseSpeed);
    float sc=map(clamp(e,0.,uZoomInEndPoint),0.,uZoomInEndPoint,1.,1./uZoomMaxScale);
    vec2 zu=(vUv-uOrigin)*sc+uOrigin;vec3 scene1=texture2D(uFromScene,zu).rgb;
    vec2 z2=s2p-uOrigin;float r2=length(z2*vec2(uResolution.x/uResolution.y,1.));
    float zin=map(e,0.,1.,uZoomMinScale,1.);
    float sr=map(clamp(r2,0.,rad),0.,rad*uZoomRadiusEndPoint,zin,1.);
    vec2 rt=rippleUVs;z2/=min(sr,1.);rt/=min(sr,1.);z2+=uOrigin;
    vec3 scene2=texture2D(uToScene,z2+rt).rgb;
    gl_FragColor=vec4(mix(scene1,scene2,1.-dist),1.);}`;

function transMat(frag, extra) {
  return new THREE.ShaderMaterial({vertexShader: FS_VERT, fragmentShader: frag, depthTest: false, depthWrite: false,
    uniforms: Object.assign({uFromScene: {value: null}, uToScene: {value: null}, uProgress: {value: 0}, uTime: globalU.uTime, uResolution: globalU.uResolution}, extra)});
}
class Transition {
  constructor(from, to, mat, opts = {}) {
    this.from = from; this.to = to; this.mat = mat; this.opts = Object.assign({start: 'bottom top+=75%', end: 'top top-=75%'}, opts);
    mat.uniforms.uFromScene.value = from.rt.texture; mat.uniforms.uToScene.value = to.rt.texture;
    this.timeline = gsap.timeline({paused: true, scrollTrigger: {trigger: '.js-' + from.name, endTrigger: '.js-' + to.name, start: this.opts.start, end: this.opts.end, scrub: SCRUB}});
    this.buildTween();
  }
  buildTween() { this.timeline.fromTo(this.mat.uniforms.uProgress, {value: 0}, {value: 1, duration: 1, ease: 'none'}, 0); }
  get p() { return this.timeline.progress(); }
}
class MagTransition extends Transition {
  constructor(from, to, mat) {
    super(from, to, mat, {start: 'bottom top+=120%', end: 'top top-=100%'});
  }
  buildTween() {
    const d = this.dom = {
      magnifier: document.querySelector('.js-magnifier'), inner: document.querySelector('.js-mag-inner'),
      cross: document.querySelector('.js-mag-cross'), c1: document.querySelector('.js-mag-c1'), c2: document.querySelector('.js-mag-c2'), label: document.querySelector('.js-mag-label')
    };
    this.onResize();
    const u = this.mat.uniforms.uProgress;
    this.timeline.fromTo(u, {value: 0}, {value: () => this.revealStopPoint, duration: .33, ease: 'sine.out'}, 0)
      .fromTo(d.magnifier, {autoAlpha: 0}, {autoAlpha: 1, duration: .1, ease: 'sine.out'}, 0)
      .fromTo(d.cross, {scale: 0, transformOrigin: 'center'}, {scale: 1, duration: .3, ease: 'sine.out'}, 0)
      .fromTo(d.c1, {rotate: 33, scale: 0, transformOrigin: 'center'}, {rotate: 0, scale: 1, duration: .35, ease: 'sine.out'}, 0)
      .fromTo(d.c2, {rotate: -33, scale: 0, transformOrigin: 'center'}, {rotate: 0, scale: 1, duration: .35, ease: 'sine.out'}, .05)
      .fromTo(d.label, {autoAlpha: 0}, {autoAlpha: 1, duration: .1, ease: 'sine.out'}, .2)
      .to(d.label, {autoAlpha: 0, duration: .05, ease: 'sine.out'}, .5)
      .to(d.magnifier, {autoAlpha: 0, duration: .1, ease: 'sine.out'}, .5)
      .to(d.magnifier, {scale: 2, duration: .15, ease: 'sine.in'}, .5)
      .to(u, {value: 1, duration: .5, ease: 'sine.in'}, .5);
  }
  onResize() {
    const layer = document.querySelector('.js-ui-3'), vis = layer.style.visibility; layer.style.visibility = 'hidden';
    const prevS = gsap.getProperty(this.dom.magnifier, 'scale'); gsap.set(this.dom.magnifier, {scale: 1});
    const r = this.dom.magnifier.getBoundingClientRect();
    this.mat.uniforms.uOrigin.value.set(r.x / W.w, (W.h - r.y) / W.h);
    const n = this.dom.inner.getBoundingClientRect().width;
    this.revealStopPoint = W.w / W.h > 1 ? n / W.w / 2 * .78 : n / W.h / 2 * .87;
    gsap.set(this.dom.magnifier, {scale: prevS}); layer.style.visibility = vis;
    this.timeline.invalidate();
    this.to.placeLens(this.mat.uniforms.uOrigin.value);
  }
}

/* ---------------- fluid (cursor) sim ---------------- */
class Fluid {
  constructor() {
    const res = 256, o = {type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping};
    const asp = W.w / W.h; this.res = new V2(Math.round(res * Math.max(asp, 1)), Math.round(res / Math.min(asp, 1)));
    const mk = () => new THREE.WebGLRenderTarget(this.res.x, this.res.y, o);
    this.vel = [mk(), mk()]; this.pres = [mk(), mk()]; this.div = mk();
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.scene = new THREE.Scene(); this.scene.add(this.quad);
    const tx = {value: new V2(1 / this.res.x, 1 / this.res.y)};
    const M = (f, u) => new THREE.ShaderMaterial({vertexShader: FS_VERT, fragmentShader: 'varying vec2 vUv;uniform vec2 uTexel;' + f, uniforms: Object.assign({uTexel: tx}, u), depthTest: false});
    this.mAdvect = M(`uniform sampler2D uVel;uniform float uDiss,uDt;void main(){vec2 v=texture2D(uVel,vUv).xy;gl_FragColor=vec4(texture2D(uVel,vUv-v*uDt*uTexel).xy*uDiss,0.,1.);}`, {uVel: {value: null}, uDiss: {value: .999 - .03}, uDt: {value: 1}});
    this.mSplat = M(`uniform sampler2D uVel;uniform vec2 uPoint,uForce;uniform float uRadius,uAsp;void main(){vec2 d=vUv-uPoint;d.x*=uAsp;float s=exp(-dot(d,d)/(uRadius*uRadius));gl_FragColor=vec4(texture2D(uVel,vUv).xy+uForce*s,0.,1.);}`, {uVel: {value: null}, uPoint: {value: new V2()}, uForce: {value: new V2()}, uRadius: {value: .049}, uAsp: {value: asp}});
    this.mDiv = M(`uniform sampler2D uVel;void main(){float l=texture2D(uVel,vUv-vec2(uTexel.x,0.)).x,r=texture2D(uVel,vUv+vec2(uTexel.x,0.)).x,b=texture2D(uVel,vUv-vec2(0.,uTexel.y)).y,t=texture2D(uVel,vUv+vec2(0.,uTexel.y)).y;gl_FragColor=vec4(.5*(r-l+t-b),0.,0.,1.);}`, {uVel: {value: null}});
    this.mJac = M(`uniform sampler2D uP,uDiv;uniform float uDecay;void main(){float l=texture2D(uP,vUv-vec2(uTexel.x,0.)).x,r=texture2D(uP,vUv+vec2(uTexel.x,0.)).x,b=texture2D(uP,vUv-vec2(0.,uTexel.y)).x,t=texture2D(uP,vUv+vec2(0.,uTexel.y)).x;float d=texture2D(uDiv,vUv).x;gl_FragColor=vec4((l+r+b+t-d)*.25*uDecay,0.,0.,1.);}`, {uP: {value: null}, uDiv: {value: null}, uDecay: {value: .991}});
    this.mGrad = M(`uniform sampler2D uP,uVel;void main(){float l=texture2D(uP,vUv-vec2(uTexel.x,0.)).x,r=texture2D(uP,vUv+vec2(uTexel.x,0.)).x,b=texture2D(uP,vUv-vec2(0.,uTexel.y)).x,t=texture2D(uP,vUv+vec2(0.,uTexel.y)).x;gl_FragColor=vec4(texture2D(uVel,vUv).xy-.5*vec2(r-l,t-b),0.,1.);}`, {uP: {value: null}, uVel: {value: null}});
    this.last = new V2(-1, -1);
  }
  pass(mat, target) { this.quad.material = mat; renderer.setRenderTarget(target); renderer.render(this.scene, this.cam); }
  swap(a) { const t = a[0]; a[0] = a[1]; a[1] = t; }
  update(nd) {
    this.mAdvect.uniforms.uVel.value = this.vel[0].texture; this.mAdvect.uniforms.uDt.value = nd; this.pass(this.mAdvect, this.vel[1]); this.swap(this.vel);
    if (pointer.moved && this.last.x >= 0) {
      const dx = (pointer.px.x - this.last.x) / W.w, dy = -(pointer.px.y - this.last.y) / W.h;
      if (Math.abs(dx) + Math.abs(dy) > 0) {
        const u = this.mSplat.uniforms; u.uVel.value = this.vel[0].texture; u.uPoint.value.set(pointer.px.x / W.w, 1 - pointer.px.y / W.h); u.uForce.value.set(dx * 50 * 10, dy * 50 * 10);
        this.pass(this.mSplat, this.vel[1]); this.swap(this.vel);
      }
    }
    if (pointer.px.x >= 0) this.last.copy(pointer.px);
    pointer.moved = false;
    this.mDiv.uniforms.uVel.value = this.vel[0].texture; this.pass(this.mDiv, this.div);
    this.mJac.uniforms.uDiv.value = this.div.texture;
    for (let i = 0; i < 12; i++) { this.mJac.uniforms.uP.value = this.pres[0].texture; this.pass(this.mJac, this.pres[1]); this.swap(this.pres); }
    this.mGrad.uniforms.uP.value = this.pres[0].texture; this.mGrad.uniforms.uVel.value = this.vel[0].texture; this.pass(this.mGrad, this.vel[1]); this.swap(this.vel);
  }
  get texture() { return this.vel[0].texture; }
}

/* ---------------- final pass: transition + fluid + chromatic aberration + vignette + grain ---------------- */
const post = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  vertexShader: FS_VERT, depthTest: false, depthWrite: false,
  uniforms: {tScene: {value: null}, tFluid: {value: null}, uTime: globalU.uTime, uResolution: globalU.uResolution, uVignette: {value: .5}, uVigColor: {value: new THREE.Color(0x0e0d0f)}, uGrain: {value: .076}, uGrainAnim: {value: REC ? 0 : 1}, uCA: {value: -.032 * 1.46}},
  fragmentShader: `varying vec2 vUv;uniform sampler2D tScene,tFluid;uniform float uTime,uVignette,uGrain,uCA,uGrainAnim;uniform vec2 uResolution;uniform vec3 uVigColor;
    float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    vec3 softLight(vec3 a,vec3 b){return mix(2.*a*b+a*a*(1.-2.*b),sqrt(a)*(2.*b-1.)+2.*a*(1.-b),step(.5,b));}
    void main(){vec2 fl=texture2D(tFluid,vUv).xy;float fm=length(fl);vec2 uv=vUv-(fm>1e-4?fl/fm:vec2(0.))*min(fm,1.)*.02;
      vec2 d=uv-.5;float r2=dot(d,d);vec3 c=vec3(0.);vec3 wsum=vec3(0.);
      for(int i=0;i<5;i++){float t=float(i)/4.;vec2 o=d*(1.+uCA*r2*t);vec3 w=vec3(1.-t,1.-abs(t-.5)*2.,t);c+=texture2D(tScene,.5+o).rgb*w;wsum+=w;}
      c/=wsum;c+=min(fm,1.)*.035;
      c=clamp(c,0.,1.);c=pow(c,vec3(1./2.2));
      float v=smoothstep(.85,.2,length(vUv-.5)*1.15);c=mix(uVigColor,c,mix(1.,v,uVignette));
      float g=hash(vUv*uResolution+fract(uTime*7.3*uGrainAnim)*91.);c=mix(c,softLight(c,vec3(g)),uGrain*2.);
      gl_FragColor=vec4(c,1.);}`
}));
const postScene = new THREE.Scene(); postScene.add(post);
const transScene = new THREE.Scene(); const transQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); transScene.add(transQuad);
const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
let compRT = makeRT();

/* ---------------- boot ---------------- */
const assets = {
  skyUp: tex('sky-up.jpg'), moon: tex('moon.jpg'), dawn: tex('dawn.jpg'), crystals: tex('crystals.jpg')
};
assets.skyUp.wrapS = assets.skyUp.wrapT = THREE.MirroredRepeatWrapping;
assets.dawn.wrapS = THREE.MirroredRepeatWrapping;
await new Promise(r => { const chk = () => loadedFrac >= 1 ? r() : setTimeout(chk, 50); chk(); });
try { await document.fonts.ready; } catch (e) {}

const s1 = new S1(assets), s2 = new S2(assets), s3 = new S3(assets), s4 = new S4(assets);
const sections = [s1, s2, s3, s4];
const layers = [1, 2, 3, 4].map(i => document.querySelector('.js-ui-' + i));

// lenis: duration 2, easeOutCubic; scroll locked until the intro unlocks it
const lenis = new Lenis({duration: 2, easing: t => 1 - Math.pow(1 - t, 3), smoothWheel: true});
window.__lenis = lenis;
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
history.scrollRestoration = 'manual'; scrollTo(0, 0);

sections.forEach((s, i) => s.buildScrollTrigger(layers[i], i === 3));
// UI blocks per section, bound to the exported ui-markers
const qs = (sel, root) => [...root.querySelectorAll(sel)];
s1.addBlocks([new Block(document.querySelector('.js-landing'), 'landing'), new Block(document.querySelector('.js-intro1'), 'intro1')]);
s1.animateUI = Q.has('nointro'); // the intro drives the landing until it unlocks scroll (orig animateUI)
{
  const f = qs('.js-fade', layers[1]), q = qs('.js-q', layers[1]);
  s2.addBlocks([new Block(f[0], 'project', {in: .05, out: .03, vis: .03}), new Block(f[1], 'std', {in: .1, out: .02, vis: .03})], [0, 5]);
}
s3.addBlocks([new Block(document.querySelector('.js-capture'), 'capture', {in: .2, out: .6}), new Block(document.querySelector('.js-mag-block'), 'std', {in: .1, out: .03, vis: .05})]);
{
  const f = qs('.js-fade', layers[3]);
  s4.addBlocks([new Block(f[0], 'std', {in: .05, out: .05, vis: .03}), new Block(f[1], 'close', {in: .05, out: .01, vis: 1})], [2, 4]);
}
const T1 = new Transition(s1, s2, transMat(SH_CIRCLE, {uRevealSmoothness: {value: .4}}));
const T2 = new Transition(s2, s3, transMat(SH_TILT, {uAngle: {value: .23}, uLineAnimationDuration: {value: .98}}));
const magU = {uOrigin: {value: new V2()}, uRevealSmoothness: {value: .03}, uDistortionToAmount: {value: .6}, uDistortionExponent: {value: 2}, uBeginUndistort: {value: .35}, uNoiseScale: {value: 10}, uNoiseStrength: {value: .217}, uNoiseSpeed: {value: 1.793},
  uZoomInEndPoint: {value: 1}, uZoomMinScale: {value: .62}, uZoomMaxScale: {value: 2}, uZoomRadiusEndPoint: {value: .457}, uRippleAmplitude: {value: .01}, uRippleSpeed: {value: 6}, uRippleFrequency: {value: 20}, uRipplePadding: {value: .02}, uRippleSmoothness: {value: .1}, uStartUnripple: {value: .7}, uRippleStart: {value: .2}, uRippleShakeEnd: {value: .5}, uRippleShakeAmount: {value: 10}};
const T3 = new MagTransition(s3, s4, transMat(SH_MAG, magU));
const transitions = [T1, T2, T3];
const fluid = new Fluid();

/* ---------------- loop ---------------- */
let lastT = performance.now(), vig = .5;
function frame() {
  const now = performance.now(); const dt = Math.min((now - lastT) / 1000, .1); lastT = now;
  const nd = dt / .016;
  globalU.uTime.value += dt;
  // which scenes are on screen
  let pair = null, single;
  if (T1.p > 0 && T1.p < 1) pair = [T1, s1, s2];
  else if (T2.p > 0 && T2.p < 1) pair = [T2, s2, s3];
  else if (T3.p > 0 && T3.p < 1) pair = [T3, s3, s4];
  else single = T1.p === 0 ? s1 : T2.p === 0 ? s2 : T3.p === 0 ? s3 : s4;
  const live = pair ? [pair[1], pair[2]] : [single];
  sections.forEach(s => { s.active = live.includes(s); });
  for (const s of live) s.update(dt, nd);
  for (const s of sections) { if (!s.active) { const o = s.options; s.camPathPosition = map(o.scrollPosition, 0, 1, o.pathRange.start, o.pathRange.end); } }
  // UI
  for (const s of sections) { if (s === s1 && !s1.animateUI) continue; for (const b of s.blocks) b.set(s.camPathPosition, b.marker); }
  // render
  fluid.update(nd);
  if (pair) {
    for (const s of live) { renderer.setRenderTarget(s.rt); renderer.render(s.scene, s.camera); }
    transQuad.material = pair[0].mat; renderer.setRenderTarget(compRT); renderer.render(transScene, orthoCam);
    post.material.uniforms.tScene.value = compRT.texture;
    const k = pair[0].mat.uniforms.uProgress.value; vig = THREE.MathUtils.lerp(pair[1].options.vignette, pair[2].options.vignette, k);
  } else {
    renderer.setRenderTarget(single.rt); renderer.render(single.scene, single.camera);
    post.material.uniforms.tScene.value = single.rt.texture; vig = single.options.vignette;
  }
  post.material.uniforms.uVignette.value = vig;
  post.material.uniforms.tFluid.value = fluid.texture;
  renderer.setRenderTarget(null); renderer.render(postScene, orthoCam);
}

/* ---------------- loader + intro ---------------- */
const arc = document.querySelector('.js-loader-arc'), pct = document.querySelector('.js-loader-pct');
gsap.to({v: 0}, {v: 100, duration: .6, ease: 'power2.out', onUpdate() { const v = this.targets()[0].v; arc.style.strokeDashoffset = 301.6 * (1 - v / 100); pct.textContent = Math.round(v); }});
function playIntro() {
  lenis.stop(); document.documentElement.classList.add('lock');
  const tl = gsap.timeline({defaults: {ease: 'expo.out'}});
  tl.fromTo(s1.options, {cameraZTranslate: 3}, {cameraZTranslate: 0, duration: 3}, 0)
    .fromTo(s1.blocks[0].tl, {progress: 0}, {progress: .5, duration: 2.5}, .5)
    .fromTo('.js-scroll-prompt', {y: '4rem', autoAlpha: 0}, {y: 0, autoAlpha: 1, duration: 1.5, onUpdate() { if (s1.blocks[0].tl.progress() > .66) { this.kill(); gsap.set('.js-scroll-prompt', {autoAlpha: 0}); } }}, 3)
    .call(() => { s1.animateUI = true; document.documentElement.classList.remove('lock'); lenis.start(); }, null, 2);
}
gsap.ticker.add(frame);
const loaderEl = document.querySelector('.js-loader');
if (Q.has('nointro')) {
  loaderEl.remove(); gsap.set('.js-scroll-prompt', {autoAlpha: 1}); s1.options.cameraZTranslate = 0;
} else {
  lenis.stop(); document.documentElement.classList.add('lock');
  gsap.timeline({delay: .3 + .6, defaults: {duration: .3, ease: 'power3.inOut'}})
    .to('.js-loader-ring', {autoAlpha: 0, duration: .8}, .8)
    .to('.js-loader-ring', {scale: .98, duration: .9}, .8)
    .set(loaderEl, {pointerEvents: 'none'}, 1.5)
    .to(loaderEl, {autoAlpha: 0, duration: .75}, 1)
    .call(playIntro, null, 1);
}

/* ---------------- chrome ---------------- */
const sectionTop = i => document.querySelectorAll('.section')[i].offsetTop;
document.querySelectorAll('[data-go]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault(); document.querySelector('.js-menu-panel')?.classList.remove('open');
  const i = +a.dataset.go; lenis.scrollTo(i === 0 ? 0 : sectionTop(i) + (i === 3 ? innerHeight : 0), {duration: 2.5});
}));
document.querySelector('.js-menu')?.addEventListener('click', () => document.querySelector('.js-menu-panel').classList.add('open'));
document.querySelector('.js-menu-close')?.addEventListener('click', () => document.querySelector('.js-menu-panel').classList.remove('open'));
let audio = null;
function toggleSound(force) {
  const btn = document.querySelector('.js-sound');
  if (!audio) {
    const ctx = new AudioContext(), len = ctx.sampleRate * 4, buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); let l = 0; for (let i = 0; i < len; i++) { l = (l + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.5; } }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 600;
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = .07; lg.gain.value = 260; lfo.connect(lg).connect(f.frequency); lfo.start();
    const g = ctx.createGain(); g.gain.value = 0; src.connect(f).connect(g).connect(ctx.destination); src.start();
    audio = {ctx, g, on: false};
  }
  audio.on = force ?? !audio.on; audio.ctx.resume();
  audio.g.gain.linearRampToValueAtTime(audio.on ? .5 : 0, audio.ctx.currentTime + .8);
  btn.classList.toggle('on', audio.on);
}
document.querySelector('.js-sound').addEventListener('click', () => toggleSound());
loaderEl.addEventListener('click', () => toggleSound(true), {once: true});

/* ---------------- resize ---------------- */
addEventListener('resize', () => {
  // mobile: the address bar showing/hiding only changes height a little; skip the full rebuild so scroll does not jump
  if (isTouch && innerWidth === W.w && Math.abs(innerHeight - W.h) < 160) return;
  W.w = innerWidth; W.h = innerHeight; renderer.setSize(W.w, W.h); globalU.uResolution.value.set(W.w, W.h);
  sections.forEach(s => s.resize()); compRT.setSize(W.w * DPR, W.h * DPR);
  for (const s of sections) for (const b of s.blocks) if (b.kind === 'question') b.build();
  for (const m of allStarMats) m.uniforms.uScale.value = W.h * DPR / 2;
  T3.onResize(); ScrollTrigger.refresh();
});
for (const s of sections) s.resize();
ScrollTrigger.refresh();
window.__app = {sections, transitions, lenis, s1, s2, s3, s4};
}
