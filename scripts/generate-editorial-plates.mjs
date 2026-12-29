import fs from "node:fs";
import path from "node:path";

const outDir = path.resolve(process.cwd(), "public/images");
fs.mkdirSync(outDir, { recursive: true });

function save(name, svg) {
  fs.writeFileSync(path.join(outDir, name), svg.trim() + "\n", "utf8");
}

function strandWaves({
  xStart = 120,
  xEnd = 480,
  count = 46,
  amp = 22,
  freq = 3.2,
  colorA = "#1A1715",
  colorB = "#3D312B",
  yTop = 100,
  yBottom = 690,
  sheen = "#8C7866",
  sheenOpacity = 0.25,
}) {
  const paths = [];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const baseX = xStart + (xEnd - xStart) * t;
    const width = 1.6 + Math.sin(t * Math.PI) * 3.8;
    const phase = t * 1.4;
    let d = `M ${baseX.toFixed(1)} ${yTop}`;
    const steps = 12;
    for (let s = 1; s <= steps; s++) {
      const p = s / steps;
      const y = yTop + (yBottom - yTop) * p;
      const prevY = yTop + (yBottom - yTop) * ((s - 0.5) / steps);
      const sway = Math.sin(p * Math.PI * freq + phase) * amp * (0.45 + p * 0.65);
      const ctrlSway =
        Math.sin((p - 0.04) * Math.PI * freq + phase) * amp * (0.45 + p * 0.65);
      d += ` Q ${(baseX + ctrlSway).toFixed(1)} ${prevY.toFixed(1)} ${(baseX + sway).toFixed(1)} ${y.toFixed(1)}`;
    }
    const stroke = i % 3 === 0 ? colorB : colorA;
    paths.push(
      `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width.toFixed(2)}" stroke-linecap="round" opacity="${(0.72 + (i % 5) * 0.06).toFixed(2)}"/>`
    );
  }
  paths.push(
    `<ellipse cx="300" cy="270" rx="165" ry="26" fill="${sheen}" opacity="${sheenOpacity}" filter="url(#soft)" />`,
    `<ellipse cx="300" cy="480" rx="170" ry="28" fill="${sheen}" opacity="${(sheenOpacity * 0.85).toFixed(2)}" filter="url(#soft)" />`
  );
  return paths.join("\n");
}

function plateBase({ id, eyebrow, title, subtitle, bgA = "#F4EFE8", bgB = "#E7DED2", accent = "#A3855D", inner }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="600" height="800" role="img" aria-label="${title}">
  <defs>
    <linearGradient id="bg-${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bgA}"/>
      <stop offset="55%" stop-color="#EDE6DC"/>
      <stop offset="100%" stop-color="${bgB}"/>
    </linearGradient>
    <radialGradient id="glow-${id}" cx="0.28" cy="0.22" r="0.72">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.62"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="16"/>
    </filter>
    <clipPath id="arch-${id}">
      <path d="M 88 730 L 88 260 A 212 212 0 0 1 512 260 L 512 730 Z"/>
    </clipPath>
  </defs>
  <rect width="600" height="800" fill="url(#bg-${id})"/>
  <rect width="600" height="800" fill="url(#glow-${id})"/>
  <path d="M 88 730 L 88 260 A 212 212 0 0 1 512 260 L 512 730 Z" fill="#EAE2D7" stroke="#D8CEC0" stroke-width="1"/>
  <g clip-path="url(#arch-${id})">
    ${inner}
  </g>
  <path d="M 88 730 L 88 260 A 212 212 0 0 1 512 260 L 512 730 Z" fill="none" stroke="${accent}" stroke-opacity="0.32" stroke-width="1.2"/>
  <rect x="0" y="640" width="600" height="160" fill="url(#bg-${id})" opacity="0.92"/>
  <line x1="150" y1="670" x2="450" y2="670" stroke="${accent}" stroke-opacity="0.4" stroke-width="1"/>
  <text x="300" y="700" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="11" letter-spacing="3.2" fill="#7D6951">${eyebrow}</text>
  <text x="300" y="734" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="25" letter-spacing="0.4" fill="#181615">${title}</text>
  <text x="300" y="762" text-anchor="middle" font-family="'Helvetica Neue', Arial, sans-serif" font-size="12" letter-spacing="1.4" fill="#635A50">${subtitle}</text>
</svg>`;
}

save(
  "wig-body-wave.svg",
  plateBase({
    id: "body-wave",
    eyebrow: "SIGNATURE TEXTURE · 100% RAW",
    title: "Brazilian Body Wave",
    subtitle: "NATURAL 1B  ·  SOFT S-WAVES  ·  HD LACE",
    inner: strandWaves({
      xStart: 105,
      xEnd: 495,
      count: 58,
      amp: 26,
      freq: 2.8,
      colorA: "#161311",
      colorB: "#312824",
      sheen: "#B59C80",
      sheenOpacity: 0.24,
    }),
  })
);

save(
  "wig-silk-straight.svg",
  plateBase({
    id: "silk-straight",
    eyebrow: "GLASS-HAIR SERIES · 13×6 HD",
    title: "Satin Bone Straight",
    subtitle: "JET BLACK 1  ·  MIRROR GLOSS  ·  RAW HAIR",
    bgA: "#F5F1EC",
    bgB: "#E4DCD2",
    inner: strandWaves({
      xStart: 120,
      xEnd: 480,
      count: 68,
      amp: 4,
      freq: 1.2,
      colorA: "#0F0E0E",
      colorB: "#262321",
      sheen: "#DFD7CC",
      sheenOpacity: 0.34,
    }),
  })
);

save(
  "wig-honey-blonde.svg",
  plateBase({
    id: "honey-blonde",
    eyebrow: "COUTURE COLOUR · #27 / 1B ROOT",
    title: "Honey Blonde Wave",
    subtitle: "DIMENSIONAL GOLD  ·  180%–200% DENSITY",
    bgA: "#F7F1E7",
    bgB: "#E8DCC8",
    accent: "#B0894D",
    inner: strandWaves({
      xStart: 108,
      xEnd: 492,
      count: 56,
      amp: 22,
      freq: 3.1,
      colorA: "#9B7138",
      colorB: "#C79C5B",
      sheen: "#FFF2CE",
      sheenOpacity: 0.32,
    }),
  })
);

save(
  "wig-kinky-straight.svg",
  plateBase({
    id: "kinky-straight",
    eyebrow: "NATURAL BLOW-OUT · YAKI",
    title: "Silk Press Kinky Straight",
    subtitle: "ESPRESSO 1B  ·  FEATHERLIGHT VOLUME",
    bgA: "#F3EDE6",
    bgB: "#E2D7CA",
    inner: strandWaves({
      xStart: 100,
      xEnd: 500,
      count: 72,
      amp: 9,
      freq: 8.5,
      colorA: "#1F1916",
      colorB: "#3A2F29",
      sheen: "#9A8774",
      sheenOpacity: 0.16,
    }),
  })
);

save(
  "wig-sleek-bob.svg",
  plateBase({
    id: "sleek-bob",
    eyebrow: "READY TO SHIP · PRECISION CUT",
    title: "Parisian Blunt Bob",
    subtitle: "10\"–14\"  ·  5×5 HD CLOSURE  ·  JET BLACK",
    bgA: "#F5F2EE",
    bgB: "#E5DED5",
    inner: strandWaves({
      xStart: 122,
      xEnd: 478,
      count: 66,
      amp: 6,
      freq: 1.5,
      colorA: "#121110",
      colorB: "#292624",
      sheen: "#E6DDD2",
      sheenOpacity: 0.3,
      yTop: 120,
      yBottom: 515,
    }) + `<rect x="88" y="510" width="424" height="145" fill="#EDE6DC" />`,
  })
);

save(
  "wig-burgundy-wave.svg",
  plateBase({
    id: "burgundy-wave",
    eyebrow: "LIMITED ATELIER · 99J WINE",
    title: "Velvet Burgundy Wave",
    subtitle: "RICH MERLOT  ·  13×4 HD FRONTAL",
    bgA: "#F4ECEA",
    bgB: "#E5D5D2",
    accent: "#8A4F52",
    inner: strandWaves({
      xStart: 110,
      xEnd: 490,
      count: 58,
      amp: 24,
      freq: 3.0,
      colorA: "#43151B",
      colorB: "#6E232D",
      sheen: "#D99AA2",
      sheenOpacity: 0.24,
    }),
  })
);

save(
  "bundles-editorial.svg",
  plateBase({
    id: "bundles",
    eyebrow: "VIRGIN WEFT COLLECTION · 100G EACH",
    title: "Signature Hair Bundles",
    subtitle: "DOUBLE-DRAWN  ·  FULL TO THE ENDS",
    bgA: "#F5EFE6",
    bgB: "#E5D9CA",
    inner: `
      <g transform="translate(0, 30)">
        <g transform="rotate(-8 200 360)">
          <rect x="135" y="130" width="110" height="470" rx="52" fill="#1C1816"/>
          <rect x="150" y="150" width="24" height="430" rx="12" fill="#322A26" opacity="0.7"/>
          <rect x="130" y="295" width="120" height="22" rx="4" fill="#B89B72"/>
        </g>
        <g transform="rotate(0 300 360)">
          <rect x="242" y="110" width="118" height="495" rx="56" fill="#2A211D"/>
          <rect x="262" y="135" width="26" height="445" rx="13" fill="#4C3B31" opacity="0.65"/>
          <rect x="236" y="280" width="130" height="24" rx="4" fill="#C9B396"/>
        </g>
        <g transform="rotate(8 400 360)">
          <rect x="355" y="140" width="108" height="460" rx="50" fill="#8B6334"/>
          <rect x="372" y="160" width="22" height="420" rx="11" fill="#BD9154" opacity="0.65"/>
          <rect x="350" y="305" width="118" height="22" rx="4" fill="#E3D4BF"/>
        </g>
      </g>
    `,
  })
);

save(
  "lace-detail.svg",
  plateBase({
    id: "lace-detail",
    eyebrow: "UNDETECTABLE CONSTRUCTION · 0.03MM",
    title: "Ultra-Thin HD Lace",
    subtitle: "PRE-PLUCKED  ·  MICRO-KNOTS  ·  MELT-READY",
    bgA: "#F6F1EA",
    bgB: "#E6DDD1",
    inner: `
      <defs>
        <pattern id="hd-mesh" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="14" height="14" fill="none" stroke="#B6A38E" stroke-width="0.65" stroke-opacity="0.55"/>
        </pattern>
      </defs>
      <circle cx="300" cy="360" r="195" fill="url(#hd-mesh)"/>
      <circle cx="300" cy="360" r="195" fill="none" stroke="#A3855D" stroke-opacity="0.38" stroke-width="1.2"/>
      <circle cx="300" cy="360" r="138" fill="none" stroke="#A3855D" stroke-opacity="0.28" stroke-dasharray="4 6"/>
      <text x="300" y="346" text-anchor="middle" font-family="Georgia, serif" font-size="14" letter-spacing="4" fill="#6A5844">SWISS FILM</text>
      <text x="300" y="382" text-anchor="middle" font-family="Georgia, serif" font-size="38" fill="#181615">HD</text>
      <text x="300" y="414" text-anchor="middle" font-family="'Helvetica Neue', Arial, sans-serif" font-size="11" letter-spacing="2.8" fill="#7B6B58">TRANSPARENT LACE</text>
    `,
  })
);

console.log("Generated 8 editorial SVG plates in", outDir);

