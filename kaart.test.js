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

const tik = (kaart, vakjes) => vakjes.reduce((k, i, n) => wissel(k, k.verhalen[i], n + 1), kaart);

test("three in a row, column or diagonal is bingo, other threes are not", () => {
  const kaart = nieuweKaart(VERHALEN);
  for (const lijn of [[3, 4, 5], [1, 4, 7], [0, 4, 8], [2, 4, 6]]) {
    assert.equal(tik(kaart, lijn.slice(0, 2)).bingoOm, null);
    assert.equal(tik(kaart, lijn).bingoOm, 3);
  }
  assert.equal(tik(kaart, [0, 1, 5]).bingoOm, null);
  assert.equal(tik(kaart, [0, 1, 2, 0]).bingoOm, null);
});

test("playing on keeps the bingo time and ends in a full card", () => {
  const kaart = tik(nieuweKaart(VERHALEN), [0, 1, 2, 3, 4, 5, 6, 7]);
  assert.equal(kaart.volOm, null);
  const vol = wissel(kaart, kaart.verhalen[8], 9);
  assert.equal(vol.bingoOm, 3);
  assert.equal(vol.volOm, 9);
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
