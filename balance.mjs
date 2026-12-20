import {
  g,
  replace,
  click,
  tick,
  power,
  cost,
  start,
  finish,
  sleep,
} from "./src/game.js";
let seed = 1234;
Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let clicks of [1, 3]) {
  replace();
  for (let i = 1; i <= 20; i++) {
    start();
    let before = g.money;
    for (let t = 0; t < 330; t++) {
      if (t % 30 < 21) for (let j = 0; j < clicks; j++) click();
      tick(1);
    }
    let gross = g.money - before,
      budget = 0.18 * gross;
    for (let j = 0; j < 30; j++) {
      let a = [0, 8, 1, 9, 3, 10, 2, 5, 11, 12]
        .filter((k) => cost(k, 1)[0] <= budget)
        .sort((a, b) => cost(a, 1)[0] - cost(b, 1)[0])[0];
      if (a === undefined) break;
      budget -= cost(a, 1)[0];
      g.money -= cost(a, 1)[0];
      g.up[a]++;
    }
    if ([1, 2, 3, 5, 10, 20].includes(i))
      console.log({
        clicks,
        i,
        gross,
        balance: g.money,
        level: g.level,
        power: power(),
      });
    g.s = null;
    sleep();
    g.food = 90;
  }
}
