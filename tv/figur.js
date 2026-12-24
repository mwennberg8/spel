/* Spelarnas figurer. Delas av spelet (index.html) och tv-vyn (tv/index.html).
   Använd: figurSvg({ f:0, c:2 }, 'glad'). Miner: '' (vanlig), 'glad' (jublar) och 'ledsen'. */
const FIGURER = ['Räv', 'Björn', 'Katt', 'Kanin', 'Groda', 'Uggla', 'Pingvin', 'Robot', 'Monster', 'Enhörning'];
const FIGFARGER = ['#e8743b', '#5fa8e8', '#7cc866', '#f0bd45', '#b98ae0', '#ef7fa0', '#45bfb2', '#d8cfbd'];
const FIGFARGNAMN = ['Orange', 'Blå', 'Grön', 'Gul', 'Lila', 'Rosa', 'Turkos', 'Sand'];
const figurSvg = (() => {
  const LJUS = '#fff6e6', MORK = '#2b2014';
  const huvud = f => `<ellipse cx="50" cy="56" rx="35" ry="33" fill="${f}"/>`;
  const nos = '<ellipse cx="50" cy="59" rx="5" ry="3.6" fill="#2b2014"/>';
  /* Varje figur: [bakom huvudet, huvudet och ansiktet]. Ögon och mun ritas ovanpå. */
  const DELAR = [
    f => `<path d="M17 46 16 9l27 18zM83 46 84 9 57 27z" fill="${f}"/><path d="M22 34l-1-16 13 9zM78 34l1-16-13 9z" fill="${MORK}" opacity=".45"/>${huvud(f)}<path d="M16 60c10-4 24-4 34-1 10-3 24-3 34 1-4 18-18 29-34 29S20 78 16 60z" fill="${LJUS}"/>${nos}`,
    f => `<circle cx="22" cy="28" r="13" fill="${f}"/><circle cx="78" cy="28" r="13" fill="${f}"/><circle cx="22" cy="28" r="6.5" fill="${LJUS}" opacity=".6"/><circle cx="78" cy="28" r="6.5" fill="${LJUS}" opacity=".6"/>${huvud(f)}<ellipse cx="50" cy="67" rx="18" ry="15" fill="${LJUS}"/>${nos}`,
    f => `<path d="M16 48 20 12l24 16zM84 48 80 12 56 28z" fill="${f}"/><path d="M24 32l1-12 10 8zM76 32l-1-12-10 8z" fill="#f7a8b8"/>${huvud(f)}<path d="M50 24v10M41 26l2 8M59 26l-2 8" stroke="${MORK}" stroke-width="3" stroke-linecap="round" opacity=".45"/><path d="M4 56l18 4M4 68l18-2M96 56l-18 4M96 68l-18-2" stroke="${LJUS}" stroke-width="2" stroke-linecap="round" opacity=".8"/><path d="M45 57h10l-5 6z" fill="#f7a8b8"/>`,
    f => `<ellipse cx="34" cy="22" rx="9" ry="23" fill="${f}" transform="rotate(-8 34 22)"/><ellipse cx="66" cy="22" rx="9" ry="23" fill="${f}" transform="rotate(8 66 22)"/><ellipse cx="34" cy="22" rx="4" ry="16" fill="#f7a8b8" transform="rotate(-8 34 22)"/><ellipse cx="66" cy="22" rx="4" ry="16" fill="#f7a8b8" transform="rotate(8 66 22)"/>${huvud(f)}<ellipse cx="50" cy="69" rx="15" ry="12" fill="${LJUS}"/><path d="M45 58h10l-5 6z" fill="#f7a8b8"/>`,
    f => `<circle cx="30" cy="32" r="15" fill="${f}"/><circle cx="70" cy="32" r="15" fill="${f}"/><ellipse cx="50" cy="60" rx="38" ry="29" fill="${f}"/><circle cx="30" cy="33" r="10.5" fill="${LJUS}"/><circle cx="70" cy="33" r="10.5" fill="${LJUS}"/><circle cx="46" cy="55" r="1.6" fill="${MORK}"/><circle cx="54" cy="55" r="1.6" fill="${MORK}"/>`,
    f => `<path d="M17 44 15 15l24 13zM83 44 85 15 61 28z" fill="${f}"/>${huvud(f)}<circle cx="35" cy="49" r="15" fill="${LJUS}"/><circle cx="65" cy="49" r="15" fill="${LJUS}"/><path d="M44 58h12l-6 11z" fill="#f0a020"/>`,
    f => `${huvud(f)}<path d="M50 40c6-9 26-8 27 10 1 20-10 36-27 36S22 70 23 50c1-18 21-19 27-10z" fill="${LJUS}"/><path d="M42 58h16l-8 9z" fill="#f0a020"/><path d="M44 24c2-8 8-10 12-9-3 2-4 5-3 9z" fill="${f}"/>`,
    f => `<path d="M50 24V10" stroke="${LJUS}" stroke-width="4"/><circle cx="50" cy="9" r="6" fill="#ec6a4c"/><rect x="8" y="46" width="10" height="20" rx="4" fill="${LJUS}" opacity=".8"/><rect x="82" y="46" width="10" height="20" rx="4" fill="${LJUS}" opacity=".8"/><rect x="16" y="23" width="68" height="64" rx="14" fill="${f}"/><rect x="24" y="35" width="52" height="28" rx="10" fill="${LJUS}"/>`,
    f => `<path d="M26 34 16 8l21 15zM74 34 84 8 63 23z" fill="${LJUS}"/><path d="M14 58c0-24 16-36 36-36s36 12 36 36v28l-9-6-9 8-9-8-9 8-9-8-9 8-9-8-9 6z" fill="${f}"/><circle cx="26" cy="66" r="4" fill="${MORK}" opacity=".25"/><circle cx="75" cy="63" r="5" fill="${MORK}" opacity=".25"/>`,
    f => `<path d="M43 26 50 1l7 25z" fill="#f0c75e"/><path d="M45 19l9-4M44 24l12-5" stroke="#b98a2c" stroke-width="2"/><path d="M19 40 20 14l18 15zM81 40 80 14 62 29z" fill="${LJUS}"/><ellipse cx="50" cy="56" rx="35" ry="33" fill="${LJUS}"/><path d="M50 23c-22 0-37 14-36 38 0 10 3 18 8 23 1-22 6-42 28-61zM50 23c10 2 16 8 18 16-8-5-14-9-18-16z" fill="${f}"/><circle cx="45" cy="64" r="1.8" fill="${MORK}"/><circle cx="55" cy="64" r="1.8" fill="${MORK}"/>`
  ];
  /* [ögonens x-avstånd från mitten, ögonens y, munnens y] */
  const PLATS = [[15, 47, 68], [15, 47, 69], [15, 47, 69], [14, 48, 70], [20, 33, 65], [15, 49, 75], [13, 49, 73], [13, 49, 74], [14, 47, 65], [15, 49, 72]];
  function ansikte(i, min){
    const [dx, y, m] = PLATS[i], v = 50 - dx, h = 50 + dx;
    const streck = d => `<path d="${d}" fill="none" stroke="${MORK}" stroke-width="3.6" stroke-linecap="round"/>`;
    if (min === 'glad') return streck(`M${v - 6} ${y + 2}q6-9 12 0M${h - 6} ${y + 2}q6-9 12 0`)
      + `<path d="M38 ${m - 2}h24c0 9-5 14-12 14s-12-5-12-14z" fill="${MORK}"/><path d="M43 ${m + 8}q7-5 14 0-3 4-7 4t-7-4z" fill="#ec6a4c"/>`;
    const oga = (x, dy) => `<circle cx="${x}" cy="${y + dy}" r="5.2" fill="${MORK}"/><circle cx="${x + 1.8}" cy="${y - 1.8 + dy}" r="1.7" fill="#fff"/>`;
    if (min === 'ledsen') return oga(v, 2) + oga(h, 2) + streck(`M${v - 7} ${y - 6}l11-5M${h + 7} ${y - 6}l-11-5M42 ${m + 8}q8-8 16 0`)
      + `<path d="M${v - 6} ${y + 11}q-5 8 0 10 5-2 0-10z" fill="#5fb4e8"/>`;
    return oga(v, 0) + oga(h, 0) + streck(`M42 ${m + 2}q8 7 16 0`);
  }
  return (fig, min) => {
    const i = fig && FIGURER[fig.f] ? fig.f : 0, farg = FIGFARGER[fig && fig.c] || FIGFARGER[0];
    return `<svg class="figur" viewBox="0 0 100 100" aria-hidden="true">${DELAR[i](farg)}${ansikte(i, min)}</svg>`;
  };
})();
