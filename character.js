import * as THREE from 'three';

// Tiap bagian: ukuran, pivot (sendi), offset mesh dari pivot, UV dasar, UV lapisan luar
const layout = slim => {
  const a = slim ? 3 : 4, o = slim ? 0.5 : 1;
  return {
    head:     [[8, 8, 8],  [0, 24, 0],  [0, 4, 0],   [0, 0],   [32, 0]],
    body:     [[8, 12, 4], [0, 24, 0],  [0, -6, 0],  [16, 16], [16, 32]],
    rightArm: [[a, 12, 4], [-5, 22, 0], [-o, -4, 0], [40, 16], [40, 32]],
    leftArm:  [[a, 12, 4], [5, 22, 0],  [o, -4, 0],  [32, 48], [48, 48]],
    rightLeg: [[4, 12, 4], [-2, 12, 0], [0, -6, 0],  [0, 16],  [0, 32]],
    leftLeg:  [[4, 12, 4], [2, 12, 0],  [0, -6, 0],  [16, 48], [0, 48]]
  };
};
export const PARTS = Object.keys(layout(false));
const AXES = ['x', 'y', 'z'];

// Kotak dengan UV format skin Minecraft 64x64
function box([w, h, d], [u, v], inflate, material) {
  const geometry = new THREE.BoxGeometry(w + inflate, h + inflate, d + inflate);
  // Urutan sisi Three.js: +x, -x, +y, -y, +z, -z (karakter menghadap +z)
  const faces = [
    [u + d + w, v + d, d, h], [u, v + d, d, h],
    [u + d, v, w, d], [u + d + w, v + d, w, -d],
    [u + d, v + d, w, h], [u + 2 * d + w, v + d, w, h]
  ];
  faces.forEach(([x, y, fw, fh], i) => {
    [[x, y], [x + fw, y], [x, y + fh], [x + fw, y + fh]].forEach(([px, py], j) =>
      geometry.attributes.uv.setXY(i * 4 + j, px / 64, 1 - py / 64));
  });
  return new THREE.Mesh(geometry, material);
}

export function createCharacter(texture) {
  const root = new THREE.Group();
  const base = new THREE.MeshLambertMaterial({ map: texture });
  const outer = new THREE.MeshLambertMaterial({ map: texture, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide });
  const joints = {};

  function build(slim) {
    for (const [name, [size, pivot, offset, uv, outerUv]] of Object.entries(layout(slim))) {
      let joint = joints[name];
      if (!joint) {
        joint = joints[name] = new THREE.Group();
        joint.name = name;
        root.add(joint);
      }
      joint.children.forEach(mesh => mesh.geometry.dispose());
      joint.clear();
      joint.position.set(...pivot);
      for (const mesh of [box(size, uv, 0, base), box(size, outerUv, 0.5, outer)]) {
        mesh.position.set(...offset);
        joint.add(mesh);
      }
    }
  }

  // Pose disimpan dalam derajat agar JSON mudah dibaca
  const getPose = () => ({
    y: root.position.y,
    ...Object.fromEntries(PARTS.map(n => [n, AXES.map(a => Math.round(THREE.MathUtils.radToDeg(joints[n].rotation[a])))]))
  });
  const setPose = (pose = {}) => {
    root.position.y = Number(pose.y) || 0;
    for (const n of PARTS) {
      joints[n].rotation.set(...[0, 1, 2].map(i => THREE.MathUtils.degToRad(Number(pose[n]?.[i]) || 0)));
    }
  };

  build(false);
  return { root, joints, build, getPose, setPose };
}
