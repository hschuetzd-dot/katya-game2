import { accents } from "./atmosphere";
import * as T from "three";
import { build } from "./locations";
import { person, car } from "./models";
import { g, opt, boost, pick, xp, own } from "./game";
export const ui = {
  menu: true,
  page: "",
  keys: {},
  sit: false,
  use: 0,
  near: null,
  path: [],
  loading: false,
  notice: "",
  until: 0,
  revision: 0,
  look: 0,
  zoom: 4,
  moveX: 0,
  moveZ: 0,
};
export function say(msg, duration = 3200) {
  ui.notice = msg;
  ui.until = performance.now() + duration;
}
let ctx,
  beat = 0;
export function enable() {
  if (ctx || !window.AudioContext) return;
  ctx = new AudioContext();
  setInterval(() => {
    if (document.hidden) return;
    let f = [110, 87.31, 130.81, 98][Math.floor(beat / 8) % 4];
    if (beat % 4 === 0) tone(f, 0.95, "music", 0.13);
    if (beat % 8 !== 7)
      tone(f * [2, 3, 4, 3, 5, 4, 3, 2][beat % 8], 1.47, "music", 0.046);
    beat++;
    if (ui.menu || ui.page) return;
    if (g.place === 3 && beat % 11 === 0) tone(1470, 0.065, "ambient");
    if (g.place === 0 && g.pets.length && beat % 37 === 0)
      tone(588, 0.5, "voice");
    if (g.place === 1 && beat % 8 < 3)
      tone(74, 0.16, "ambient", 0.09, "sawtooth");
    if (g.place === 2) {
      if (g.z > 8 && beat % 9 < 2) tone(236, 0.34, "ambient");
      if (g.weather === 2)
        for (let i = 0; i < 14; i++)
          setTimeout(
            () => tone(1200 + Math.random() * 1900, 0.05, "ambient", 0.013),
            i * 24,
          );
      if (beat % 13 < 2) tone(980 + (beat % 2) * 284, 0.19, "ambient", 0.05);
      if (Math.abs(g.x - 13) < 7) tone(58, 0.218, "ambient", 0.23);
    }
  }, 365);
}
export function tone(f = 760, d = 0.09, key = "fx", vol = 0.12, type = "sine") {
  if (!ctx || opt.mute || !opt.master || !opt[key]) return;
  let a = ctx.createOscillator(),
    v = ctx.createGain();
  a.type = type;
  a.frequency.value = f;
  v.gain.setValueAtTime((vol * opt.master * opt[key]) / 1e4, ctx.currentTime);
  v.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + d);
  a.connect(v).connect(ctx.destination);
  a.start();
  a.stop(ctx.currentTime + d);
}
export function voice(text) {
  say(text);
  tone(332, 0.32, "voice");
  try {
    let v = speechSynthesis
      .getVoices()
      .find((v) => v.localService && v.lang.startsWith("ru"));
    if (v && !opt.mute) {
      let q = new SpeechSynthesisUtterance(text);
      q.voice = v;
      q.volume = (opt.master * opt.voice) / 1e4;
      speechSynthesis.speak(q);
    }
  } catch {}
}
export function near() {
  return ui.near;
}
let world, decorate;
export function points() {
  return world?.points || [];
}
const free = (x, z, r = 0.285, camera = false) =>
  Math.abs(x) < world.w - r &&
  Math.abs(z) < world.d - r &&
  !world.walls.some(
    ([a, b, c, d, h]) =>
      (!camera || h > 1.74) &&
      Math.abs(a - x) < c + r &&
      Math.abs(b - z) < d + r,
  );
export function walk(id) {
  if (ui.built !== ui.revision) {
    ui.queued = id;
    return;
  }
  let pt = points().find((p) => p.id === id);
  if (!pt) return;
  ui.sit = false;
  let q = [{ x: g.x, z: g.z }],
    seen = new Set(),
    goal = null;
  for (let i = 0; i < q.length && i < 16000; i++) {
    let o = q[i];
    if (Math.hypot(o.x - pt.x, o.z - pt.z) < 1.025) {
      goal = o;
      break;
    }
    for (let [a, b] of [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0],
    ]) {
      let x = o.x + a * 0.5,
        z = o.z + b * 0.5,
        k = Math.round(x * 2) + "," + Math.round(z * 2);
      if (!seen.has(k) && free(x, z)) {
        seen.add(k);
        q.push({ x, z, prev: o });
      }
    }
  }
  ui.path = [];
  if (!goal) return say("Подойди поближе");
  while (goal.prev) {
    ui.path.unshift(goal);
    goal = goal.prev;
  }
  ui.target = id;
}
export function run(canvas, interact) {
  let gl = canvas.getContext("webgl2", { antialias: opt.quality > 1 }),
    ext = gl.getExtension("WEBGL_debug_renderer_info"),
    soft =
      ext &&
      /swiftshader|llvmpipe/i.test(
        gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
      );
  let renderer = new T.WebGLRenderer({
      canvas,
      context: gl,
      antialias: opt.quality > 1,
      powerPreference: "high-performance",
    }),
    scene,
    camera = new T.PerspectiveCamera(58, 1, 0.04, 200),
    sun,
    hemi,
    hero,
    revision = -1,
    last = 0,
    jump = 0,
    vy = 0,
    frame,
    chat = 0,
    step = 0,
    rain,
    ride,
    prevW,
    prevH,
    quality,
    clock = 0;
  function clean() {
    if (!scene) return;
    scene.traverse((o) => {
      if (o.userData.shared) return;
      if (o.userData.sky) {
        o.material.dispose();
        o.geometry.dispose();
      }
      if (o.isInstancedMesh) {
        o.dispose();
        o.material.dispose();
      }
      if (o.material?.map || o.isPoints) {
        o.material.map?.dispose();
        o.material.dispose();
        o.geometry.dispose();
      }
    });
    sun.shadow.dispose();
  }
  function rebuild() {
    clean();
    scene = new T.Scene();
    scene.background = new T.Color();
    scene.fog = new T.FogExp2(0xefd6bd, 0.019);
    hemi = new T.HemisphereLight(0xfff7ec, 0xe7ac97, 1.95);
    sun = new T.DirectionalLight(0xffebcb, 2.1);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, {
      left: -18,
      right: 18,
      top: 18,
      bottom: -18,
      far: 90,
    });
    sun.shadow.normalBias = 0.038;
    scene.add(sun, hemi, sun.target);
    world = build(scene);
    hero = person(scene, g.x, g.z);
    decorate = accents(scene, hero, world);
    hero.o.rotation.y = Math.PI - g.yaw;
    if (g.drive) ride = car(scene, g.x, g.z, g.car);
    if (g.place === 2 && [2, 4].includes(g.weather)) {
      let geo = new T.BufferGeometry();
      geo.setAttribute(
        "position",
        new T.Float32BufferAttribute(
          Array.from({ length: 4500 }, () => Math.random() * 35 - 17.5),
          3,
        ),
      );
      rain = new T.Points(
        geo,
        new T.PointsMaterial({
          color: 0xffffff,
          size: g.weather === 4 ? 0.088 : 0.036,
        }),
      );
      scene.add(rain);
    } else rain = null;
    revision = ui.revision;
    ui.path = [];
    ui.near = null;
    ui.target = null;
    ui.loading = false;
    ui.built = revision;
    if (ui.queued) {
      let id = ui.queued;
      ui.queued = null;
      walk(id);
    }
    chat = 0;
  }
  function render(now) {
    frame = requestAnimationFrame(render);
    if (ui.menu || document.hidden) {
      last = now;
      return;
    }
    if (now - last < 1000 / opt.fps - 1) return;
    let dt = Math.min(0.2, (now - last) / 1000);
    last = now;
    if (revision !== ui.revision) rebuild();
    if (
      prevW !== innerWidth ||
      prevH !== innerHeight ||
      quality !== opt.quality
    ) {
      quality = opt.quality;
      renderer.setPixelRatio(
        soft ? [0.32, 0.48, 0.62, 0.8][quality] : [0.65, 1, 1.35, 1.7][quality],
      );
      renderer.setSize((prevW = innerWidth), (prevH = innerHeight), false);
      camera.aspect = prevW / prevH;
      camera.updateProjectionMatrix();
      renderer.shadowMap.enabled = quality > 0 && !soft;
      renderer.shadowMap.type = T.PCFShadowMap;
    }
    let { keys: k } = ui,
      t = now / 1000,
      work = g.s && !g.s.urgent,
      freePlay = !ui.page && !work,
      street = g.place === 2,
      dx = 0,
      dz = 0,
      speed = 0,
      moving = false;
    clock += dt;
    let sin = Math.sin(g.yaw),
      cos = Math.cos(g.yaw);
    if (freePlay) {
      let a = Number(!!k.KeyW) - Number(!!k.KeyS) + ui.moveZ,
        b = Number(!!k.KeyD) - Number(!!k.KeyA) + ui.moveX;
      if (a || b) {
        ui.path = [];
        ui.target = null;
        ui.sit = false;
        let len = Math.max(1, Math.hypot(a, b));
        dx = (a * sin + b * cos) / len;
        dz = (b * sin - a * cos) / len;
      } else if (ui.path.length) {
        let h = ui.path[0];
        dx = h.x - g.x;
        dz = h.z - g.z;
        let l = Math.hypot(dx, dz);
        if (l < 0.18) {
          ui.path.shift();
          dx = dz = 0;
        } else {
          dx /= l;
          dz /= l;
          let y = Math.atan2(dx, -dz);
          g.yaw +=
            Math.atan2(Math.sin(y - g.yaw), Math.cos(y - g.yaw)) * dt * 5;
        }
      } else if (ui.target) {
        let id = ui.target;
        ui.target = null;
        interact(id);
        return;
      }
      let fast =
        (k.ShiftLeft || k.ShiftRight || ui.path.length) && g.energy > 2;
      speed =
        (g.drive ? 11 : k.ControlLeft ? 1.55 : fast ? 5 : 3.15) *
        (1 + 0.05 * g.skills[0]);
      moving = !!(dx || dz);
      if (moving) {
        let v = Math.min(0.34, speed * dt);
        if (free(g.x + dx * v, g.z)) g.x += dx * v;
        if (free(g.x, g.z + dz * v)) g.z += dz * v;
        hero.o.rotation.y = Math.atan2(dx, dz);
        if (fast) boost(-dt * 0.32);
        if (t > step) {
          tone(street ? 111 : 173, 0.117, "ambient", 0.11, "triangle");
          step = t + (fast ? 0.238 : 0.36);
        }
        if (street && g.walk) {
          g.walkTime = (g.walkTime || 0) + dt;
          if (g.walkTime > 12) {
            xp(10);
            boost(0, 4);
            g.walkTime = 0;
            let p = g.pets.find((p) => p.id >= 4);
            if (p) p.friend = Math.min(10, p.friend + 0.2);
            say("Прогулка · +10 опыта");
          }
        }
      }
      if (k.Space && jump <= 0) vy = 4.5;
      vy -= dt * 11;
      jump = Math.max(0, jump + vy * dt);
      if (ui.sit) boost(dt * (1 + g.food / 100), dt * 0.35);
      if (g.tv && g.place === 0) boost(0, dt * 0.8);
      let dist = 1.85;
      ui.near = null;
      for (let p of points()) {
        let l = Math.hypot(g.x - p.x, g.z - p.z);
        if (l < dist) {
          ui.near = p;
          dist = l;
        }
      }
      if (street && t > chat) {
        let n = world.npcs.find(
          (n) => Math.hypot(g.x - n.o.position.x, g.z - n.o.position.z) < 3.7,
        );
        if (n) {
          voice(
            g.rep >= 25
              ? "Екатерина, спасибо за помощь району!"
              : n.sit
                ? pick([
                    "Вот раньше продукты дешевле были…",
                    "А девочка-то хорошая.",
                    "Серёга, ты мне полтинник должен.",
                  ])
                : pick([
                    "Катюх, опять на смену?",
                    "Семки есть?",
                    "Эй, красавица, опять на работу?",
                    "Удачной смены, район с тобой!",
                  ]),
          );
          chat = t + 16;
        }
      }
    }
    let intro = ui.page === "Утро",
      use = t < ui.use || (work && g.s.progress > 0);
    hero.o.visible = !g.drive;
    hero.o.position.set(g.x, jump, g.z);
    hero.o.scale.y = k.ControlLeft ? 0.68 : 1;
    hero.pose(clock, moving, ui.sit, use, g.energy < 15, ui.page === "Телефон");
    if (intro) {
      hero.o.position.set(-0.89, 0.805, 3.28);
      hero.o.rotation.set(0, 0, -Math.PI / 2);
    } else {
      if (hero.o.rotation.z !== 0) hero.o.rotation.set(0, Math.PI, 0);
      if (g.drive) {
        ride.position.set(g.x, 0, g.z);
        ride.rotation.y = hero.o.rotation.y;
      }
    }
    world.animals.forEach(({ o, tail, x, z, pet }, i) => {
      let follow =
          pet &&
          (pet.id >= 4 || t % 19 < 8 || performance.now() - ui.fade < 6000),
        nap = pet && !follow && t % 30 > 19,
        [bx, bz] = own(12) ? g.layout?.[12] || [-3, 2.5] : [0.57, 3.15],
        a = follow
          ? g.x - 0.79 - i * 0.32
          : nap
            ? bx
            : x + Math.sin(t * 0.72 + i) * 1.4,
        b = follow ? g.z + 0.38 : nap ? bz : z + Math.sin(0.47 * t);
      o.rotation.y = Math.atan2(a - o.position.x, b - o.position.z);
      o.position.lerp(
        new T.Vector3(a, nap ? (own(12) ? 0.322 : 0.563) : 0, b),
        dt * 2,
      );
      tail.rotation.z = Math.sin(t * 6) * 0.51;
    });
    world.npcs.forEach(({ o, x, z, r, sit, pose }, i) => {
      o.visible = g.time < 1330 || i % 2 === 0;
      o.position.z = z + Math.sin(t * 0.52 + i) * r;
      if (r) o.rotation.y = Math.cos(t * 0.52 + i) > 0 ? 0 : Math.PI;
      pose(t + i, r, sit, false, false);
    });
    world.birds.forEach((a, i) => {
      a.position.y +=
        ((g.z > 7 && Math.abs(g.x) < 4 ? 6 + Math.sin(i) : 2.92) -
          a.position.y) *
        dt *
        1.82;
      a.position.z = 11.7 - (a.position.y - 2.92) * 1.6;
      a.rotation.x = Math.sin(t * 4 + i) * 0.23;
    });
    world.doors.forEach(
      (a, i) =>
        (a.position.x +=
          ((i ? 1 : -1) * (g.z < -10 && Math.abs(g.x) < 3 ? 2 : 0.699) -
            a.position.x) *
          Math.min(1, dt * 6)),
    );
    let night = g.time > 1240,
      sunset = g.time > 1000 && g.time < 1241;
    scene.background.set(
      night ? 0x303551 : sunset ? 0xffae89 : g.weather ? 0xc9c8cf : 0x9ecff3,
    );
    scene.fog.color.copy(scene.background);
    scene.fog.density = street ? (g.weather === 3 ? 0.066 : 0.015) : 0.002;
    sun.color.set(sunset ? 0xff994d : 0xffebca);
    sun.position.set(g.x + 12, street ? (sunset ? 10 : 23) : 7, g.z + 9);
    sun.target.position.set(g.x, 0, g.z);
    sun.intensity = street ? (night ? 0.21 : 2) : 1.1;
    sun.castShadow = street;
    hemi.intensity = street
      ? night
        ? 0.9
        : 1.85
      : g.place === 1
        ? 1.52 + Math.sin(t * 43) * 0.11
        : 2.06;
    if (rain) {
      rain.position.set(g.x, 0, g.z);
      let arr = rain.geometry.attributes.position;
      for (let i = 0; i < arr.count; i++) {
        let y = arr.getY(i) - dt * (g.weather === 2 ? 10 : 1.4);
        arr.setY(i, y < 0 ? 16 : y);
      }
      arr.needsUpdate = true;
    }
    if (intro) {
      camera.position.set(1, 2.12, 0.52);
      camera.lookAt(0, 0.85, 3.42);
    } else if (work) {
      camera.position.set(-2.4, 2.11, 6.21);
      camera.lookAt(1.22, 1.1, 3.21);
    } else {
      let dist = g.drive ? 6 : ui.zoom;
      for (let i = 0.12; i < dist; i += 0.105)
        if (!free(g.x - sin * i, g.z + cos * i, 0.105, true)) {
          dist = i - 0.11;
          break;
        }
      camera.position.set(
        g.x - sin * dist,
        Math.min(
          street ? 10 : 3.18,
          1.55 + dist * ((street ? 0.19 : 0.27) + ui.look) + jump * 0.5,
        ),
        g.z + cos * dist,
      );
      camera.lookAt(g.x + sin * 0.6, 1.12 + jump * 0.5, g.z - cos * 0.6);
      hero.o.visible = !g.drive && dist > 0.49;
    }
    decorate(t, night, sunset, work);
    renderer.render(scene, camera);
  }
  frame = requestAnimationFrame(render);
  return () => {
    cancelAnimationFrame(frame);
    clean();
    renderer.dispose();
  };
}
