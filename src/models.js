import * as T from "three";
const geo = [
    new T.BoxGeometry(),
    new T.DodecahedronGeometry(0.5, 0),
    new T.CylinderGeometry(0.5, 0.5, 1, 12),
    new T.SphereGeometry(0.5, 12, 9),
    new T.ConeGeometry(0.5, 1, 8),
  ],
  mats = new Map();
export function group(p, x = 0, y = 0, z = 0) {
  const o = new T.Group();
  p.add(o);
  o.position.set(x, y, z);
  return o;
}
export function box(p, c, x, y, z, w, h, d, k = 0) {
  if (!mats.has(c))
    mats.set(c, new T.MeshLambertMaterial({ color: c, flatShading: true }));
  let m = new T.Mesh(geo[k], mats.get(c));
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  m.castShadow = m.receiveShadow = true;
  p.add(m);
  return m;
}
export function batch(root) {
  root.updateMatrixWorld();
  geo.forEach((geometry) => {
    let a = [];
    root.traverse((o) => {
      if (o.geometry === geometry) a.push(o);
    });
    if (!a.length) return;
    let mesh = new T.InstancedMesh(
      geometry,
      new T.MeshLambertMaterial({ flatShading: true }),
      a.length,
    );
    a.forEach((o, i) => {
      mesh.setMatrixAt(i, o.matrixWorld);
      mesh.setColorAt(i, o.material.color);
      o.removeFromParent();
    });
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
  });
}
export function label(
  p,
  t,
  x,
  y,
  z,
  w,
  h,
  bg = "#28443c",
  fg = "#fff",
  rot = 0,
) {
  let el = document.createElement("canvas");
  el.width = 768;
  el.height = Math.max(64, (768 * h) / w);
  let c = el.getContext("2d");
  c.fillStyle = bg;
  c.fillRect(0, 0, 768, el.height);
  c.fillStyle = fg;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = `bold ${el.height * 0.66}px Arial`;
  c.fillText(t, 384, el.height * 0.53, 730);
  let map = new T.CanvasTexture(el);
  map.colorSpace = T.SRGBColorSpace;
  let m = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, side: T.DoubleSide }),
  );
  m.position.set(x, y, z);
  m.rotation.y = rot;
  p.add(m);
  return m;
}
export function person(root, x, z, npc = "") {
  let o = group(root, x, 0, z),
    body = group(o, 0, 0.88),
    coat = npc || "#161727",
    pant = "#181b29",
    skin = "#ffbc94",
    hair = npc ? "#39292a" : "#653125",
    white = "#fff9ed",
    arms = [],
    legs = [];
  let b = (...a) => box(body, ...a);
  b(coat, 0, 0.28, 0, 0.425, 0.63, 0.295, 3);
  b(coat, 0, 0.085, 0, 0.41, 0.23, 0.3, 3);
  b(pant, 0, 0.016, 0, 0.39, 0.105, 0.29, 2);
  b(coat, 0, 0.465, 0, 0.49, 0.192, 0.255, 3);
  b(white, 0, 0.28, 0.147, 0.013, 0.48, 0.01);
  b(skin, 0, 0.565, 0, 0.13, 0.17, 0.13, 2);
  b(skin, 0, 0.75, 0.017, 0.327, 0.403, 0.325, 3);
  b(hair, 0, 0.83, -0.027, 0.362, 0.34, 0.363, 3);
  b("#df855f", 0, 0.708, 0.179, 0.032, 0.044, 0.025, 3);
  b("#a83838", 0, 0.665, 0.164, 0.074, 0.015, 0.015, 3);
  for (let s of [-1, 1]) {
    b(white, s * 0.067, 0.756, 0.169, 0.069, 0.034, 0.02, 3);
    b("#2b2024", s * 0.066, 0.756, 0.18, 0.03, 0.034, 0.012, 3);
    b(hair, s * 0.068, 0.799, 0.161, 0.075, 0.014, 0.021).rotation.z = s * 0.12;
    if (!npc)
      for (let i = 0; i < 5; i++) {
        let h = b(
          i % 2 ? hair : "#773b28",
          s * (0.18 - i * 0.042),
          0.707 - i * 0.009,
          0.068 - i * 0.065,
          0.107,
          0.43 + i * 0.018,
          0.17,
          3,
        );
        h.rotation.z = -s * 0.15;
        b(
          hair,
          s * (0.192 - i * 0.046),
          0.533 - i * 0.018,
          0.046 - i * 0.065,
          0.099,
          0.202,
          0.12,
          3,
        ).rotation.z = s * 0.4;
      }
    let l = group(body, s * 0.103, 0, 0),
      a = group(body, s * 0.226, 0.46, 0);
    legs.push(l);
    arms.push(a);
    a.rotation.z = s * 0.105;
    box(l, pant, 0, -0.213, 0, 0.209, 0.54, 0.23, 3);
    box(l, pant, 0, -0.573, 0, 0.157, 0.51, 0.171, 2);
    box(l, white, 0, -0.782, 0.04, 0.182, 0.166, 0.312, 3);
    box(l, "#dad6e3", 0, -0.841, 0.04, 0.168, 0.047, 0.27);
    box(a, coat, 0, -0.245, 0, 0.145, 0.6, 0.17, 3);
    box(a, coat, 0, -0.435, 0.02, 0.116, 0.257, 0.127, 2);
    box(a, skin, 0, -0.601, 0.026, 0.101, 0.165, 0.114, 3);
    if (!npc)
      for (let j = -1; j <= 1; j++) {
        box(a, white, s * 0.065, -0.226, j * 0.029, 0.011, 0.447, 0.015);
        box(l, white, s * 0.095, -0.187, j * 0.033, 0.011, 0.388, 0.017);
        box(l, white, s * 0.078, -0.568, j * 0.029, 0.01, 0.39, 0.016);
      }
  }
  let phone = b("#303143", 0.29, -0.08, 0.1, 0.115, 0.205, 0.024);
  return {
    o,
    body,
    arms,
    legs,
    pose(t, moving, sit, use, tired, phoneOn) {
      phone.visible = phoneOn;
      let wave = Math.sin(t * 10) * (moving ? 0.58 : 0);
      legs.forEach((l, i) => {
        let s = i ? 1 : -1;
        l.rotation.x = T.MathUtils.lerp(
          l.rotation.x,
          sit ? -1.46 : s * wave,
          0.35,
        );
        arms[i].rotation.x = T.MathUtils.lerp(
          arms[i].rotation.x,
          (use || phoneOn) && i
            ? -1.4 + Math.sin(t * 15) * 0.36
            : -s * wave - 0.1,
          0.4,
        );
      });
      if (phoneOn) phone.position.set(0.3, 0.43, 0.58);
      body.position.y = T.MathUtils.lerp(
        body.position.y,
        (sit ? 0.48 : 0.88) + Math.sin(t * 3) * 0.012 + Math.abs(wave) * 0.092,
        0.4,
      );
      body.rotation.x = tired ? 0.19 : moving ? 0.09 : 0;
    },
  };
}
export function animal(root, c, dog = false) {
  let o = group(root),
    b = (...a) => box(o, ...a);
  b(c, 0, 0.265, 0, 0.263, 0.345, 0.55, 3);
  b(c, 0, 0.433, 0.242, 0.338, 0.32, 0.32, 3);
  b("#fff3dc", 0, 0.392, 0.376, 0.19, 0.113, 0.11, 3);
  b("#351f2d", 0, 0.421, 0.432, 0.055, 0.04, 0.023, 3);
  for (let s of [-1, 1]) {
    b(c, s * 0.096, 0.596, 0.22, 0.139, 0.158, 0.109, 4);
    b("#252323", s * 0.077, 0.464, 0.382, 0.042, 0.05, 0.028, 3);
    for (let j of [-1, 1])
      b(c, s * 0.08, 0.126, j * 0.15, 0.082, 0.25, 0.086, 2);
  }
  let tail = b(c, 0, 0.389, -0.32, 0.052, 0.427, 0.064, 2);
  tail.rotation.x = -0.52;
  if (dog) o.scale.setScalar(1.4);
  return { o, tail };
}
export function car(p, x, z, c) {
  let o = group(p, x, 0, z),
    b = (...a) => box(o, ...a);
  b(c, 0, 0.57, 0, 1.84, 0.64, 4.23);
  b("#27344b", 0, 1.092, -0.09, 1.68, 0.61, 2.56);
  b(c, 0, 1.425, -0.09, 1.74, 0.108, 2.57);
  for (let i of [-1, 1]) {
    for (let j of [-1, 1]) {
      b("#22212a", i * 0.91, 0.35, j * 1.31, 0.695, 0.22, 0.695, 2).rotation.z =
        1.57;
      b("#b4b4b7", i * 1.03, 0.35, j * 1.31, 0.403, 0.04, 0.403, 2).rotation.z =
        1.57;
      b(
        j > 0 ? "#ffe59c" : "#ec3834",
        i * 0.637,
        0.697,
        j * 2.122,
        0.45,
        0.217,
        0.037,
      );
      b(c, i * 0.827, 1.12, j * 1.23 - 0.09, 0.08, 0.6, 0.081);
    }
    b(c, i * 0.83, 1.12, 0, 0.067, 0.58, 0.138);
    b("#23232b", 0, 0.41, i * 2.13, 1.8, 0.16, 0.07);
    b("#fff", 0, 0.64, i * 2.145, 0.52, 0.146, 0.018);
  }
  return o;
}
