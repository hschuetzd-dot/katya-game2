import {
  upgrades,
  perc,
  jobs,
  items,
  need,
  pay,
  goods,
  special,
  orders,
} from "./catalog.js";
export const fresh = () => ({
  version: 1,
  day: 1,
  time: 420,
  weather: 0,
  place: 0,
  x: 0,
  z: 2,
  yaw: 0,
  money: 350,
  level: 1,
  xp: 0,
  energy: 100,
  mood: 70,
  food: 75,
  total: 0,
  auto: 0,
  clicks: 0,
  crit: 0,
  record: 0,
  shifts: 0,
  rep: 0,
  points: 0,
  skills: Array(6).fill(0),
  up: upgrades.map(() => 0),
  owned: [],
  stored: [],
  pets: [],
  bag: [0, 1, 2],
  big: [],
  quests: [],
  quest: -1,
  history: [],
  bank: 0,
  goal: 0,
  color: "#9fc5a4",
  car: "#253b5d",
  chapter: 0,
  tea: false,
  worked: false,
  walk: 0,
  cooked: 0,
  earned: [],
  s: null,
  stamp: Date.now(),
});
export let g = fresh(),
  blocked = false,
  has = false;
export const opt = {
  master: 65,
  music: 35,
  fx: 65,
  ambient: 50,
  voice: 65,
  quality: 1,
  sens: 50,
  fps: 60,
  effects: true,
  mute: false,
};
export function load() {
  try {
    Object.assign(opt, JSON.parse(localStorage.katOptions || "{}"));
    for (let key of ["katLife", "katBackup"])
      try {
        const o = JSON.parse(localStorage[key]);
        if (valid(o)) {
          g = o;
          has = true;
          break;
        }
      } catch {}
  } catch {
    blocked = true;
  }
}
export function valid(o) {
  return (
    o?.version === 1 &&
    Object.keys(fresh()).every(
      (k) =>
        k === "s" ||
        (typeof o[k] === typeof fresh()[k] &&
          Array.isArray(o[k]) === Array.isArray(fresh()[k])),
    ) &&
    o.place >= 0 &&
    o.place < 4 &&
    o.up.length === 17 &&
    o.skills.length === 6 &&
    o.pets.every((p) => p.id >= 0 && p.id <= 6 && typeof p.name === "string") &&
    (!o.s || (Array.isArray(o.s.list) && need[o.s.i]))
  );
}
export function replace(o = fresh()) {
  g = o;
  save();
}
export function save(settings = false) {
  try {
    localStorage.katOptions = JSON.stringify(opt);
    if (settings) return;
    g.stamp = Date.now();
    if (has) localStorage.katBackup = localStorage.katLife;
    localStorage.katLife = JSON.stringify(g);
    has = true;
  } catch {
    blocked = true;
    has = true;
  }
}
load();
export const cash = (n) => Math.floor(n).toLocaleString("ru-RU") + " ₽",
  pick = (a) => a[Math.floor(Math.random() * a.length)],
  own = (i) => g.owned.includes(i) && !g.stored.includes(i),
  pet = (i) => {
    let p = g.pets.find((p) => p.id === i);
    return p ? 1 + (p.friend - 1) * 0.05 : 0;
  },
  job = () => jobs.filter((j) => j[0] <= g.level).pop(),
  comfort = () =>
    10 +
    items.reduce(
      (v, a, i) => v + (own(i) && !(i === 2 && own(14)) ? a[3] : 0),
      0,
    ),
  max = () =>
    Math.round(
      100 +
        (own(14) ? 35 : own(2) ? 10 : 0) +
        10 * g.skills[1] +
        pet(4) * 15 +
        pet(6) * 10,
    ),
  limit = () => 100 + (g.level - 1) * 45;
export function boost(e, m = 0, f = 0) {
  g.energy = Math.min(max(), Math.max(0, g.energy + e));
  g.mood = Math.min(100, Math.max(0, g.mood + m));
  g.food = Math.min(100, Math.max(0, g.food + f));
}
export function money(n, text) {
  g.money += n;
  g.history.unshift([text, n, g.day]);
  g.history.length = Math.min(g.history.length, 35);
}
export const combo = () =>
  [1, 1.1, 1.25, 1.5, 2, 2.5, 3][
    [10, 30, 60, 100, 250, 500].filter((n) => g.s.chain >= n).length
  ];
export function power() {
  let a = 1,
    b = 1,
    c = 0;
  upgrades.forEach((u, i) => {
    let v = u[2] * g.up[i];
    if (i >= 8) c += v;
    else if (perc.includes(i)) b += v / 100;
    else a += v;
  });
  return [
    a *
      b *
      (1 + g.skills[0] * 0.1 + (own(9) ? 0.15 : 0)) *
      (g.energy < 15 || g.food < 15 ? 0.8 : 1) *
      (g.s?.event === 1 ? 3 : 1),
    c * (1 + 0.15 * g.skills[4]) * (g.s?.event === 4 ? 0.25 : 1),
  ];
}
export function cost(i, count) {
  let n = 0,
    p = 0;
  while (n < count && n < 500) {
    let v = Math.floor(upgrades[i][1] * 1.17 ** (g.up[i] + n));
    if (count === 999 && p + v > g.money && n) break;
    p += v;
    n++;
  }
  return [p, n];
}
export function start() {
  g.s = {
    left: 330,
    progress: 0,
    orders: 0,
    clicks: 0,
    critical: 0,
    chain: 0,
    peak: 0,
    idle: 0,
    base: 0,
    bonus: 0,
    tips: 0,
    xp: 0,
    spent: 0,
    event: -1,
    next: 18,
    duration: 0,
    urgent: 0,
    found: [],
    i: 0,
    title: orders[0],
    list: goods.slice(0, 3),
  };
  g.time = Math.max(540, g.time);
  save();
}
export const rate = () =>
  Math.round(
    pay[g.s.i] *
      (1 + job()[2] / 100) *
      (1 + g.chapter * 0.1) *
      (g.s.event === 0 ? 2 : 1) *
      (g.weather === 2 ||
      [5, 21].includes(g.day % 28) ||
      [5, 6].includes(g.day % 7)
        ? 1.2
        : 1) *
      (g.mood > 85 ? 1.05 : 1),
  );
export function xp(n) {
  n = Math.ceil(n * (1 + 0.05 * pet(0)));
  g.xp += n;
  if (g.s) g.s.xp += n;
  while (g.xp >= limit()) {
    g.xp -= limit();
    g.level++;
    g.points++;
  }
}
export const size = () => g.s.size || need[g.s.i];
export function collect(n, auto = false) {
  let s = g.s,
    win = 0;
  s.progress += n;
  while (s.progress >= size()) {
    s.progress -= size();
    let v = rate();
    win += v;
    s.base += v;
    xp(Math.ceil(need[s.i] / 2) * (s.event === 2 ? 2 : 1));
    g.total++;
    if (auto) g.auto++;
    s.orders++;
    if (s.event === 6 && s.orders >= s.target) {
      prize(300);
      s.event = -1;
    }
    let cap = Math.min(
      10,
      3 + Math.floor(g.level / 2) + (s.event === 0 ? 3 : 0),
    );
    s.i = Math.floor(Math.random() ** 1.6 * cap);
    s.size = Math.round(
      need[s.i] * (1 + (s.base / (1550 + g.shifts * 50)) ** 3),
    );
    s.title = Math.random() < 0.23 ? pick(special) : orders[s.i];
    s.list = [...goods]
      .sort(() => Math.random() - 0.5)
      .slice(0, 3 + Math.min(2, s.i));
  }
  if (win) money(win, "Заказы");
  return win;
}
export function prize(n) {
  n = Math.round(n * (1 + 0.1 * pet(5)));
  money(n, "Премия");
  g.s.bonus += n;
}
export function click() {
  let s = g.s;
  s.clicks++;
  g.clicks++;
  s.idle = 0;
  s.chain++;
  s.peak = Math.max(s.chain, s.peak);
  g.record = Math.max(g.record, s.peak);
  let crit =
    Math.random() < 0.05 + g.skills[2] * 0.02 + 0.05 * (pet(2) + pet(3));
  if (crit) {
    s.critical++;
    g.crit++;
  }
  let n = power()[0] * combo() * (crit ? 3 : 1);
  return [n, crit, collect(n)];
}
export function tick(dt) {
  let s = g.s;
  if (!s) {
    g.time = Math.min(1439, g.time + dt * 0.65);
    boost(0, 0, -dt * 0.014);
    return;
  }
  if (s.done) return;
  s.left -= dt;
  g.time = Math.min(1439, g.time + dt * 1.63);
  boost(-dt * 0.17, 0, -dt * 0.117);
  s.idle += dt;
  if (s.idle > 3) s.chain = Math.max(0, s.chain - dt * 12);
  if (s.urgent > 0) {
    s.urgent -= dt;
    if (s.urgent <= 0) s.urgent = 0;
  } else {
    collect(power()[1] * dt, true);
    if ((s.duration -= dt) <= 0) s.event = -1;
    if ((s.next -= dt) <= 0) {
      s.event = Math.floor(Math.random() * 9);
      s.duration = s.event === 0 || s.event === 6 ? 30 : 20;
      s.next = 35 + Math.random() * 15;
      s.target = s.orders + 5;
      s.fix = 5;
      if (s.event === 5) {
        s.tips += 100;
        money(100, "Чаевые");
      }
    }
  }
  if (s.left <= 0) finish();
}
export function finish() {
  let s = g.s;
  if (s.done) return;
  s.done = true;
  s.urgent = 0;
  s.extra = Math.round(
    s.base * (Math.min(100, g.rep) * 0.001 + g.skills[3] * 0.01),
  );
  g.shifts++;
  g.worked = true;
  g.time = Math.max(g.time, 1080);
  boost(0, 6);
  save();
}
export function sleep() {
  g.day++;
  g.time = 420;
  g.weather = g.day % 28 > 20 ? 4 : Math.floor(Math.random() * 4);
  if (g.day % 28 === 13) money(1500, "Мамин подарок");
  if (g.day % 28 === 21) g.bag.push(7);
  g.worked = false;
  g.tea = false;
  boost(85 + comfort(), comfort() / 3, -10);
  let interest = Math.floor(g.bank * 0.01);
  g.bank += interest;
  g.x = 0;
  g.z = 2;
  g.yaw = 0;
  save();
}
export function awards() {
  return [
    ["Первый рабочий день", g.shifts],
    ["Теперь не одна", g.pets.length],
    [
      "Кошачья мать",
      g.pets.filter((p) => [1, 2, 3].includes(p.id)).length >= 3,
    ],
    ["Мам, я директор", g.level >= 65],
    ["Евроремонт", g.owned.length >= 10],
    ["Богатая жизнь", g.money >= 1e6],
    ["Чёрная Приора", g.big.includes(6) && g.car === "#000000"],
    ["Район уважает", g.rep >= 100],
    ["Легенда района", g.big.length >= 6],
    ["Новоселье", g.big.includes(7)],
    ...[
      [g.total, "Заказы", [1, 10, 50, 100, 500, 1000]],
      [g.clicks, "Клики", [10, 100, 1000, 10000]],
      [g.record, "Серия", [10, 30, 60, 100, 250, 500]],
      [g.auto, "Автосборка", [1, 100, 1000]],
      [g.level, "Уровень", [2, 3, 5, 10, 20, 50, 100]],
      [g.day, "Дни", [2, 7, 30]],
      [g.cooked, "Блюда", [1, 10, 50]],
      [g.quests.length, "Добрые дела", [1, 3, 6]],
    ].flatMap(([v, t, a]) => a.map((n) => [t + " · " + n, v >= n])),
  ];
}
