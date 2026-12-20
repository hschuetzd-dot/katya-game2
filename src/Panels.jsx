import { Layout } from "./Layout";
import { useState } from "react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  BriefcaseBusiness,
  Landmark,
  Map,
  Home,
  PawPrint,
  MessageCircle,
  Star,
  Target,
  ShoppingBasket,
  Smartphone,
  Medal,
  Sun,
  Check,
  Package,
  Save,
  Settings,
  Heart,
  ArrowUpCircle,
  Trophy,
  Gift,
  Car,
} from "lucide-react";
import {
  g,
  has,
  save,
  opt,
  valid,
  replace,
  cash,
  power,
  pet,
  own,
  awards,
  boost,
  money,
  comfort,
  max,
  cost,
  job,
  limit,
  xp,
  prize,
} from "./game";
import {
  timed,
  foods,
  items,
  big,
  pets,
  recipes,
  skills,
  upgrades,
  perc,
  jobs,
  quests,
  places,
} from "./catalog";
import { ui, points, say, tone } from "./world";
import {
  back,
  launch,
  main,
  go,
  open,
  update,
  rebuild,
  morning,
  payday,
  petAction,
  clock,
} from "./actions";
export function Btn({
  children,
  onClick,
  disabled = false,
  primary = false,
  icon: Icon,
  sub,
}) {
  return (
    <button
      disabled={disabled}
      className={"row " + (primary ? "primary" : "")}
      onClick={onClick}
    >
      {Icon && <Icon />}
      <span>
        {children}
        {sub && <small>{sub}</small>}
      </span>
      {!disabled && <ChevronRight size={17} />}
    </button>
  );
}
const apps = [
  ["Банк", Landmark],
  ["Работа", BriefcaseBusiness],
  ["Ягодки", ShoppingBag],
  ["Лапки", PawPrint],
  ["Сообщения", MessageCircle],
  ["Карта", Map],
  ["Цели", Target],
  ["Навыки", Star],
  ["Моя квартира", Home],
  ["Задания", Gift],
  ["Район", Car],
  ["Достижения", Trophy],
];
function trade(n, t, cb) {
  if (n > g.money) return say("Не хватает " + cash(n - g.money));
  money(-n, t);
  cb();
  tone(1040, 0.24);
  rebuild();
}
export function bar(v, m) {
  return (
    <div className="bar">
      <div style={{ width: Math.min(100, (v / m) * 100) + "%" }} />
    </div>
  );
}
export function stat(obj) {
  return Object.entries(obj).map(([k, v]) => (
    <div className="stat" key={k}>
      {k}
      <b>{v}</b>
    </div>
  ));
}
export function SettingsPanel() {
  return (
    <>
      <div className="tabs">
        {["Низкие", "Средние", "Высокие", "Макс."].map((t, i) => (
          <button
            key={t}
            className={opt.quality === i ? "on" : ""}
            onClick={() => {
              opt.quality = i;
              save(true);
              update();
            }}
          >
            {t}
          </button>
        ))}
      </div>
      {Object.entries({
        master: "Общая громкость",
        music: "Музыка",
        ambient: "Окружение",
        fx: "Эффекты",
        voice: "Реплики",
        sens: "Чувствительность",
        fps: "Лимит кадров",
      }).map(([k, t]) => (
        <label key={k}>
          {t}
          <input
            type="range"
            min={k === "fps" ? 20 : 0}
            max={k === "fps" ? 120 : 100}
            value={opt[k]}
            onChange={(e) => {
              opt[k] = +e.target.value;
              save(true);
              update();
            }}
          />
          {opt[k]}
        </label>
      ))}
      {[
        ["effects", "Анимации кликов"],
        ["mute", "Без звука"],
      ].map(([k, t]) => (
        <label key={k}>
          {t}
          <input
            type="checkbox"
            checked={opt[k]}
            onChange={() => {
              opt[k] = !opt[k];
              save(true);
              update();
            }}
          />
        </label>
      ))}
      <Btn onClick={() => open("Управление")}>Управление</Btn>
    </>
  );
}
function Inventory({ shop = false }) {
  return (
    <>
      {shop ? (
        <p>Скидка сотрудника 10% уже учтена</p>
      ) : (
        <p>
          Еда · {g.bag.length} / {own(6) ? 25 : 15}{" "}
          {own(4) && " · Микроволновка +25%"}
        </p>
      )}
      {foods.map(([t, c, v], i) => {
        let amount = g.bag.filter((a) => a === i).length,
          n = Math.floor(c * 0.9);
        if (!shop && !amount) return null;
        return (
          <Btn
            key={t}
            disabled={shop && g.bag.length >= (own(6) ? 25 : 15)}
            sub={
              "+" + Math.round(v * (!shop && own(4) ? 1.25 : 1)) + " сытости"
            }
            onClick={() =>
              shop
                ? trade(n, t, () => {
                    g.bag.push(i);
                    say("В холодильнике: " + t);
                  })
                : (() => {
                    g.bag.splice(g.bag.indexOf(i), 1);
                    boost(
                      4,
                      [4, 7].includes(i) ? 10 : 2,
                      v * (own(4) ? 1.25 : 1),
                    );
                    say("Приятного аппетита!");
                    save();
                    update();
                  })()
            }
          >
            {t} · {shop ? cash(n) : "×" + amount + " · Съесть"}
          </Btn>
        );
      })}
      {!shop && !g.place && (
        <>
          <h3>Приготовить дома</h3>
          {recipes.map(([t, a, b, v]) => (
            <Btn
              key={t}
              disabled={!g.bag.includes(a) || !g.bag.includes(b)}
              sub={foods[a][0] + " + " + foods[b][0] + " · +" + v + " сытости"}
              onClick={() => {
                for (let i of [a, b]) g.bag.splice(g.bag.indexOf(i), 1);
                g.cooked++;
                boost(15, 10, v);
                save();
                say("Ужин удался!");
              }}
            >
              {t}
            </Btn>
          ))}
        </>
      )}
    </>
  );
}
export default function Panels() {
  let page = ui.page,
    s = g.s,
    [qty, Q] = useState(1),
    [section, S] = useState(0),
    [name, N] = useState("Барсик"),
    [pid, P] = useState(1),
    [error, Err] = useState("");
  if (!page) return null;
  let goto = (t, i, icon) => (
      <Btn
        key={t}
        icon={icon}
        onClick={() => {
          S(i || 0);
          open(t);
        }}
      >
        {t}
      </Btn>
    ),
    tabs = (a) => (
      <div className="tabs">
        {a.map((v, i) => (
          <button
            key={v}
            className={section === i ? "on" : ""}
            onClick={() => S(i)}
          >
            {v}
          </button>
        ))}
      </div>
    ),
    frozen = ["Утро", "Зарплата", "С возвращением!"].includes(page),
    rows = () => {
      switch (page) {
        case "Утро":
          return (
            <>
              <small>Где-то в спальном районе России…</small>
              <h2>Понедельник, 07:00</h2>
              <div className="message">
                <b>Людмила Петровна</b>
                <p>
                  Катя, доброе утро! Сегодня много заказов. Надеюсь, ты не
                  опоздаешь 🙂
                </p>
              </div>
              <p>Новая жизнь начинается с понедельника</p>
              <Btn
                primary
                onClick={() => {
                  open();
                  say(
                    "WASD · идти   /   мышь · тянуть для обзора   /   E · действие",
                    5500,
                  );
                }}
              >
                Встать с кровати
              </Btn>
            </>
          );
        case "С возвращением!":
          return (
            <>
              <p>
                Прошло {ui.hours} мин. Помощники собрали заказов:{" "}
                {Math.floor(ui.offline / 20)}
              </p>
              <Btn
                primary
                onClick={() => {
                  money(ui.offline, "Помощники");
                  g.auto += Math.floor(ui.offline / 20);
                  save();
                  open();
                }}
              >
                Получить {cash(ui.offline)}
              </Btn>
            </>
          );
        case "Новая игра":
          return (
            <>
              <p>Текущее сохранение будет заменено. Начать заново?</p>
              <Btn primary onClick={() => launch(true)}>
                Да, начать заново
              </Btn>
              <Btn onClick={back}>Отмена</Btn>
            </>
          );
        case "Об игре":
          return (
            <>
              <p>
                Кате 23. У неё есть квартира в старой пятиэтажке, 350 рублей и
                первая смена в «Пятёрочке».
              </p>
              <p>
                Собирай заказы, развивай навыки, обустраивай дом и заведи того,
                кто будет ждать тебя после работы.
              </p>
              <p>«Счастье не в деньгах. Но новый диван сам себя не купит».</p>
              {goto("Управление")}
              {goto("Сохранения")}
            </>
          );
        case "Управление":
          return stat({
            "W A S D": "Ходьба",
            "Shift / Ctrl": "Бег / присесть",
            Пробел: "Прыжок",
            E: "Действие",
            F: "Сесть или встать",
            "Tab / I": "Телефон / вещи",
            "H / M": "Квартира / карта",
            Esc: "Пауза / назад",
            "Тянуть мышью": "Осмотреться",
            "Колесо / C": "Зум / разворот",
            "Нажать на цель": "Идти автоматически",
          });
        case "Настройки":
          return <SettingsPanel />;
        case "Пауза":
          return (
            <>
              <Btn primary onClick={() => open()}>
                Продолжить
              </Btn>
              {goto("Телефон", 0, Smartphone)}
              {goto("Настройки", 0, Settings)}
              {goto("Управление")}
              {goto("Сохранения", 0, Save)}
              <Btn onClick={main}>В главное меню</Btn>
            </>
          );
        case "Сохранения":
          return (
            <>
              {!ui.menu && (
                <Btn
                  onClick={() => {
                    save();
                    say("Прогресс сохранён");
                  }}
                >
                  Сохранить сейчас
                </Btn>
              )}
              {has && (
                <Btn
                  onClick={() => {
                    let a = document.createElement("a");
                    a.href = URL.createObjectURL(
                      new Blob([JSON.stringify(g)], {
                        type: "application/json",
                      }),
                    );
                    a.download = "Katya.json";
                    a.click();
                    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
                  }}
                >
                  Экспорт в JSON
                </Btn>
              )}
              <label>
                Импорт JSON
                <input
                  type="file"
                  accept=".json"
                  onChange={async (e) => {
                    try {
                      let v = JSON.parse(await e.target.files[0].text());
                      if (!valid(v)) throw Error();
                      ui.import = v;
                      open("Загрузить прогресс?");
                    } catch {
                      Err("Не удалось прочитать сохранение");
                    }
                  }}
                />
              </label>
              {error}
              {goto("Новая игра")}
            </>
          );
        case "Загрузить прогресс?":
          return (
            <Btn
              primary
              onClick={() => {
                replace(ui.import);
                launch();
              }}
            >
              Заменить сохранение
            </Btn>
          );
        case "Телефон":
          return (
            <>
              <h2>
                {clock(g.time)} <small>День {g.day}</small>
              </h2>
              <div className="apps">
                {apps.map(([t, I]) => (
                  <button
                    key={t}
                    onClick={() => {
                      S(0);
                      open(t);
                    }}
                  >
                    <I />
                    {t}
                  </button>
                ))}
              </div>
            </>
          );
        case "Сообщения":
          return [
            ["Мама", "Кать, ты хоть поела? Не одним же чаем жить!"],
            [
              "Людмила Петровна",
              g.worked
                ? "Спасибо за смену! Отдыхай."
                : "Ждём у рабочего терминала.",
            ],
            ["Оля", "Заведи кота. Будет кому скидывать фотки котов!"],
            ["Чат подъезда", "Чей перфоратор? Уже семь утра, пора спать."],
          ].map(([n, m]) => (
            <div className="message" key={n}>
              <b>{n}</b>
              <p>{m}</p>
            </div>
          ));
        case "Банк":
          return (
            <>
              {stat({
                "Накопительный счёт": cash(g.bank),
                "Начисление за ночь": "1%",
              })}
              <Btn onClick={() => trade(1000, "Вклад", () => (g.bank += 1000))}>
                Внести 1 000 ₽
              </Btn>
              <Btn
                disabled={!g.bank}
                onClick={() => {
                  money(g.bank, "Снятие");
                  g.bank = 0;
                  save();
                }}
              >
                Снять всё
              </Btn>
              <h3>История</h3>
              {g.history.map(([t, v, d], i) => (
                <div className="stat" key={i}>
                  День {d} · {t}
                  <b>{cash(v)}</b>
                </div>
              ))}
            </>
          );
        case "Цели":
          return [...items, ...big].map(
            ([t, n], i) =>
              n > 0 && (
                <Btn
                  key={t}
                  primary={g.goal === i}
                  onClick={() => {
                    g.goal = i;
                    save();
                  }}
                  sub={
                    Math.min(100, Math.floor((100 * (g.money + g.bank)) / n)) +
                    "% накоплено"
                  }
                >
                  {t} · {cash(n)}
                </Btn>
              ),
          );
        case "Карта":
          return (
            <>
              <p>
                {places[g.place]} · {Math.round(g.x)} : {Math.round(g.z)}
              </p>
              <div className="map">
                <b>Пятёрочка</b>
                <i
                  style={{
                    left: Math.min(97, Math.max(2, 50 + g.x * 2.25)) + "%",
                    top: Math.min(97, Math.max(2, 50 + g.z * 3)) + "%",
                  }}
                />{" "}
                <span>Гаражи　　　 Двор　　　 Качели</span>
                <b>Лесная, 12</b>
              </div>
              {!s &&
                points()
                  .filter((a) => !a.id.startsWith("shelf"))
                  .map((p) => (
                    <Btn
                      key={p.id}
                      sub={
                        "Идти · " +
                        Math.ceil(Math.hypot(p.x - g.x, p.z - g.z)) +
                        " м"
                      }
                      onClick={() => go(p.id)}
                    >
                      {p.name}
                    </Btn>
                  ))}
            </>
          );
        case "Работа":
          return (
            <>
              {stat({
                Должность: job()[1],
                Доход: "+" + job()[2] + "%",
                Повышение:
                  (jobs.find((a) => a[0] > g.level)?.[0] || "Макс.") + " ур.",
                Смены: g.shifts,
                Заказы: g.total,
                Клики: g.clicks,
                Рекорд: g.record,
                Репутация: g.rep,
              })}
              {goto("Улучшения")}
              {goto("Навыки")}
              {goto("Новая глава")}
            </>
          );
        case "Новая глава":
          return (
            <>
              <p>
                Достигни уровня 30 и накопи 100 000 ₽. Новая глава сбросит
                карьеру и рабочее оборудование, но оставит имущество, деньги и
                навыки. Постоянная прибавка к заработку +10% за главу.
              </p>
              <Btn
                primary
                disabled={!!s || g.level < 30 || g.money < 100000}
                onClick={() => {
                  g.up.fill(0);
                  g.level = 1;
                  g.xp = 0;
                  g.chapter++;
                  save();
                  open();
                }}
              >
                Начать новую главу · {g.chapter + 2}
              </Btn>
            </>
          );
        case "Навыки":
          return (
            <>
              <p>
                Очки: {g.points} · Уровень {g.level} · {g.xp} / {limit()}
              </p>
              {skills.map(([t, b], i) => (
                <Btn
                  key={t}
                  sub={b}
                  disabled={!g.points || g.skills[i] >= 10}
                  onClick={() => {
                    g.points--;
                    g.skills[i]++;
                    save();
                  }}
                >
                  {t} · {g.skills[i]} / 10
                </Btn>
              ))}
            </>
          );
        case "Улучшения":
          return (
            <>
              <p>
                За клик: {+power()[0].toFixed(2)} · Авто:{" "}
                {+power()[1].toFixed(2)}/с
              </p>
              {tabs(["Ручная", "Автосборка"])}
              <div className="tabs">
                {[1, 10, 999].map((n) => (
                  <button
                    className={qty === n ? "on" : ""}
                    key={n}
                    onClick={() => Q(n)}
                  >
                    {n === 999 ? "Максимум" : "×" + n}
                  </button>
                ))}
              </div>
              {upgrades.map(([t, , v], i) => {
                if (i < 8 !== !section) return null;
                let [price, count] = cost(i, qty);
                return (
                  <Btn
                    key={t}
                    disabled={price > g.money}
                    onClick={() =>
                      trade(price, t, () => {
                        g.up[i] += count;
                        if (s) s.spent += price;
                      })
                    }
                    sub={
                      "+" +
                      v * count +
                      (i >= 8
                        ? "/с"
                        : perc.includes(i)
                          ? "% к сборке"
                          : " к клику") +
                      " · " +
                      cash(price)
                    }
                  >
                    {t} · ур. {g.up[i]}
                  </Btn>
                );
              })}
            </>
          );
        case "Зарплата":
          return (
            <>
              {stat({
                Заказы: s.orders,
                Клики: s.clicks,
                Критические: s.critical,
                Серия: s.peak,
                Опыт: "+" + s.xp,
                Заработок: cash(s.base),
                Премии: cash(s.bonus),
                Чаевые: cash(s.tips),
                Репутация: cash(s.extra),
                Итого: cash(s.base + s.extra + s.bonus + s.tips),
                "Куплено улучшений": cash(s.spent),
              })}
              <small>
                Оплата заказов уже в балансе. Сейчас зачислим остаток за
                репутацию.
              </small>
              <Btn primary onClick={payday}>
                Получить зарплату
              </Btn>
            </>
          );
        case "Отдых":
          return (
            <>
              <p>
                Комфорт: {comfort()} · Энергия: {Math.floor(g.energy)} / {max()}
              </p>
              <Btn
                onClick={() => {
                  ui.sit = true;
                  g.z = 2.78;
                  g.yaw = 0;
                  open();
                  say("Отдых · F, чтобы встать");
                }}
              >
                Посидеть на диване
              </Btn>
              <Btn primary onClick={morning}>
                Спать до 07:00
              </Btn>
            </>
          );
        case "Инвентарь":
        case "Холодильник":
          return <Inventory />;
        case "Продукты":
          return <Inventory shop />;
        case "Расстановка":
          return <Layout />;
        case "Моя квартира":
        case "Ягодки":
          return (
            <>
              <p>Комфорт · {comfort()} · Заказы доставляются домой</p>
              {!g.place && goto("Расстановка")}
              {tabs(["Каталог", "Дома", "Склад"])}
              {own(0) && (
                <label>
                  Цвет обоев
                  <input
                    type="color"
                    value={g.color}
                    onChange={(e) => {
                      g.color = e.target.value;
                      rebuild();
                    }}
                  />
                </label>
              )}
              {items.map(([t, c, b], i) => {
                let n = Math.round(c * (1 - g.skills[5] * 0.03)),
                  bought = g.owned.includes(i);
                if ((!bought ? 0 : own(i) ? 1 : 2) !== section) return null;
                return (
                  <Btn
                    key={i}
                    sub={b}
                    onClick={() => {
                      if (!bought)
                        trade(n, t, () => {
                          g.owned.push(i);
                          say(t + " · доставлено домой");
                        });
                      else {
                        if (own(i)) g.stored.push(i);
                        else g.stored = g.stored.filter((x) => x !== i);
                        if (i === 5) g.tv = false;
                        rebuild();
                      }
                    }}
                  >
                    {t} ·{" "}
                    {bought ? (own(i) ? "На склад" : "Установить") : cash(n)}
                  </Btn>
                );
              })}
              {goto("Лапки", 0, PawPrint)}
            </>
          );
        case "Лапки":
          return (
            <>
              {g.pets.map((p) => (
                <div className="message" key={p.id}>
                  <b>
                    {p.name} · ♥ {p.friend.toFixed(1)} / 10
                  </b>
                  <p>
                    {pets[p.id][0]} · {pets[p.id][2]}
                  </p>
                  {!g.place && (
                    <>
                      <div className="tabs">
                        {["Гладить", "Кормить", "Играть"].map((t, i) => (
                          <button key={t} onClick={() => petAction(p, i)}>
                            {t}
                          </button>
                        ))}
                      </div>
                      {p.id >= 4 && (
                        <Btn
                          onClick={() => {
                            g.walk = +!g.walk;
                            rebuild();
                          }}
                        >
                          {g.walk ? "Оставить дома" : "Взять на прогулку"}
                        </Btn>
                      )}
                    </>
                  )}
                </div>
              ))}
              <h3>Приют · оплата обустройства</h3>
              {pets.map(
                ([t, n, b], i) =>
                  !pet(i) && (
                    <Btn
                      key={t}
                      sub={b}
                      onClick={() => {
                        P(i);
                        N(i === 0 ? "Пельмень" : i > 3 ? "Бублик" : "Барсик");
                        open("Имя питомца");
                      }}
                    >
                      {t} · {cash(n)}
                    </Btn>
                  ),
              )}
            </>
          );
        case "Имя питомца":
          return (
            <>
              <label>
                Кличка
                <input
                  maxLength={16}
                  value={name}
                  onChange={(e) => N(e.target.value)}
                />
              </label>
              <Btn
                primary
                disabled={!name.trim()}
                onClick={() =>
                  trade(pets[pid][1], pets[pid][0], () => {
                    g.pets.push({ id: pid, name: name.trim(), friend: 1 });
                    boost(0, 15);
                    say(name + " ждёт тебя дома!");
                    open();
                  })
                }
              >
                Забрать домой · {cash(pets[pid][1])}
              </Btn>
            </>
          );
        case "Район":
          return (
            <>
              {g.big.includes(6) && (
                <label>
                  Цвет машины
                  <input
                    type="color"
                    value={g.car}
                    onChange={(e) => {
                      g.car = e.target.value;
                      rebuild();
                    }}
                  />
                </label>
              )}
              {big.map(([t, n], i) => (
                <Btn
                  key={t}
                  disabled={g.big.includes(i)}
                  onClick={() =>
                    trade(n, t, () => {
                      g.big.push(i);
                      g.rep += 10;
                    })
                  }
                >
                  {t} · {g.big.includes(i) ? "Куплено" : cash(n)}
                </Btn>
              ))}
            </>
          );
        case "Задания":
          return quests.map(([t, m, , , n], i) => (
            <Btn
              key={t}
              disabled={g.quests.includes(i) || !!s}
              primary={g.quest === i}
              sub={m + " · " + cash(n) + (timed.includes(i) ? " · 90 с" : "")}
              onClick={() => {
                g.quest = i;
                g.delivery = 90;
                rebuild();
                open();
                say("Во дворе нажми на название задания");
              }}
            >
              {t} {g.quests.includes(i) ? "✓" : ""}
            </Btn>
          ));
        case "Достижения":
          return (
            <>
              <p>
                Открыто {awards().filter((a) => a[1]).length} из{" "}
                {awards().length} · за каждое +50 ₽
              </p>
              {awards().map(([t, v], i) => (
                <Btn
                  key={t}
                  icon={v ? Trophy : Medal}
                  disabled={!v || g.earned.includes(i) || ui.menu}
                  onClick={() => {
                    g.earned.push(i);
                    money(50, t);
                    save();
                  }}
                >
                  {t}
                  {g.earned.includes(i) ? " ✓" : v ? " · Забрать" : ""}
                </Btn>
              ))}
            </>
          );
      }
    };
  return (
    <div
      className={"overlay " + (frozen ? "soft" : "")}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !frozen) back();
      }}
    >
      <section className={page === "Телефон" ? "phone" : ""} key={page}>
        <header>
          {!!ui.page && <h2>{page}</h2>}
          {!frozen && (
            <button onClick={back} aria-label="Назад">
              <X />
            </button>
          )}
        </header>
        {!ui.menu && !frozen && <div className="balance">{cash(g.money)}</div>}
        <div className="body">{rows()}</div>
      </section>
    </div>
  );
}
