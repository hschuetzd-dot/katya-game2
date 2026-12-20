// @ts-nocheck
import { useEffect, useRef, useReducer } from "react";
import {
  Play,
  Plus,
  RotateCcw,
  Trophy,
  Settings,
  Info,
  Maximize,
  Minimize,
  Volume2,
  VolumeX,
  ChevronRight,
  Pause,
  Map,
  Smartphone,
  House,
  ShoppingBag,
  Wallet,
  Sun,
  Heart,
  Utensils,
  Zap,
  ArrowUpCircle,
  PawPrint,
  ShoppingBasket,
  Clock3,
  BriefcaseBusiness,
  Check,
  CircleHelp,
  Save,
  Gamepad2,
  Star,
  Navigation,
  Footprints,
} from "lucide-react";
import { ui, say, tone, run, near, points } from "./world";
import {
  controls,
  launch,
  open,
  next,
  go,
  interact,
  hit,
  end,
  update,
  clock,
  terminal,
} from "./actions";
import {
  has,
  g,
  save,
  blocked,
  opt,
  cash,
  job,
  combo,
  power,
  size,
  rate,
  max,
  limit,
  prize,
  boost,
  collect,
} from "./game";
import {
  timed,
  seasons,
  holiday,
  places,
  days,
  sky,
  events,
  need,
  quests,
} from "./catalog";
import Panels, { bar } from "./Panels";
import art from "./courtyard.jpg";
function Tools() {
  return (
    <div className="tools">
      <button
        aria-label="Звук"
        onClick={() => {
          opt.mute = !opt.mute;
          save(true);
          update();
        }}
      >
        {opt.mute ? <VolumeX /> : <Volume2 />}
      </button>
      <button
        aria-label="Во весь экран"
        onClick={async () => {
          try {
            if (document.fullscreenElement) await document.exitFullscreen();
            else await document.documentElement.requestFullscreen();
            update();
          } catch {
            say("Полный экран недоступен в этом окне");
          }
        }}
      >
        {document.fullscreenElement ? <Minimize /> : <Maximize />}
      </button>
    </div>
  );
}
function Menu() {
  let a = [
    [Play, "Продолжить", () => launch()],
    [Plus, "Новая игра", () => (has ? open("Новая игра") : launch(true))],
    [Trophy, "Достижения"],
    [Settings, "Настройки"],
    [Info, "Об игре"],
  ];
  if (!has) {
    a[0][0] = RotateCcw;
    a[1][0] = Play;
    [a[0], a[1]] = [a[1], a[0]];
  }
  return (
    <main>
      <img className="art" src={art} />
      <div className="shade" />
      <div className="dust">
        {Array.from({ length: 24 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 73) % 100) + "%",
              animationDelay: -i * 0.79 + "s",
              animationDuration: 8 + (i % 9) + "s",
            }}
          />
        ))}
      </div>
      <Tools />
      <div className="menu">
        <div className="logo">
          <h1>КАТЯ</h1>
          <div>ОТ СМЕНЫ ДО МЕЧТЫ</div>
          <svg viewBox="0 0 340 20">
            <path
              fill="#ffc054"
              d="M3 17 Q86 -5 330 6 L306 8 L339 10 Q177 6 19 19 L29 15Z"
            />
          </svg>
        </div>
        <nav>
          {a.map(([I, t, fn], i) => (
            <button
              key={t}
              disabled={!has && i === 1}
              className={i ? "" : "primary"}
              onClick={fn || (() => open(t))}
            >
              <I fill={i === 0 && I === Play ? "currentColor" : "none"} />
              <span>{t}</span>
              {!i && <ChevronRight />}
            </button>
          ))}
        </nav>
      </div>
      <footer>v1.0.0</footer>
    </main>
  );
}
function Event() {
  let s = g.s,
    e = s.event;
  if (e < 0) return null;
  function act() {
    if (e === 3) {
      let v = Math.floor(Math.random() * 3);
      if (v === 0) collect(size());
      else if (v === 1) boost(25);
      else prize(200);
      say(["Заказ собран!", "+25 энергии", "+200 ₽"][v]);
    } else if (--s.fix > 0) return;
    else prize(85);
    s.event = -1;
    update();
  }
  return (
    <div className="event">
      {events[e]} · {Math.ceil(s.duration)} с
      {[3, 4, 7].includes(e) && (
        <button onClick={act}>
          {e === 3
            ? "Забрать"
            : e === 4
              ? "Чинить · " + s.fix
              : "Убрать · " + s.fix}
        </button>
      )}
      {e === 8 &&
        ["На полке", "В автобусе", "Не знаю"].map((t, i) => (
          <button
            key={t}
            onClick={() => {
              if (!i) {
                g.rep++;
                say("Спасибо! Репутация +1");
              }
              s.event = -1;
            }}
          >
            {t}
          </button>
        ))}
    </div>
  );
}
function Work() {
  let s = g.s,
    a = power();
  return (
    <div className="work">
      <div className="stat">
        Смена №{g.shifts + 1}
        <b>{clock(Math.ceil(s.left))}</b>
      </div>
      <Event />
      <small>
        ЗАКАЗ №{1847 + g.total} · +{cash(rate())}
      </small>
      <h2>{s.title}</h2>
      <p>{s.list.join("  ·  ")}</p>
      <div className="stat">
        Собрано {Math.floor(s.progress)} / {size()}
        <b>Серия ×{combo()}</b>
      </div>
      {bar(s.progress, size())}
      <button className="collect" onClick={hit}>
        <ShoppingBasket />
        Собрать заказ
      </button>
      <div className="stat">
        Клик +{+(a[0] * combo()).toFixed(1)}
        <b>Авто {+a[1].toFixed(2)}/с</b>
      </div>
      <div className="tabs">
        <button onClick={() => open("Улучшения")}>Улучшения</button>
        <button onClick={() => open("Навыки")}>Навыки</button>
        <button onClick={() => open("Работа")}>Итоги</button>
      </div>
      {!s.rushed && s.orders >= 3 && (
        <button
          className="rush"
          onClick={() => {
            s.rushed = true;
            s.urgent = 60;
            g.x = 2.8;
            g.z = 2.4;
            g.yaw = 0;
            ui.revision++;
          }}
        >
          Срочный заказ · найти за 60 с
        </button>
      )}
      <button className="stop" onClick={end}>
        Закончить смену
      </button>
    </div>
  );
}
function HUD() {
  let [id, title] = next(),
    s = g.s,
    p = near(),
    q = g.quest,
    work = s && !s.urgent;
  return (
    <>
      <div className="hud">
        <div>
          <b>
            <Wallet />
            {cash(g.money)}
          </b>
          <span>
            {days[(g.day - 1) % 7]} · {clock(g.time)}
          </span>
          <small>
            {places[g.place]} · {sky[g.weather]} · День {g.day}
          </small>
        </div>
        <div>
          <span>
            Ур. {g.level} · {job()[1]}
          </span>
          {bar(g.xp, limit())}
          <span className="vitals">
            <Zap />
            {Math.round(g.energy)}
            <Heart />
            {Math.round(g.mood)}
            <Utensils />
            {Math.round(g.food)}
          </span>
        </div>
      </div>
      <div className="quick">
        {[
          ["Телефон", Smartphone],
          ["Карта", Map],
          ["Инвентарь", ShoppingBag],
          ...(!g.place
            ? [
                ["Моя квартира", House],
                ["Лапки", PawPrint],
              ]
            : []),
          ["Пауза", Pause],
        ].map(([t, I]) => (
          <button title={t} aria-label={t} key={t} onClick={() => open(t)}>
            <I />
          </button>
        ))}
      </div>
      {work ? (
        <Work />
      ) : (
        <>
          <div className="task">
            <small
              style={{
                background: "#191928d9",
                borderRadius: "10px",
                padding: "4px 10px",
              }}
            >
              {seasons[Math.floor((g.day % 28) / 7)]} ·{" "}
              {holiday(g.day) || days[(g.day - 1) % 7]}
            </small>
            <button onClick={() => go(id)}>
              <Navigation />
              <span>
                <small>
                  {s
                    ? "Срочный заказ · " + Math.ceil(s.urgent) + " с"
                    : g.worked
                      ? "После смены"
                      : g.shifts
                        ? "Новый день"
                        : "Новая жизнь начинается с понедельника"}
                </small>
                {title}
              </span>
              <ChevronRight />
            </button>
            {q >= 0 && g.place === 2 && !s && (
              <button onClick={() => go("quest")}>
                {quests[q][0]}{" "}
                {timed.includes(q) && Math.ceil(g.delivery) + " с"}
              </button>
            )}
            {!g.place && !s && id === "tea" && (
              <button onClick={() => go("hall")}>Сразу в подъезд</button>
            )}
            {g.place === 3 && !s && (
              <button onClick={() => go("buy")}>Купить продукты</button>
            )}
            {g.drive && (
              <button onClick={() => interact("car")}>Припарковаться</button>
            )}
          </div>
          {p && !ui.path.length && (
            <button className="context primary" onClick={() => interact()}>
              <kbd>E</kbd>
              {p.name}
            </button>
          )}
          <div className="help">
            WASD · идти　 Shift · бег　 Мышь · обзор　 Tab · телефон　 Esc ·
            пауза
          </div>
          <div
            className="joystick"
            onPointerDown={(e) =>
              e.currentTarget.setPointerCapture(e.pointerId)
            }
            onPointerMove={(e) => {
              if (!e.buttons) return;
              let b = e.currentTarget.getBoundingClientRect();
              ui.moveX = (e.clientX - b.left - 54) / 36;
              ui.moveZ = (54 - e.clientY + b.top) / 36;
            }}
            onLostPointerCapture={() => {
              ui.moveX = ui.moveZ = 0;
            }}
          >
            <Footprints />
          </div>
        </>
      )}
    </>
  );
}
export default function App() {
  let [, refresh] = useReducer((v) => v + 1, 0),
    canvas = useRef(null);
  ui.refresh = refresh;
  useEffect(() => controls(), []);
  let menu = ui.menu;
  useEffect(() => {
    if (!menu)
      try {
        return run(canvas.current, interact);
      } catch {
        ui.loading = false;
        ui.error = true;
      }
  }, [menu]);
  return (
    <>
      {menu ? (
        <Menu />
      ) : (
        <>
          <canvas
            ref={canvas}
            onPointerDown={(e) =>
              e.currentTarget.setPointerCapture(e.pointerId)
            }
            onPointerMove={(e) => {
              if (e.buttons && !ui.page) {
                g.yaw += e.movementX * opt.sens * 0.000102;
                ui.look = Math.min(
                  0.7,
                  Math.max(-0.23, ui.look + e.movementY * 0.004),
                );
              }
            }}
            onWheel={(e) =>
              (ui.zoom = Math.min(
                7,
                Math.max(1.25, ui.zoom + e.deltaY * 0.003),
              ))
            }
          />
          {!ui.page && <HUD />}
          {performance.now() - ui.fade < 330 && <div className="fade" />}
        </>
      )}
      <Panels />
      {ui.loading && !menu && (
        <div className="loading">
          Счастье не в деньгах. Но новый диван сам себя не купит.
          <progress />
        </div>
      )}
      {ui.error && (
        <div className="loading">
          Включи WebGL 2 в браузере и обнови страницу.
        </div>
      )}
      {ui.until > performance.now() && <div className="toast">{ui.notice}</div>}
      {blocked && (
        <aside>
          Хранилище недоступно. Экспортируй прогресс через «Сохранения».
        </aside>
      )}
    </>
  );
}
