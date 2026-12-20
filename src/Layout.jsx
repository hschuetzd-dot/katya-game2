import { useState } from "react";
import { RotateCw } from "lucide-react";
import { g, own, save } from "./game";
import { items } from "./catalog";
import { ui, say } from "./world";
import { back } from "./actions";
export const layouts = {
  7: [4.4, 0.5, 0, 1.12, 2.3],
  12: [-3, 2.5, 0, 1.35, 1.35],
  13: [-3, 0, 0, 1, 1],
  15: [-2, -1.5, 0, 0.91, 0.68],
};
export function Layout() {
  let [id, choose] = useState(7),
    [map, move] = useState(g.layout || {}),
    width = g.big.includes(7) ? 14 : 10,
    ids = [7, ...[12, 13, 15].filter(own)],
    at = (i) => {
      let [x, z, r, w, d] = map[i] || layouts[i];
      return r % 2 ? [x, z, r, d, w] : [x, z, r, w, d];
    },
    [x, z, r, w, d] = at(id),
    zones = [
      [0, -3.24, width, 1.52],
      [0, 3.05, 3.7, 1.9],
      [0, 0, 2.4, 5],
      [g.x, g.z, 0.65, 0.65],
    ],
    bad =
      x - w / 2 < -width / 2 ||
      x + w / 2 > width / 2 ||
      z - d / 2 < -4 ||
      z + d / 2 > 4 ||
      [
        ...zones,
        ...ids
          .filter((i) => i !== id)
          .map((i) => {
            let [a, b, , c, e] = at(i);
            return [a, b, c, e];
          }),
      ].some(
        ([a, b, c, e]) =>
          Math.abs(a - x) < (w + c) / 2 && Math.abs(b - z) < (d + e) / 2,
      ),
    style = (a, b, c, e) => ({
      position: "absolute",
      left: 50 + ((a - c / 2) * 100) / width + "%",
      top: 50 + (b - e / 2) * 12.5 + "%",
      width: (c * 100) / width + "%",
      height: e * 12.5 + "%",
      borderRadius: 4,
      background: "#29233388",
      pointerEvents: "none",
      display: "grid",
      placeItems: "center",
    }),
    set = (a, b, t) =>
      move({ ...map, [id]: [a, b, t, ...layouts[id].slice(3)] });
  return (
    <>
      <p>
        Выбери предмет и нажми на свободное место. Середина комнаты оставлена
        для прохода.
      </p>
      <div className="tabs" style={{ flexWrap: "wrap" }}>
        {ids.map((i) => (
          <button
            key={i}
            className={id === i ? "on" : ""}
            onClick={() => {
              if (!bad) choose(i);
              else say("Сначала найди свободное место");
            }}
          >
            {i === 7 ? "Стол" : items[i][0]}
          </button>
        ))}
      </div>
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: width + "/8",
          backgroundColor: "#b69270",
          backgroundImage:
            "linear-gradient(#fff2 1px, transparent 1px),linear-gradient(90deg,#fff2 1px,transparent 1px)",
          backgroundSize: 50 / width + "% 6.25%",
          cursor: "crosshair",
        }}
        onClick={(e) => {
          let rect = e.currentTarget.getBoundingClientRect();
          set(
            Math.round(((e.clientX - rect.x) / rect.width - 0.5) * 2 * width) /
              2,
            Math.round(((e.clientY - rect.y) / rect.height - 0.5) * 16) / 2,
            r,
          );
        }}
      >
        {zones.map(([a, b, c, e], j) => (
          <div key={j} style={style(a, b, c, e)}>
            {["Кухня · Выход", "Диван", "Проход", "Я"][j]}
          </div>
        ))}
        {ids.map((i) => {
          let [a, b, t, c, e] = at(i);
          return (
            <div
              key={i}
              style={{
                ...style(a, b, c, e),
                background: i !== id ? "#475067" : bad ? "#ca4040" : "#278064",
              }}
            >
              <span style={{ transform: `rotate(${-t * 90}deg)` }}>↑</span>
            </div>
          );
        })}
      </div>
      <div className="tabs">
        <button onClick={() => set(x, z, (r + 1) % 4)}>
          <RotateCw />
          Повернуть
        </button>
        <button onClick={() => move({})}>Сбросить</button>
      </div>
      <button
        className="primary row"
        disabled={bad}
        onClick={() => {
          g.layout = map;
          ui.revision++;
          save();
          back();
        }}
      >
        {bad ? "Место занято" : "Сохранить расстановку"}
      </button>
    </>
  );
}
