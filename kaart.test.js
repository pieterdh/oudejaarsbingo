import assert from "node:assert/strict";
import test from "node:test";
import { GROOTTE, herstelKaart, nieuweKaart, wissel } from "./kaart.js";
import { VERHALEN } from "./verhalen.js";

test("the story list is long enough and has no duplicates", () => {
  assert.ok(VERHALEN.length >= GROOTTE);
  assert.equal(new Set(VERHALEN).size, VERHALEN.length);
});

test("a new card has 9 different stories from the list", () => {
  const { verhalen } = nieuweKaart(VERHALEN);
  assert.equal(new Set(verhalen).size, GROOTTE);
  assert.ok(verhalen.every((v) => VERHALEN.includes(v)));
});

test("bingo only on a full card, and unticking withdraws it", () => {
  let kaart = nieuweKaart(VERHALEN);
  kaart.verhalen.forEach((v, i) => {
    assert.equal(kaart.bingoOm, null);
    kaart = wissel(kaart, v, i + 1);
  });
  assert.equal(kaart.bingoOm, GROOTTE);
  assert.equal(wissel(kaart, kaart.verhalen[0], 99).bingoOm, null);
});

test("a saved card survives a reload, but not a changed list or bad data", () => {
  const kaart = wissel(nieuweKaart(VERHALEN), VERHALEN[0], 1);
  assert.deepEqual(herstelKaart(JSON.stringify(kaart), VERHALEN), kaart);

  const andereLijst = VERHALEN.map((v) => v + "!");
  assert.ok(herstelKaart(JSON.stringify(kaart), andereLijst).verhalen.every((v) => andereLijst.includes(v)));

  for (const slecht of [null, "", "{", "{}"]) {
    assert.equal(herstelKaart(slecht, VERHALEN).verhalen.length, GROOTTE);
  }
});
