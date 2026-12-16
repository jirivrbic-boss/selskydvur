/* Kresba statku: interaktivní na úvodu, jako tichá silueta v záhlaví podstránek. */

export type SpotId = "deer" | "pension" | "yard" | "restaurant" | "terrace" | "hall" | "trips";

/** Obrys jednotlivých míst; podle něj se budova po výběru zabarví a zakryje linku kopců. */
export const farmAreas: Record<SpotId, string> = {
  deer: "M18 400 V338 C80 318 230 318 302 338 V400 Z",
  pension: "M405 300 L470 215 L710 215 L775 300 L760 300 V400 H420 V300 Z",
  yard: "M762 300 L830 262 L898 300 L890 300 V400 H770 V300 Z",
  restaurant: "M888 310 L940 230 L1190 230 L1242 310 L1230 310 V400 H900 V310 Z",
  terrace: "M1238 340 L1305 312 L1372 340 V400 H1238 Z",
  hall: "M1375 300 L1457 220 L1540 300 L1530 300 V400 H1385 V300 Z",
  trips: "M1528 310 H1612 V400 H1528 Z",
};

export const farmViewBox = "0 120 1620 300";

/** Daněk z boku, nohy na nule. */
function Deer({ x, y, scale = 1, flip, antlers = true }: { x: number; y: number; scale?: number; flip?: boolean; antlers?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <path d="M-32 -40 C-30 -52 18 -54 26 -44 C30 -38 28 -30 22 -28 L-26 -28 C-34 -30 -35 -36 -32 -40 Z M-24 -29 L-26 0 M-16 -29 L-14 0 M14 -29 L12 0 M21 -29 L24 0 M20 -46 L32 -72 M27 -40 L42 -66 M32 -73 C36 -80 46 -78 54 -70 L46 -65 C43 -65 42 -66 42 -66 M35 -78 L30 -86 M-32 -40 L-37 -31" />
      {antlers && <path d="M37 -80 C34 -94 40 -104 52 -110 M41 -94 C47 -96 53 -100 57 -107 M36 -86 C29 -91 25 -99 25 -108 M29 -95 C24 -97 21 -101 19 -106" />}
    </g>
  );
}

/** Kolo opřené u vrat kolárny, kola na zemi. */
function Bike({ x, flip }: { x: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} 400) scale(${flip ? -1 : 1} 1)`}>
      <path d="M-22 -11 m-11 0 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 M22 -11 m-11 0 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 M-22 -11 L-6 -30 L14 -30 L22 -11 M-22 -11 L2 -11 L14 -30 M-6 -30 L2 -11 M-10 -36 L-2 -36 M-6 -30 L-8 -36 M14 -30 L12 -40 L20 -42" />
    </g>
  );
}

/** Stejně široké oblouky jako arkáda na dvoře. */
const arches = [920, 982, 1044, 1106, 1168].map((x) => `M${x} 392 V352 A18 18 0 0 1 ${x + 36} 352 V392`).join(" ");
const windows = [0, 1].flatMap((row) => Array.from({ length: 8 }, (_, i) => `M${442 + i * 38} ${316 + row * 40} h18 v22 h-18 Z`)).join(" ");

export function FarmScene() {
  return (
    <>
  <g className="farm-ink">
    {/* Krušné hory na obzoru a cesta */}
    <path className="faint" d="M0 296 C160 262 300 284 430 268 S700 236 860 252 S1180 230 1330 256 S1540 272 1620 258" />
    <path d="M0 400 H1620" />
  </g>

  {/* Budovy a koruna lípy zakryjí linku kopců za nimi */}
  <g className="farm-mass" aria-hidden>
    {(["pension", "yard", "restaurant", "terrace", "hall"] as const).map((id) => (
      <path key={id} d={farmAreas[id]} />
    ))}
    <path d="M314 330 C282 326 276 290 302 280 C296 248 336 232 356 252 C378 236 414 258 402 284 C428 298 414 334 384 332 C372 344 330 344 314 330 Z" />
  </g>

  <g className="farm-ink">

    {/* Louka, plot a daňci */}
    <path d="M30 360 V400 M90 360 V400 M150 360 V400 M210 360 V400 M270 360 V400 M24 372 H276 M24 388 H276" />
    <Deer x={112} y={396} />
    <Deer x={232} y={398} scale={0.82} flip antlers={false} />

    {/* Lípa */}
    <path d="M352 400 C350 380 354 350 350 322 M350 350 L334 334 M351 340 L368 326 M314 330 C282 326 276 290 302 280 C296 248 336 232 356 252 C378 236 414 258 402 284 C428 298 414 334 384 332 C372 344 330 344 314 330 Z" />

    {/* Penzion: šestnáct oken, šestnáct pokojů */}
    <path d="M405 300 L470 215 L710 215 L775 300 Z M420 300 V400 M760 300 V400" />
    <path className="thin" d={windows} />

    {/* Brána do kolárny a kola */}
    <path d="M770 400 V300 H890 V400 M762 300 L830 262 L898 300 M790 400 V350 A40 40 0 0 1 870 350 V400" />
    <Bike x={830} />

    {/* Restaurace s arkádou a komínem */}
    <path d="M888 310 L940 230 L1190 230 L1242 310 Z M900 310 V400 M1230 310 V400 M1150 230 V204 H1168 V230" />
    <path className="thin" d={arches} />
    <path className="faint" d="M1159 198 C1150 186 1170 178 1160 166 C1152 156 1168 148 1162 136" />

    {/* Pergola na terase */}
    <path d="M1238 340 L1305 312 L1372 340 Z M1250 340 V400 M1305 340 V400 M1360 340 V400" />
    <path className="thin" d="M1262 378 H1292 M1277 378 V400 M1318 378 H1348 M1333 378 V400" />

    {/* Hrázděný sál */}
    <path d="M1375 300 L1457 220 L1540 300 Z M1385 300 V400 M1530 300 V400" />
    <path className="thin" d="M1385 340 H1530 M1420 300 V400 M1495 300 V400 M1385 300 L1420 340 M1530 300 L1495 340 M1440 400 V356 H1475 V400 M1434 352 Q1457 368 1481 352" />

    {/* Rozcestník na Soos */}
    <path d="M1566 400 V314 M1566 322 H1600 L1608 330 L1600 338 H1566 M1566 346 H1540 L1532 354 L1540 362 H1566" />
    <text x="1572" y="334" className="farm-sign">SOOS</text>
  </g>
    </>
  );
}
