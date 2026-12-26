import * as THREE from 'three';
import { createScene } from './scene.js';
import { createCharacter, PARTS } from './character.js';
import { PRESETS } from './pose-presets.js';
import { defaultSkin, loadSkin } from './skin-loader.js';
import { download, downloadJSON } from './skin-export.js';
import { put, all, del } from './storage.js';
import { initTheme } from './theme-manager.js';

const $ = s => document.querySelector(s);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2);
let toastTimer;
function toast(message) {
  $('#toast').textContent = message;
  $('#toast').classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('on'), 2800);
}
// Semua aksi lewat sini agar error selalu tampil ke pengguna
const on = (selector, action, type = 'click') => $(selector).addEventListener(type, async event => {
  try { await action(event); } catch (error) { console.error(error); toast(error.message || 'Terjadi kesalahan'); }
});

initTheme();
const canvas = $('#view');
const view = createScene(canvas);
const skin = Object.assign(document.createElement('canvas'), { width: 64, height: 64 });
const ctx = skin.getContext('2d');
defaultSkin(ctx);
const texture = new THREE.CanvasTexture(skin);
Object.assign(texture, { magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter, generateMipmaps: false, colorSpace: THREE.SRGBColorSpace });
const character = createCharacter(texture);
view.scene.add(character.root);
const refresh = () => { texture.needsUpdate = true; };

// Tab panel
const tabs = document.querySelectorAll('[data-tab]');
tabs.forEach(tab => tab.onclick = () => {
  const open = !tab.classList.contains('on');
  tabs.forEach(t => t.classList.toggle('on', t === tab && open));
  document.querySelectorAll('[data-panel]').forEach(s => s.classList.toggle('on', s.dataset.panel === tab.dataset.tab));
  $('#panel').classList.toggle('hidden', !open);
});
on('#resetCam', view.resetCamera);
on('#grid', () => { view.grid.visible = !view.grid.visible; });

// Rotasi bagian tubuh
const part = $('#part');
PARTS.forEach(p => part.add(new Option(p, p)));
const sliders = ['x', 'y', 'z'].map(axis => {
  const label = document.createElement('label');
  const text = document.createElement('span');
  const input = Object.assign(document.createElement('input'), { type: 'range', min: -180, max: 180 });
  input.oninput = () => { character.joints[part.value].rotation[axis] = THREE.MathUtils.degToRad(input.value); sync(); };
  label.append(text, input);
  $('#sliders').append(label);
  return { axis, text, input };
});
function sync() {
  const rotation = character.joints[part.value].rotation;
  for (const { axis, text, input } of sliders) {
    const degrees = Math.round(THREE.MathUtils.radToDeg(rotation[axis]));
    input.value = degrees;
    text.textContent = `Rotasi ${axis.toUpperCase()}: ${degrees}°`;
  }
}
let gizmoOn = false;
function selectPart(name) {
  part.value = name;
  if (gizmoOn) view.gizmo.attach(character.joints[name]); else view.gizmo.detach();
  sync();
}
on('#part', () => selectPart(part.value), 'change');
on('#gizmo', () => { gizmoOn = !gizmoOn; $('#gizmo').classList.toggle('on', gizmoOn); selectPart(part.value); });
view.gizmo.addEventListener('objectChange', sync);

// Ketuk karakter untuk memilih bagian
const ray = new THREE.Raycaster();
let start;
canvas.addEventListener('pointerdown', e => { start = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', e => {
  if (!start || Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 4) return;
  ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), view.camera);
  const hit = ray.intersectObject(character.root, true)[0];
  if (hit) selectPart(hit.object.parent.name);
});

// Preset dan pose tersimpan
const applyPose = pose => { character.setPose(pose); sync(); };
for (const [name, pose] of Object.entries(PRESETS)) {
  const button = Object.assign(document.createElement('button'), { textContent: name, onclick: () => applyPose(pose) });
  $('#presets').append(button);
}
async function fill(selector, store) {
  $(selector).replaceChildren(...(await all(store)).map(item => new Option(item.name, item.id)));
}
async function picked(selector, store) {
  const item = (await all(store)).find(i => i.id === $(selector).value);
  if (!item) throw new Error('Belum ada data tersimpan');
  return item;
}
on('#resetPose', () => applyPose({}));
on('#savePose', async () => {
  const name = $('#poseName').value.trim();
  if (!name) throw new Error('Isi nama pose dulu');
  const id = uid();
  await put('poses', { id, name, pose: character.getPose() });
  await fill('#poseList', 'poses');
  $('#poseList').value = id;
  toast('Pose disimpan');
});
on('#loadPose', async () => applyPose((await picked('#poseList', 'poses')).pose));
on('#delPose', async () => {
  const item = await picked('#poseList', 'poses');
  if (!confirm(`Hapus pose "${item.name}"?`)) return;
  await del('poses', item.id);
  await fill('#poseList', 'poses');
  toast('Pose dihapus');
});
on('#exportPose', () => downloadJSON('cubeskin-pose.json', { app: 'CubeSkin', pose: character.getPose() }));

// Skin
let model = 'classic';
function setModel(value) {
  model = value === 'slim' ? 'slim' : 'classic';
  $('#model').value = model;
  character.build(model === 'slim');
}
on('#model', () => setModel($('#model').value), 'change');
on('#skinFile', async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  if (file.type !== 'image/png') throw new Error('Pilih file PNG');
  const url = URL.createObjectURL(file);
  try { await loadSkin(url, ctx); } finally { URL.revokeObjectURL(url); }
  refresh();
  toast('Skin dimuat');
}, 'change');
on('#resetSkin', () => { defaultSkin(ctx); refresh(); });
on('#exportSkin', () => download('cubeskin-skin.png', skin.toDataURL()));
on('#shot', () => {
  const { renderer, scene, camera, gizmo } = view;
  const visible = gizmo.visible;
  gizmo.visible = false;
  renderer.render(scene, camera);
  download('cubeskin-screenshot.png', canvas.toDataURL());
  gizmo.visible = visible;
});

// Project
let projectId = uid();
const snapshot = () => ({
  app: 'CubeSkin', version: 1, id: projectId,
  name: $('#projName').value.trim() || 'Tanpa nama',
  model, skin: skin.toDataURL(), pose: character.getPose()
});
async function restore(project) {
  if (project?.app !== 'CubeSkin' || !String(project.skin).startsWith('data:image/png;base64,')) throw new Error('File project tidak valid');
  await loadSkin(project.skin, ctx);
  refresh();
  setModel(project.model);
  applyPose(project.pose);
  projectId = project.id || uid();
  $('#projName').value = project.name || '';
}
on('#newProj', () => {
  if (!confirm('Mulai project baru? Perubahan yang belum disimpan akan hilang.')) return;
  projectId = uid();
  $('#projName').value = '';
  defaultSkin(ctx);
  refresh();
  setModel('classic');
  applyPose({});
});
on('#saveProj', async () => {
  await put('projects', snapshot());
  await fill('#projList', 'projects');
  $('#projList').value = projectId;
  toast('Project disimpan');
});
on('#openProj', async () => restore(await picked('#projList', 'projects')));
on('#delProj', async () => {
  const item = await picked('#projList', 'projects');
  if (!confirm(`Hapus project "${item.name}"?`)) return;
  await del('projects', item.id);
  await fill('#projList', 'projects');
  toast('Project dihapus');
});
on('#exportProj', () => downloadJSON('cubeskin-project.json', snapshot()));
on('#projFile', async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  await restore(JSON.parse(await file.text()));
  projectId = uid(); // jangan menimpa project lama
  toast('Project diimpor, klik Simpan untuk menyimpannya');
}, 'change');

sync();
Promise.all([fill('#poseList', 'poses'), fill('#projList', 'projects')]).catch(() => toast('Penyimpanan lokal tidak tersedia'));
