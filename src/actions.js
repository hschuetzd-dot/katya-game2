import {
  g,
  max,
  boost,
  money,
  own,
  power,
  limit,
  save,
  replace,
  start,
  tick,
  xp,
  prize,
  sleep,
  has,
  click,
  finish,
  opt,
  cash,
  pick,
} from "./game";
import { ui, near, walk, say, tone, enable } from "./world";
import { quests, questFood, timed } from "./catalog";
export const update = () => ui.refresh?.(),
  busy = () => g.s && !g.s.urgent,
  clock = (n) =>
    [Math.floor(n / 60), Math.floor(n % 60)]
      .map((x) => String(x).padStart(2, "0"))
      .join(":"),
  stack = [];
export function open(page = "", back = true) {
  if (page && back && ui.page) stack.push(ui.page);
  if (!page || !back) stack.length = 0;
  ui.page = page;
  ui.keys = {};
  ui.moveX = ui.moveZ = 0;
  update();
}
export function back() {
  if (["Утро", "Зарплата", "С возвращением!"].includes(ui.page)) return;
  if (!ui.page && !ui.menu) return open("Пауза");
  ui.page = stack.pop() || "";
  update();
}
export function launch(fresh = false) {
  if (fresh) replace();
  ui.menu = false;
  ui.loading = true;
  ui.sit = false;
  ui.revision++;
  let away = Math.min(28800, (Date.now() - g.stamp) / 1000);
  ui.offline = Math.floor(away * power()[1] * 0.12);
  ui.hours = Math.floor(away / 60);
  open(
    fresh
      ? "Утро"
      : g.s?.done
        ? "Зарплата"
        : ui.offline > 0
          ? "С возвращением!"
          : "",
    false,
  );
  if (fresh) {
    tone(790, 0.47);
    setTimeout(() => tone(987, 0.45), 380);
  }
  save();
}
export function main() {
  if (!ui.menu) save();
  ui.menu = true;
  ui.notice = "";
  open();
}
export function rebuild() {
  ui.revision++;
  save();
  update();
}
export function travel(place, z, yaw = 0) {
  g.place = place;
  g.x = 0;
  g.z = z;
  g.yaw = yaw;
  ui.sit = false;
  ui.look = 0;
  ui.notice = "";
  ui.fade = performance.now();
  g.drive = false;
  tone(136, 0.46, "ambient");
  if (!place && g.pets.length) {
    say(g.pets[0].name + " у двери! Как же дома хорошо. +15 настроения");
    boost(0, 15);
    tone(540, 0.52, "voice");
  }
  open();
  rebuild();
}
export function end() {
  finish();
  open("Зарплата", false);
}
export function payday() {
  let s = g.s;
  money(s.extra, "За репутацию");
  g.s = null;
  open();
  save();
  tone(1030, 0.32);
  say(
    "Банк района · доход за смену: +" +
      cash(s.base + s.extra + s.bonus + s.tips) +
      " · Баланс " +
      cash(g.money),
    5000,
  );
}
export function petAction(p, i) {
  if (i === 1 && !g.bag.length) return say("Купи продукты для кормления");
  if (i === 1) g.bag.pop();
  p.friend = Math.min(10, p.friend + (own(12) ? 1 : 0.5));
  boost(0, 5);
  ui.use = performance.now() / 1000 + 1.5;
  tone(i ? 640 : 154, 0.54, "voice");
  say(p.name + " радуется! +5 настроения");
  save();
  open();
}
export function interact(id = near()?.id) {
  if (!id || ui.menu || ui.page || busy()) return;
  ui.path = [];
  ui.target = null;
  ui.use = performance.now() / 1000 + 0.85;
  tone(485);
  if (g.s?.urgent) {
    if (id.startsWith("shelf")) {
      let i = +id.slice(5);
      if (i > 2 || g.s.found.includes(i))
        return say("Этого товара нет в списке");
      g.s.found.push(i);
      tone(1260);
      if (g.s.found.length === 3) {
        let n = 200 + Math.floor(g.s.urgent * 6);
        prize(n);
        xp(60);
        g.rep += 2;
        say("Срочная доставка · +" + cash(n));
        terminal();
        g.s.urgent = 0;
        save();
      }
    }
    return;
  }
  if (id === "hall") travel(1, 3.25);
  if (id === "out") travel(2, 10);
  if (id === "home") travel(0, -2.35, Math.PI);
  if (id === "in") travel(1, -3.22, Math.PI);
  if (id === "shop") travel(3, 8.14);
  if (id === "street") travel(2, -10.55, Math.PI);
  if (id === "work") {
    if (g.worked) return say("Смена уже закончена. Выспись перед следующей!");
    terminal();
    start();
    open();
  }
  if (id === "tea") {
    if (!g.tea) {
      boost(own(3) ? 20 : 5, 6, 5);
      g.tea = true;
      g.time += 15;
      save();
      say("Чай готов. Пора покорять район!");
    } else say("Чай уже был. Завтра заварим ещё!");
  }
  if (id === "rest") open("Отдых");
  if (id === "food") open("Холодильник");
  if (id === "buy" || id.startsWith("shelf")) open("Продукты");
  if (id === "tv") {
    g.tv = !g.tv;
    rebuild();
    say(g.tv ? "Сериал включён · настроение растёт" : "Телевизор выключен");
  }
  if (id === "train") {
    if (g.energy >= 15 && g.skills[1] < 10) {
      g.skills[1]++;
      boost(-15, 6);
      save();
      say("Выносливость +1");
    } else say("Нужно 15 энергии · максимум 10 уровней");
  }
  if (id === "car") {
    g.drive = !g.drive;
    g.x = 1;
    rebuild();
  }
  if (id === "quest" && g.quest >= 0) {
    let food = questFood[g.quest] || [];
    if (food.some((i) => !g.bag.includes(i)))
      return say("Не хватает продуктов. Загляни на кассу!");
    if (g.quest === 6) {
      if (g.money < 500) return say("На букет нужно 500 ₽");
      money(-500, "Букет");
    }
    for (let i of food) g.bag.splice(g.bag.indexOf(i), 1);
    let q = quests[g.quest];
    money(q[4], q[0]);
    xp(55);
    g.rep += 5;
    g.quests.push(g.quest);
    g.quest = -1;
    rebuild();
    say((q[5] || "Спасибо, Катюша!") + " +" + cash(q[4]));
  }
  update();
}
export function terminal() {
  g.x = 0;
  g.z = 3.69;
  g.yaw = 0;
  ui.sit = false;
  ui.path = [];
  ui.target = null;
  ui.revision++;
}
export function morning() {
  sleep();
  travel(0, 2);
  say("Доброе утро! Впереди новый день.");
}
export function hit(e) {
  if (!g.s || g.s.done || ui.page) return;
  let [n, c, w] = click();
  tone(w ? 1160 : 825, 0.11);
  ui.use = performance.now() / 1000 + 0.28;
  if (opt.effects && document.getElementsByClassName("pop").length < 9) {
    let el = document.createElement("strong"),
      r = e.currentTarget.getBoundingClientRect();
    el.className = "pop" + (c ? " crit" : "");
    el.style.left = r.left + r.width * (0.27 + Math.random() * 0.45) + "px";
    el.style.top = r.top + "px";
    el.textContent = c
      ? pick(["ИДЕАЛЬНО!", "КАТЯ В УДАРЕ!", "МАСТЕР СБОРКИ!"])
      : w
        ? "+" + cash(w)
        : "+" + Number(n.toFixed(1));
    document.body.append(el);
    setTimeout(() => el.remove(), 785);
  }
  if (w > 100) save();
  update();
}
export function controls() {
  let last = performance.now(),
    next = last + 15000;
  let timer = setInterval(() => {
    let t = performance.now(),
      dt = Math.min(1, (t - last) / 1000);
    last = t;
    if (!ui.menu) {
      if (!document.hidden && !ui.page) {
        let level = g.level,
          urgent = g.s?.urgent;
        tick(dt);
        if (timed.includes(g.quest) && !g.s && (g.delivery -= dt) <= 0) {
          g.quest = -1;
          say("Время вышло! Можно принять заказ заново.");
          rebuild();
        }
        if (urgent && !g.s.urgent) terminal();
        if (g.s?.done) open("Зарплата", false);
        if (level !== g.level) {
          tone(1040, 0.49);
          say(
            "Людмила Петровна: Так держать! Уровень " +
              g.level +
              " · +1 очко навыка",
          );
        }
      }
      if (t > next) {
        save();
        next = t + 15000;
      }
      update();
    } else if (ui.notice) update();
  }, 100);
  function down(e) {
    enable();
    if (e.target.tagName === "INPUT" && e.code !== "Escape") return;
    if (ui.menu) {
      if (e.code === "Escape") back();
      return;
    }
    if (["Tab", "Space", "ControlLeft", "KeyE"].includes(e.code))
      e.preventDefault();
    if (e.repeat) return;
    if (e.code === "Escape") return back();
    if (
      e.code === "Tab" &&
      !["Утро", "Зарплата", "С возвращением!"].includes(ui.page)
    )
      return open(ui.page ? "" : "Телефон");
    if (ui.page || busy()) return;
    ui.keys[e.code] = true;
    let page = { KeyI: "Инвентарь", KeyM: "Карта", KeyH: "Моя квартира" }[
      e.code
    ];
    if (page) open(page);
    if (e.code === "KeyC") {
      g.yaw += Math.PI;
      ui.look = 0;
    }
    if (e.code === "KeyE") interact();
    if (e.code === "KeyF") {
      if (ui.sit) ui.sit = false;
      else if (near()?.id === "rest") {
        ui.sit = true;
        g.z = 2.78;
        g.yaw = 0;
      } else say("Сначала подойди к дивану");
    }
  }
  function up(e) {
    delete ui.keys[e.code];
  }
  function hide() {
    ui.keys = {};
    if (!ui.menu) save();
  }
  function pointer(e) {
    enable();
    if (e.target.closest("button")) tone(490, 0.07);
  }
  window.addEventListener("keydown", down);
  window.addEventListener("keyup", up);
  window.addEventListener("pagehide", hide);
  window.addEventListener("blur", hide);
  document.addEventListener("visibilitychange", hide);
  window.addEventListener("pointerdown", pointer);
  return () => {
    clearInterval(timer);
    window.removeEventListener("keydown", down);
    window.removeEventListener("keyup", up);
    window.removeEventListener("pagehide", hide);
    window.removeEventListener("blur", hide);
    document.removeEventListener("visibilitychange", hide);
    window.removeEventListener("pointerdown", pointer);
  };
}
export function next() {
  if (g.s?.urgent) {
    let i = [0, 1, 2].find((i) => !g.s.found.includes(i));
    return ["shelf" + i, ["Молоко", "Батон", "Шоколад"][i]];
  }
  return (
    !g.worked
      ? [
          [g.tea ? "hall" : "tea", g.tea ? "Выйти из квартиры" : "Выпить чай"],
          ["out", "Пройти через подъезд"],
          ["shop", "Дойти до «Пятёрочки»"],
          ["work", "Начать смену"],
        ]
      : [
          ["rest", "Лечь спать"],
          ["home", "Вернуться в квартиру"],
          ["in", "Вернуться домой"],
          ["street", "Выйти из магазина"],
        ]
  )[g.place];
}
export function go(id) {
  open();
  walk(id);
}
