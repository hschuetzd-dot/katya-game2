import * as T from "three";
import { box, group } from "./models";
import { g, own } from "./game";
const c = document.createElement("canvas");
c.width = c.height = 96;
const ctx = c.getContext("2d"),
  gradient = ctx.createRadialGradient(48, 48, 1, 48, 48, 48);
gradient.addColorStop(0, "white");
gradient.addColorStop(0.48, "#ffffff77");
gradient.addColorStop(1, "#ffffff00");
ctx.fillStyle = gradient;
ctx.fillRect(0, 0, 96, 96);
const fade = new T.CanvasTexture(c),
  plane = new T.PlaneGeometry(1, 1),
  shade = new T.MeshBasicMaterial({
    map: fade,
    color: 0x2c1927,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
  }),
  glow = new T.SpriteMaterial({
    map: fade,
    color: 0xffbd55,
    blending: T.AdditiveBlending,
    depthWrite: false,
    transparent: true,
  });
export function accents(scene, hero, world) {
  let street = g.place === 2,
    lights = [],
    shadows = [],
    sky,
    hand,
    badge;
  function shadow(object, r) {
    let a = new T.Mesh(plane, shade);
    a.rotation.x = -Math.PI / 2;
    a.scale.set(r, r * 0.78, 1);
    a.userData.shared = true;
    scene.add(a);
    shadows.push([a, object]);
  }
  shadow(hero.o, 1.21);
  world.npcs.forEach((n) => shadow(n.o, 1.04));
  world.animals.forEach((n) => shadow(n.o, 0.63));
  function halo(x, y, z, size) {
    let sp = new T.Sprite(glow);
    sp.scale.setScalar(size);
    sp.position.set(x, y, z);
    sp.userData.shared = true;
    scene.add(sp);
    lights.push(sp);
  }
  if (street) {
    let mat = new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        horizon: { value: new T.Color() },
        sky: { value: new T.Color() },
        light: { value: new T.Color() },
      },
      vertexShader:
        "varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
      fragmentShader: `varying vec3 v;uniform vec3 horizon,sky,light;void main(){vec3 dir=normalize(v);float z=smoothstep(-.05,.48,dir.y);float sun=max(dot(dir,normalize(vec3(.36,.25,-1.))),0.);gl_FragColor=vec4(mix(horizon,sky,z)+light*(pow(sun,23.)*.54+pow(sun,1350.)*2.),1.0);
#include <colorspace_fragment>
}`,
    });
    sky = new T.Mesh(new T.SphereGeometry(152, 24, 12), mat);
    sky.userData.sky = true;
    scene.add(sky);
    for (let i of [-1, 1])
      for (let z of [-9, 6]) {
        halo(i * 5.4, 3.79, z, 3.8);
        if (g.big.includes(1)) halo(i * 5.4, 3.79, z + 4, 3.8);
      }
  }
  if (!g.place && own(8))
    for (let i of [-1, 1])
      for (let x = -4; x <= 4; x++) halo(x, 3, i * 3.8, 2.2);
  if (g.s) {
    hand = group(hero.arms[1], 0, -0.67, 0.049);
    box(hand, "#fff1e6", 0, 0, 0, 0.132, 0.25, 0.13);
    box(hand, "#50a698", 0, 0, 0, 0.137, 0.13, 0.137);
    badge = box(
      hero.body,
      g.level >= 5 ? "#ffca56" : "#50bf7a",
      -0.097,
      0.36,
      0.144,
      0.122,
      0.081,
      0.02,
    );
  }
  return function (t, night, sunset, work) {
    shadows.forEach(([a, o]) => {
      a.visible = o.visible;
      a.position.set(o.position.x, 0.034, o.position.z);
    });
    for (let l of lights) l.visible = !street || night || sunset;
    if (hand) {
      hand.visible = !!work && Math.sin(t * 15) > 0.01;
      badge.visible = !!work;
    }
    if (sky) {
      sky.position.set(g.x, 0, g.z);
      let u = sky.material.uniforms;
      u.horizon.value.set(
        night ? 0x79587a : sunset ? 0xffb472 : g.weather ? 0xe4d9d4 : 0xffdea6,
      );
      u.sky.value.set(
        night ? 0x191e44 : sunset ? 0x9c6597 : g.weather ? 0x687886 : 0x64a5e8,
      );
      u.light.value.set(night ? 0x60708e : 0xffe6a5);
    }
  };
}
