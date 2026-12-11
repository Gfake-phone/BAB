// Lettore GLB compatto scritto per Hoop Builder.
// Legge file .glb (glTF 2.0 binario): nodi, mesh, skin, materiali PBR base,
// texture PNG/JPG incorporate e animazioni (traslazione, rotazione, scala).
// Stessa interfaccia del GLTFLoader di three: parse(buffer, path, onLoad, onError) e load(url, onLoad, onProgress, onError).
import * as THREE from 'three';

const COMP = {5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array};
const SIZE = {SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16};
const ATTR = {POSITION: 'position', NORMAL: 'normal', TEXCOORD_0: 'uv', TEXCOORD_1: 'uv1', COLOR_0: 'color', JOINTS_0: 'skinIndex', WEIGHTS_0: 'skinWeight', TANGENT: 'tangent'};
const PATH = {translation: 'position', rotation: 'quaternion', scale: 'scale'};
const NORM_DIV = {5120: 127, 5121: 255, 5122: 32767, 5123: 65535};

function splitGLB(buf){
  const dv = new DataView(buf);
  if (dv.getUint32(0, true) !== 0x46546C67) throw new Error('Non è un file .glb');
  let off = 12, json = null, bin = null;
  while (off < dv.byteLength){
    const len = dv.getUint32(off, true), type = dv.getUint32(off + 4, true);
    if (type === 0x4E4F534A) json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, off + 8, len)));
    else if (type === 0x004E4942) bin = buf.slice(off + 8, off + 8 + len);
    off += 8 + len;
  }
  if (!json) throw new Error('GLB senza JSON');
  return {json, bin};
}

function readAccessor(j, bin, i){
  const a = j.accessors[i], n = SIZE[a.type], T = COMP[a.componentType];
  const out = new T(a.count * n);
  if (a.bufferView !== undefined){
    const bv = j.bufferViews[a.bufferView], es = T.BYTES_PER_ELEMENT;
    const stride = bv.byteStride || n * es, base = (bv.byteOffset || 0) + (a.byteOffset || 0);
    if (stride === n * es) out.set(new T(bin.slice(base, base + a.count * n * es)));
    else {
      const dv = new DataView(bin);
      const get = {1: 'getInt8', 2: 'getInt16', 4: 'getFloat32'};
      for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++){
        const p = base + k * stride + c * es;
        out[k * n + c] = T === Float32Array ? dv.getFloat32(p, true) : T === Uint32Array ? dv.getUint32(p, true)
          : T === Uint16Array ? dv.getUint16(p, true) : T === Int16Array ? dv.getInt16(p, true) : T === Uint8Array ? dv.getUint8(p) : dv[get[1]](p);
      }
    }
  }
  if (a.sparse){
    const s = a.sparse, ib = j.bufferViews[s.indices.bufferView], vb = j.bufferViews[s.values.bufferView];
    const idx = new COMP[s.indices.componentType](bin.slice((ib.byteOffset || 0) + (s.indices.byteOffset || 0)), 0, s.count);
    const val = new T(bin.slice((vb.byteOffset || 0) + (s.values.byteOffset || 0)), 0, s.count * n);
    for (let k = 0; k < s.count; k++) for (let c = 0; c < n; c++) out[idx[k] * n + c] = val[k * n + c];
  }
  return {array: out, size: n, normalized: !!a.normalized, componentType: a.componentType};
}

function toFloat(acc){
  if (acc.array instanceof Float32Array) return acc.array;
  const f = new Float32Array(acc.array.length), d = acc.normalized ? NORM_DIV[acc.componentType] || 1 : 1;
  for (let i = 0; i < f.length; i++) f[i] = acc.array[i] / d;
  return f;
}

async function loadTexture(j, bin, ti, srgb){
  const t = j.textures[ti], img = j.images[t.source];
  if (!img || img.bufferView === undefined) return null;
  const bv = j.bufferViews[img.bufferView];
  const blob = new Blob([new Uint8Array(bin, bv.byteOffset || 0, bv.byteLength)], {type: img.mimeType || 'image/png'});
  const bmp = await createImageBitmap(blob, {imageOrientation: 'none'}).catch(() => null);
  if (!bmp) return null;
  const tex = new THREE.Texture(bmp);
  tex.flipY = false; tex.needsUpdate = true;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  const s = t.sampler !== undefined && j.samplers ? j.samplers[t.sampler] : {};
  if (s.wrapS === 33071) tex.wrapS = THREE.ClampToEdgeWrapping; else tex.wrapS = THREE.RepeatWrapping;
  if (s.wrapT === 33071) tex.wrapT = THREE.ClampToEdgeWrapping; else tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

async function buildMaterial(j, bin, mi){
  if (mi === undefined) return new THREE.MeshStandardMaterial({color: 0xcccccc});
  const m = j.materials[mi], p = m.pbrMetallicRoughness || {};
  const mat = new THREE.MeshStandardMaterial({
    metalness: p.metallicFactor !== undefined ? p.metallicFactor : 1,
    roughness: p.roughnessFactor !== undefined ? p.roughnessFactor : 1,
    side: m.doubleSided ? THREE.DoubleSide : THREE.FrontSide
  });
  mat.name = m.name || '';
  if (p.baseColorFactor){ mat.color.setRGB(p.baseColorFactor[0], p.baseColorFactor[1], p.baseColorFactor[2], THREE.LinearSRGBColorSpace); mat.opacity = p.baseColorFactor[3]; }
  if (m.alphaMode === 'BLEND') mat.transparent = true;
  if (m.alphaMode === 'MASK') mat.alphaTest = m.alphaCutoff !== undefined ? m.alphaCutoff : 0.5;
  if (p.baseColorTexture) mat.map = await loadTexture(j, bin, p.baseColorTexture.index, true);
  if (p.metallicRoughnessTexture){ const t = await loadTexture(j, bin, p.metallicRoughnessTexture.index, false); mat.metalnessMap = t; mat.roughnessMap = t; }
  if (m.normalTexture){ mat.normalMap = await loadTexture(j, bin, m.normalTexture.index, false); const s = m.normalTexture.scale !== undefined ? m.normalTexture.scale : 1; mat.normalScale.set(s, -s); }
  if (m.occlusionTexture) mat.aoMap = await loadTexture(j, bin, m.occlusionTexture.index, false);
  if (m.emissiveTexture) mat.emissiveMap = await loadTexture(j, bin, m.emissiveTexture.index, true);
  if (m.emissiveFactor) mat.emissive.setRGB(m.emissiveFactor[0], m.emissiveFactor[1], m.emissiveFactor[2], THREE.LinearSRGBColorSpace);
  return mat;
}

function buildGeometry(j, bin, prim){
  const g = new THREE.BufferGeometry();
  for (const k in prim.attributes){
    const name = ATTR[k]; if (!name) continue;
    const acc = readAccessor(j, bin, prim.attributes[k]);
    if (name === 'skinIndex') g.setAttribute(name, new THREE.BufferAttribute(acc.array instanceof Float32Array ? new Uint16Array(acc.array) : acc.array, acc.size));
    else g.setAttribute(name, new THREE.BufferAttribute(toFloat(acc), acc.size));
  }
  if (prim.indices !== undefined) g.setIndex(new THREE.BufferAttribute(readAccessor(j, bin, prim.indices).array, 1));
  if (!g.attributes.normal) g.computeVertexNormals();
  return g;
}

async function parseGLTF(buf){
  const {json: j, bin} = splitGLB(buf);
  const nodes = j.nodes || [];
  const jointSet = new Set(); for (const s of j.skins || []) for (const n of s.joints) jointSet.add(n);
  const mats = await Promise.all((j.materials || []).map((_, i) => buildMaterial(j, bin, i)));
  const defMat = new THREE.MeshStandardMaterial({color: 0xcccccc});
  const used = new Map();
  const uniq = n => { const c = used.get(n) || 0; used.set(n, c + 1); return c ? n + '_' + c : n; };

  const objs = nodes.map((n, i) => {
    let o;
    if (n.mesh !== undefined){
      const prims = j.meshes[n.mesh].primitives.filter(p => p.mode === undefined || p.mode === 4);
      const meshes = prims.map(p => {
        const geo = buildGeometry(j, bin, p), mat = p.material !== undefined ? mats[p.material] : defMat;
        return n.skin !== undefined ? new THREE.SkinnedMesh(geo, mat) : new THREE.Mesh(geo, mat);
      });
      if (meshes.length === 1 && !jointSet.has(i)) o = meshes[0];
      else { o = jointSet.has(i) ? new THREE.Bone() : new THREE.Group(); for (const m of meshes) o.add(m); }
      o.userData._meshes = meshes;
    } else o = jointSet.has(i) ? new THREE.Bone() : new THREE.Object3D();
    o.name = uniq(THREE.PropertyBinding.sanitizeNodeName(n.name || ('node_' + i)));
    if (n.matrix){ new THREE.Matrix4().fromArray(n.matrix).decompose(o.position, o.quaternion, o.scale); }
    else {
      if (n.translation) o.position.fromArray(n.translation);
      if (n.rotation) o.quaternion.fromArray(n.rotation);
      if (n.scale) o.scale.fromArray(n.scale);
    }
    return o;
  });
  nodes.forEach((n, i) => { for (const c of n.children || []) objs[i].add(objs[c]); });

  const scene = new THREE.Group(); scene.name = 'Scene';
  const sc = (j.scenes || [])[j.scene || 0];
  const roots = sc ? sc.nodes : nodes.map((_, i) => i).filter(i => !objs[i].parent);
  for (const r of roots) scene.add(objs[r]);
  scene.updateMatrixWorld(true);

  nodes.forEach((n, i) => {
    if (n.skin === undefined) return;
    const s = j.skins[n.skin], bones = s.joints.map(k => objs[k]);
    const inv = [];
    if (s.inverseBindMatrices !== undefined){
      const a = readAccessor(j, bin, s.inverseBindMatrices).array;
      for (let k = 0; k < bones.length; k++) inv.push(new THREE.Matrix4().fromArray(a, k * 16));
    } else for (let k = 0; k < bones.length; k++) inv.push(new THREE.Matrix4());
    for (const m of objs[i].userData._meshes) if (m.isSkinnedMesh){ m.updateMatrix(); m.bind(new THREE.Skeleton(bones, inv), m === objs[i] ? m.matrix : new THREE.Matrix4().multiplyMatrices(objs[i].matrix, m.matrix)); }
  });
  for (const o of objs) delete o.userData._meshes;

  const animations = (j.animations || []).map((a, ai) => {
    const tracks = [];
    for (const ch of a.channels){
      const path = PATH[ch.target.path]; if (!path || ch.target.node === undefined) continue;
      const smp = a.samplers[ch.sampler];
      const times = toFloat(readAccessor(j, bin, smp.input));
      let vals = toFloat(readAccessor(j, bin, smp.output));
      const interp = smp.interpolation === 'STEP' ? THREE.InterpolateDiscrete : THREE.InterpolateLinear;
      if (smp.interpolation === 'CUBICSPLINE'){
        const n = path === 'quaternion' ? 4 : 3, v = new Float32Array(times.length * n);
        for (let k = 0; k < times.length; k++) for (let c = 0; c < n; c++) v[k * n + c] = vals[k * n * 3 + n + c];
        vals = v;
      }
      const name = objs[ch.target.node].name + '.' + path;
      const T = path === 'quaternion' ? THREE.QuaternionKeyframeTrack : THREE.VectorKeyframeTrack;
      tracks.push(new T(name, Array.from(times), Array.from(vals), interp));
    }
    return new THREE.AnimationClip(a.name || ('animation_' + ai), -1, tracks);
  });

  return {scene, scenes: [scene], animations, asset: j.asset || {}, parser: null, userData: {}};
}

export class GLTFLoader {
  constructor(){ }
  parse(buf, path, onLoad, onError){
    parseGLTF(buf).then(onLoad, e => { if (onError) onError(e); else console.error(e); });
  }
  load(url, onLoad, onProgress, onError){
    fetch(url).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then(b => this.parse(b, '', onLoad, onError), e => { if (onError) onError(e); });
  }
  loadAsync(url){ return new Promise((res, rej) => this.load(url, res, undefined, rej)); }
}
