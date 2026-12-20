import { chromium } from "playwright";
import http from "node:http";
import fs from "node:fs";
const file = fs.readFileSync("dist/index.html");
let errors = [];
let srv = http.createServer((r, s) => {
  s.setHeader("Content-Type", "text/html; charset=utf-8");
  if (r.url === "/frame")
    s.end(
      '<style>body{margin:0}</style><iframe width="900" height="540" allow="fullscreen" style="border:0" src="/nested/game/index.html"></iframe>',
    );
  else if (["/", "/nested/game/index.html"].includes(r.url)) s.end(file);
  else {
    errors.push(r.url);
    s.writeHead(404);
    s.end();
  }
});
await new Promise((r) => srv.listen(0, "127.0.0.1", r));
let b = await chromium.launch({
  args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
});
let p = await b.newPage({ viewport: { width: 900, height: 540 } });
p.on("pageerror", (e) => {
  console.log(e.message.slice(0, 250));
  errors.push(e.message);
});
p.on("console", (e) => {
  if (e.type() === "error") {
    console.log(e.text().slice(0, 200));
    errors.push(e.text());
  }
});
let base = "http://127.0.0.1:" + srv.address().port;
await p.goto(base);
let shot = async (n) => {
  await p.waitForTimeout(680);
  await p.screenshot({ path: "/tmp/" + n + ".jpg", quality: 85 });
};
await shot("menu");
await p.goto(base + "/frame");
let f = p.frames()[1];
let button = (t) => f.getByRole("button", { name: t }).first(),
  click = async (t) => {
    await button(t).evaluate((el) => el.click(), undefined, { timeout: 60000 });
    console.log("✓", t);
  },
  wait = (t) => button(t).waitFor({ timeout: 60000 }),
  many = async (n) =>
    button("Собрать заказ").evaluate((a, n) => {
      for (let j = 0; j < n; j++) a.click();
    }, n);
let read = () => f.evaluate(() => JSON.parse(localStorage.katLife));
try {
  await click("Новая игра");
  await shot("wake");
  await click("Встать с кровати");
  await shot("home");
  await click("Выпить чай");
  await click("Выйти из квартиры");
  await click("Пройти через подъезд");
  await wait("Дойти до");
  await shot("street");
  await click("Дойти до");
  await wait("Начать смену");
  await shot("shop");
  await click("Начать смену");
  await wait("Собрать заказ");
  await many(85);
  await shot("job");
  await click("Улучшения");
  await click("Автосборка");
  await click("Стажёр · ур.");
  await click("Назад");
  let before = await f.locator(".work").innerText();
  await p.waitForTimeout(2850);
  console.log(
    "Прогресс",
    before.match(/Собрано [^\n]+/g),
    (await f.locator(".work").innerText()).match(/Собрано [^\n]+/g),
  );
  await many(35);
  await click("Улучшения");
  await click("Ручная");
  await click("перчатки");
  await click("Назад");
  for (let j = 0; j < 40; j++) {
    await many(600);
    let n = Number(
      (await f.locator(".hud b").first().innerText()).replace(/\D/g, ""),
    );
    if (n >= 8750) break;
  }
  await click("Закончить смену");
  await click("Получить зарплату");
  console.log("money", (await read()).money);
  await click("Выйти из магазина");
  await click("Вернуться домой");
  await click("Вернуться в квартиру");
  await wait("Лечь спать");
  await click("Моя квартира");
  await click("Новые обои");
  await click("Микроволновка");
  await click("Назад");
  await click("Лапки");
  await click("Дворовый кот");
  await f.locator("input").fill("Пятак");
  await click("Забрать домой");
  await shot("cat");
  await click("Инвентарь");
  await f.getByText(/Микроволновка \+25%/).waitFor();
  await click("Назад");
  await click("Лапки");
  await click("Гладить");
  await click("Лечь спать");
  await click("Спать до");
  await click("Сразу в подъезд");
  await click("Пройти через подъезд");
  await click("Дойти до");
  await click("Начать смену");
  await wait("Собрать заказ");
  await many(20);
  await click("Закончить смену");
  await click("Получить зарплату");
  await click("Выйти из магазина");
  await click("Вернуться домой");
  await click("Вернуться в квартиру");
  await wait("Лечь спать");
  await shot("return");
  let v = await read();
  await p.reload();
  f = p.frames()[1];
  await click("Продолжить");
  await wait("Лечь спать");
  let v2 = await read();
  console.log("Saved", v2.money, v2.pets, v2.up, v2.owned, v2.shifts, v2.day);
  if (
    v.money !== v2.money ||
    v2.pets[0]?.name !== "Пятак" ||
    v2.owned.length < 2 ||
    !v2.up[0] ||
    !v2.up[8] ||
    v2.shifts !== 2
  )
    throw Error("Save mismatch");
} catch (e) {
  console.log(
    e.message.slice(0, 450),
    (await f.locator("body").innerText()).slice(0, 530),
  );
  await shot("fail");
  process.exitCode = 1;
}
console.log("errors", errors);
await b.close();
srv.close();
