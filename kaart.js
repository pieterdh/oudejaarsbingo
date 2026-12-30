export const GROOTTE = 9;

const LIJNEN = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export function nieuweKaart(verhalen) {
  const rest = [...verhalen];
  const verhalenOpKaart = [];
  while (verhalenOpKaart.length < GROOTTE) {
    const i = Math.floor(Math.random() * rest.length);
    verhalenOpKaart.push(...rest.splice(i, 1));
  }
  return { verhalen: verhalenOpKaart, gehoord: [], bingoOm: null, volOm: null };
}

// A saved card with a story that is no longer in the list is replaced by a new one.
export function herstelKaart(json, verhalen) {
  try {
    const kaart = JSON.parse(json);
    if (
      kaart.verhalen.length === GROOTTE &&
      kaart.verhalen.every((v) => verhalen.includes(v)) &&
      Array.isArray(kaart.gehoord)
    ) {
      return kaart;
    }
  } catch {
    // Nothing saved, or unreadable: deal a new card.
  }
  return nieuweKaart(verhalen);
}

export function wissel(kaart, verhaal, nu) {
  const gehoord = kaart.gehoord.includes(verhaal)
    ? kaart.gehoord.filter((v) => v !== verhaal)
    : [...kaart.gehoord, verhaal];
  const lijn = LIJNEN.some((l) => l.every((i) => gehoord.includes(kaart.verhalen[i])));
  return {
    ...kaart,
    gehoord,
    // Playing on after bingo keeps the time of the first line.
    bingoOm: lijn ? (kaart.bingoOm ?? nu) : null,
    volOm: gehoord.length === GROOTTE ? nu : null,
  };
}
