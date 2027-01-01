(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";
  const VIEW_W = 560;
  const VIEW_H = 400;
  const PAD_X = 48;
  const PAD_Y = 38;
  const DEG_TO_RAD = Math.PI / 180;

  // Simplified geographic polygons in [lon, lat] for crisp, recognizable editorial maps.
  const COUNTRIES = {
    au: {
      enName: "AUSTRALIA",
      palette: {
        landLight: "#f6dfbe",
        landLight2: "#ecc594",
        strokeLight: "#b87a42",
        haloLight: "rgba(184, 122, 66, 0.16)",
        landDark: "#3e352d",
        landDark2: "#504031",
        strokeDark: "#d8a875",
        haloDark: "rgba(216, 168, 117, 0.14)",
      },
      polygons: [
        // Mainland Australia
        [
          [113.2, -26.0], [114.2, -21.8], [119.5, -20.0], [122.2, -17.9],
          [125.5, -14.2], [129.2, -14.8], [130.9, -12.4], [135.8, -12.1],
          [136.6, -15.3], [140.8, -17.5], [142.5, -10.8], [145.8, -16.9],
          [149.2, -21.1], [153.5, -28.0], [151.3, -33.9], [149.9, -37.5],
          [145.0, -38.4], [140.9, -37.9], [138.5, -35.0], [135.6, -34.7],
          [131.5, -31.8], [125.5, -33.0], [121.8, -33.9], [115.2, -34.3],
          [115.6, -31.9], [114.2, -28.5],
        ],
        // Tasmania
        [
          [144.8, -40.9], [148.3, -41.0], [147.9, -43.3], [145.8, -43.4],
          [144.7, -41.8],
        ],
      ],
      mountains: [
        { lon: 147.8, lat: -36.2, s: 1.0 },
        { lon: 131.2, lat: -25.3, s: 0.9 },
        { lon: 146.5, lat: -24.5, s: 0.78 },
      ],
      seaLabels: [
        { lon: 111.5, lat: -26.5, text: "Indian Ocean" },
        { lon: 156.2, lat: -23.0, text: "Coral Sea" },
        { lon: 156.0, lat: -37.5, text: "Tasman Sea" },
      ],
      waves: [
        { x: 64, y: 112 },
        { x: 465, y: 84 },
        { x: 486, y: 268 },
        { x: 112, y: 318 },
      ],
      labelOffsets: {
        "au-perth": { dx: 12, dy: 4, anchor: "start" },
        "au-regional": { dx: 12, dy: -6, anchor: "start" },
        "au-brisbane": { dx: 12, dy: 4, anchor: "start" },
        "au-sydney": { dx: 12, dy: 4, anchor: "start" },
        "au-melbourne": { dx: -12, dy: 4, anchor: "end" },
      },
    },
    ca: {
      enName: "CANADA",
      palette: {
        landLight: "#d9ead9",
        landLight2: "#bcd9c0",
        strokeLight: "#538662",
        haloLight: "rgba(83, 134, 98, 0.16)",
        landDark: "#243a31",
        landDark2: "#2f4a3f",
        strokeDark: "#7ec494",
        haloDark: "rgba(126, 196, 148, 0.14)",
      },
      polygons: [
        // Mainland Canada (including Hudson Bay indentation and Maritimes)
        [
          [-141.0, 69.5], [-133.0, 69.2], [-125.0, 70.0], [-115.0, 68.5],
          [-104.0, 68.0], [-95.5, 68.2], [-86.0, 66.5], [-89.0, 63.0],
          [-94.5, 58.8], [-86.5, 56.5], [-79.2, 51.5], [-77.5, 56.5],
          [-78.0, 62.5], [-66.5, 58.8], [-64.5, 60.2], [-56.0, 52.0],
          [-64.5, 49.5], [-60.0, 46.0], [-65.5, 43.5], [-67.5, 45.2],
          [-73.2, 45.0], [-75.2, 44.8], [-79.4, 43.4], [-82.8, 42.3],
          [-84.5, 46.5], [-92.0, 48.2], [-95.2, 49.0], [-104.0, 49.0],
          [-114.0, 49.0], [-123.2, 49.1], [-127.8, 51.2], [-130.5, 54.8],
          [-137.0, 58.6], [-141.0, 60.2],
        ],
        // Vancouver Island
        [
          [-128.0, 50.6], [-124.2, 49.2], [-123.4, 48.5], [-125.8, 49.1],
        ],
        // Newfoundland
        [
          [-59.2, 47.6], [-55.4, 51.6], [-52.7, 47.6], [-56.2, 46.9],
        ],
        // Baffin Island
        [
          [-86.0, 72.5], [-71.5, 71.0], [-62.0, 66.2], [-66.5, 62.2],
          [-74.5, 64.5], [-78.5, 68.5],
        ],
        // Victoria Island
        [
          [-118.0, 71.0], [-105.0, 72.0], [-102.5, 69.0], [-115.0, 69.2],
        ],
      ],
      mountains: [
        { lon: -116.8, lat: 52.8, s: 1.0 },
        { lon: -120.5, lat: 55.8, s: 0.9 },
        { lon: -112.5, lat: 50.8, s: 0.75 },
      ],
      seaLabels: [
        { lon: -86.0, lat: 59.8, text: "Hudson Bay" },
        { lon: -137.5, lat: 47.5, text: "Pacific" },
        { lon: -53.5, lat: 42.5, text: "Atlantic" },
      ],
      waves: [
        { x: 64, y: 298 },
        { x: 478, y: 120 },
        { x: 452, y: 318 },
      ],
      labelOffsets: {
        "ca-vancouver": { dx: -10, dy: 20, anchor: "start" },
        "ca-calgary": { dx: 12, dy: -8, anchor: "start" },
        "ca-toronto": { dx: -12, dy: 14, anchor: "end" },
        "ca-montreal": { dx: 12, dy: 4, anchor: "start" },
      },
    },
    jp: {
      enName: "JAPAN",
      palette: {
        landLight: "#fae1e4",
        landLight2: "#f3c7cf",
        strokeLight: "#b86475",
        haloLight: "rgba(184, 100, 117, 0.16)",
        landDark: "#3e2b33",
        landDark2: "#503540",
        strokeDark: "#e39aa8",
        haloDark: "rgba(227, 154, 168, 0.14)",
      },
      polygons: [
        // Hokkaido
        [
          [139.9, 41.6], [140.4, 42.6], [141.6, 45.4], [145.6, 43.4],
          [143.6, 42.0], [141.2, 42.1],
        ],
        // Honshu
        [
          [140.4, 41.2], [141.7, 40.3], [141.9, 38.5], [140.9, 37.0],
          [140.9, 35.8], [139.7, 35.0], [138.3, 34.7], [136.0, 33.6],
          [135.0, 34.4], [132.8, 34.2], [130.9, 33.9], [132.2, 35.4],
          [135.2, 35.7], [136.8, 37.2], [138.4, 37.5], [139.5, 38.9],
          [140.0, 40.3],
        ],
        // Shikoku
        [
          [132.4, 33.0], [133.2, 33.9], [134.7, 34.1], [134.2, 33.2],
          [132.8, 32.8],
        ],
        // Kyushu
        [
          [129.6, 33.0], [130.4, 33.9], [131.8, 33.3], [131.4, 31.3],
          [130.4, 31.2], [129.8, 32.2],
        ],
      ],
      mountains: [
        { lon: 138.7, lat: 35.35, s: 1.0 },
        { lon: 142.8, lat: 43.7, s: 0.8 },
      ],
      seaLabels: [
        { lon: 132.0, lat: 39.2, text: "East Sea" },
        { lon: 143.8, lat: 34.0, text: "Pacific Ocean" },
      ],
      waves: [
        { x: 112, y: 120 },
        { x: 102, y: 268 },
        { x: 434, y: 288 },
      ],
      labelOffsets: {
        "jp-sapporo": { dx: 12, dy: 4, anchor: "start" },
        "jp-tokyo": { dx: 12, dy: 4, anchor: "start" },
        "jp-osaka": { dx: -12, dy: -6, anchor: "end" },
        "jp-fukuoka": { dx: -12, dy: 4, anchor: "end" },
      },
    },
    nz: {
      enName: "NEW ZEALAND",
      palette: {
        landLight: "#d6ece3",
        landLight2: "#b2dbc9",
        strokeLight: "#3b8067",
        haloLight: "rgba(59, 128, 103, 0.16)",
        landDark: "#213933",
        landDark2: "#2c4b42",
        strokeDark: "#70c9a8",
        haloDark: "rgba(112, 201, 168, 0.14)",
      },
      polygons: [
        // North Island
        [
          [172.7, -34.5], [174.9, -36.4], [176.2, -37.7], [178.4, -37.7],
          [177.2, -39.4], [175.9, -41.2], [174.6, -41.3], [173.9, -39.3],
          [174.8, -38.1], [173.9, -36.1],
        ],
        // South Island
        [
          [172.6, -40.7], [174.3, -41.5], [173.5, -43.2], [172.8, -43.9],
          [171.2, -44.6], [170.5, -45.9], [168.4, -46.6], [166.5, -45.7],
          [167.9, -44.4], [170.5, -42.5], [171.6, -41.5],
        ],
        // Stewart Island
        [
          [167.5, -46.9], [168.2, -46.9], [168.0, -47.3], [167.5, -47.2],
        ],
      ],
      mountains: [
        { lon: 170.1, lat: -43.6, s: 1.0 },
        { lon: 175.6, lat: -39.3, s: 0.78 },
      ],
      seaLabels: [
        { lon: 168.0, lat: -39.0, text: "Tasman Sea" },
        { lon: 177.8, lat: -43.5, text: "South Pacific" },
      ],
      waves: [
        { x: 112, y: 146 },
        { x: 432, y: 158 },
        { x: 416, y: 318 },
      ],
      labelOffsets: {
        "nz-auckland": { dx: 12, dy: 4, anchor: "start" },
        "nz-wellington": { dx: 12, dy: 4, anchor: "start" },
        "nz-christchurch": { dx: 12, dy: 4, anchor: "start" },
        "nz-queenstown": { dx: -12, dy: -2, anchor: "end" },
      },
    },
    uk: {
      enName: "UNITED KINGDOM",
      palette: {
        landLight: "#dbe6f5",
        landLight2: "#bdd0eb",
        strokeLight: "#4c6fa1",
        haloLight: "rgba(76, 111, 161, 0.16)",
        landDark: "#243044",
        landDark2: "#30405b",
        strokeDark: "#8ab0e6",
        haloDark: "rgba(138, 176, 230, 0.14)",
      },
      polygons: [
        // Great Britain
        [
          [-5.0, 58.6], [-3.1, 58.6], [-1.8, 57.5], [-2.5, 56.1],
          [-1.2, 54.6], [0.2, 53.5], [1.7, 52.7], [1.4, 51.3],
          [-0.2, 50.8], [-2.2, 50.6], [-5.4, 50.1], [-4.8, 51.2],
          [-3.1, 51.5], [-4.8, 51.9], [-4.1, 53.2], [-3.0, 53.4],
          [-3.2, 54.8], [-4.8, 55.2], [-5.7, 56.8], [-5.6, 57.8],
        ],
        // Northern Ireland
        [
          [-7.6, 55.1], [-6.0, 55.1], [-5.5, 54.3], [-6.5, 54.1],
          [-7.9, 54.4],
        ],
      ],
      mountains: [
        { lon: -4.2, lat: 57.0, s: 0.9 },
        { lon: -3.8, lat: 52.6, s: 0.72 },
      ],
      seaLabels: [
        { lon: 2.2, lat: 55.8, text: "North Sea" },
        { lon: -6.5, lat: 51.9, text: "Celtic Sea" },
      ],
      waves: [
        { x: 108, y: 112 },
        { x: 432, y: 162 },
        { x: 438, y: 312 },
      ],
      labelOffsets: {
        "uk-edinburgh": { dx: 12, dy: 4, anchor: "start" },
        "uk-manchester": { dx: -12, dy: 4, anchor: "end" },
        "uk-london": { dx: 12, dy: -6, anchor: "start" },
        "uk-brighton": { dx: 12, dy: 12, anchor: "start" },
      },
    },
    de: {
      enName: "GERMANY",
      palette: {
        landLight: "#e8e3d5",
        landLight2: "#d6ccb4",
        strokeLight: "#7e7154",
        haloLight: "rgba(126, 113, 84, 0.16)",
        landDark: "#32302a",
        landDark2: "#423e35",
        strokeDark: "#c7b999",
        haloDark: "rgba(199, 185, 153, 0.14)",
      },
      polygons: [
        // Germany
        [
          [8.6, 54.9], [10.8, 54.4], [14.2, 53.9], [14.7, 51.8],
          [15.0, 51.1], [12.3, 50.2], [13.8, 48.6], [12.9, 47.6],
          [10.2, 47.4], [7.6, 47.6], [8.2, 49.0], [6.2, 49.5],
          [5.9, 51.2], [7.0, 52.3], [7.2, 53.7], [8.7, 53.9],
        ],
      ],
      mountains: [
        { lon: 11.1, lat: 47.9, s: 0.9 },
        { lon: 8.2, lat: 48.3, s: 0.72 },
      ],
      seaLabels: [
        { lon: 6.4, lat: 54.5, text: "North Sea" },
        { lon: 13.0, lat: 54.9, text: "Baltic Sea" },
      ],
      waves: [
        { x: 102, y: 92 },
        { x: 438, y: 92 },
      ],
      labelOffsets: {
        "de-hamburg": { dx: 12, dy: 4, anchor: "start" },
        "de-berlin": { dx: 12, dy: 4, anchor: "start" },
        "de-frankfurt": { dx: -12, dy: 4, anchor: "end" },
        "de-munich": { dx: 12, dy: 4, anchor: "start" },
      },
    },
    ie: {
      enName: "IRELAND",
      palette: {
        landLight: "#d5ebd0",
        landLight2: "#b0d9a7",
        strokeLight: "#448244",
        haloLight: "rgba(68, 130, 68, 0.16)",
        landDark: "#213825",
        landDark2: "#2d4b31",
        strokeDark: "#7fd17f",
        haloDark: "rgba(127, 209, 127, 0.14)",
      },
      polygons: [
        // Island of Ireland
        [
          [-8.2, 55.2], [-6.1, 55.2], [-5.5, 54.3], [-6.1, 53.3],
          [-6.4, 52.2], [-8.5, 51.7], [-10.1, 51.8], [-9.9, 52.8],
          [-9.1, 53.3], [-10.0, 54.1], [-8.5, 54.5],
        ],
      ],
      mountains: [
        { lon: -9.3, lat: 52.2, s: 0.85 },
        { lon: -7.5, lat: 53.9, s: 0.68 },
      ],
      seaLabels: [
        { lon: -10.8, lat: 53.9, text: "Atlantic" },
        { lon: -5.2, lat: 53.0, text: "Irish Sea" },
      ],
      waves: [
        { x: 96, y: 128 },
        { x: 454, y: 138 },
        { x: 446, y: 292 },
      ],
      labelOffsets: {
        "ie-dublin": { dx: 12, dy: 4, anchor: "start" },
        "ie-galway": { dx: -12, dy: 4, anchor: "end" },
        "ie-cork": { dx: 12, dy: 4, anchor: "start" },
      },
    },
    fr: {
      enName: "FRANCE",
      palette: {
        landLight: "#e3e0f5",
        landLight2: "#c7c0ea",
        strokeLight: "#655ca6",
        haloLight: "rgba(101, 92, 166, 0.16)",
        landDark: "#2d2a42",
        landDark2: "#3b3757",
        strokeDark: "#aba3e6",
        haloDark: "rgba(171, 163, 230, 0.14)",
      },
      polygons: [
        // Mainland France
        [
          [-1.5, 43.4], [-1.2, 46.2], [-4.6, 48.4], [-1.6, 48.7],
          [1.6, 50.9], [4.2, 50.1], [8.2, 49.0], [7.6, 47.6],
          [6.8, 45.8], [7.5, 43.8], [4.8, 43.4], [3.1, 42.5],
          [0.0, 42.7],
        ],
        // Corsica
        [
          [9.4, 42.9], [9.5, 41.4], [8.6, 42.1], [8.9, 42.8],
        ],
      ],
      mountains: [
        { lon: 6.4, lat: 45.1, s: 0.95 },
        { lon: 1.1, lat: 43.0, s: 0.8 },
      ],
      seaLabels: [
        { lon: -3.2, lat: 45.2, text: "Bay of Biscay" },
        { lon: 5.5, lat: 42.0, text: "Mediterranean" },
      ],
      waves: [
        { x: 92, y: 212 },
        { x: 118, y: 98 },
        { x: 422, y: 332 },
      ],
      labelOffsets: {
        "fr-paris": { dx: 12, dy: 4, anchor: "start" },
        "fr-bordeaux": { dx: -12, dy: 4, anchor: "end" },
        "fr-lyon": { dx: -12, dy: -2, anchor: "end" },
        "fr-nice": { dx: -12, dy: 12, anchor: "end" },
      },
    },
    es: {
      enName: "SPAIN",
      palette: {
        landLight: "#fae3cf",
        landLight2: "#f1c49f",
        strokeLight: "#b86b3a",
        haloLight: "rgba(184, 107, 58, 0.16)",
        landDark: "#3e2f26",
        landDark2: "#503b2e",
        strokeDark: "#e3a67b",
        haloDark: "rgba(227, 166, 123, 0.14)",
      },
      polygons: [
        // Mainland Spain
        [
          [-9.2, 42.9], [-7.5, 43.7], [-2.0, 43.4], [3.2, 42.4],
          [2.1, 41.3], [0.5, 40.6], [-0.2, 39.4], [-0.5, 37.8],
          [-2.2, 36.8], [-5.3, 36.0], [-7.4, 37.2], [-6.8, 39.0],
          [-6.7, 41.4], [-8.8, 41.9],
        ],
        // Balearic Islands (Mallorca & Menorca stylized)
        [
          [2.4, 39.6], [3.4, 39.8], [3.1, 39.3], [2.5, 39.4],
        ],
        [
          [3.8, 40.0], [4.3, 40.0], [4.1, 39.8], [3.8, 39.9],
        ],
      ],
      mountains: [
        { lon: -0.4, lat: 42.6, s: 0.85 },
        { lon: -3.4, lat: 37.1, s: 0.8 },
      ],
      seaLabels: [
        { lon: -8.6, lat: 39.8, text: "Atlantic" },
        { lon: 2.6, lat: 38.0, text: "Balearic Sea" },
      ],
      waves: [
        { x: 86, y: 120 },
        { x: 452, y: 248 },
        { x: 112, y: 318 },
      ],
      labelOffsets: {
        "es-madrid": { dx: 0, dy: -16, anchor: "middle" },
        "es-barcelona": { dx: -12, dy: -6, anchor: "end" },
        "es-valencia": { dx: -12, dy: 8, anchor: "end" },
        "es-seville": { dx: 12, dy: 4, anchor: "start" },
      },
    },
  };

  function svgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => el.setAttribute(k, String(attrs[k])));
    }
    return el;
  }

  function getCountryBounds(countryId) {
    const def = COUNTRIES[countryId];
    if (!def) return null;
    let minLon = Infinity;
    let maxLon = -Infinity;
    let minLat = Infinity;
    let maxLat = -Infinity;

    def.polygons.forEach((ring) => {
      ring.forEach(([lon, lat]) => {
        if (lon < minLon) minLon = lon;
        if (lon > maxLon) maxLon = lon;
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;
      });
    });

    const midLat = (minLat + maxLat) / 2;
    const cosLat = Math.max(0.25, Math.cos(midLat * DEG_TO_RAD));
    const spanX = (maxLon - minLon) * cosLat;
    const spanY = maxLat - minLat;
    const availW = VIEW_W - PAD_X * 2;
    const availH = VIEW_H - PAD_Y * 2;
    const scale = Math.min(availW / spanX, availH / spanY);
    const drawW = spanX * scale;
    const drawH = spanY * scale;
    const offsetX = (VIEW_W - drawW) / 2;
    const offsetY = (VIEW_H - drawH) / 2;

    return { minLon, maxLat, cosLat, scale, offsetX, offsetY };
  }

  function projectCountryPoint(countryId, lat, lon) {
    const b = getCountryBounds(countryId);
    if (!b) return null;
    return {
      x: b.offsetX + (lon - b.minLon) * b.cosLat * b.scale,
      y: b.offsetY + (b.maxLat - lat) * b.scale,
    };
  }

  function buildSmoothClosedPath(pts) {
    if (!pts || pts.length < 3) return "";
    const n = pts.length;
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const m0 = mid(pts[n - 1], pts[0]);
    let d = `M ${m0[0].toFixed(1)} ${m0[1].toFixed(1)}`;
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const next = pts[(i + 1) % n];
      const m = mid(p, next);
      d += ` Q ${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
    }
    return d + " Z";
  }

  function buildWavePath(x, y) {
    return `M ${x} ${y} q 8 -5 16 0 t 16 0`;
  }

  function estimatePillWidth(label) {
    let units = 0;
    for (const ch of String(label || "")) {
      units += /[\u3131-\uD79D]/.test(ch) ? 1.05 : 0.62;
    }
    return Math.round(units * 10.5 + 16);
  }

  function computeStageTransform(targetPt) {
    if (!targetPt) return "translate(0px, 0px) scale(1)";
    const zoom = 1.24;
    const rawTx = VIEW_W / 2 - targetPt.x * zoom;
    const rawTy = VIEW_H / 2 - targetPt.y * zoom;
    const minTx = VIEW_W - VIEW_W * zoom;
    const minTy = VIEW_H - VIEW_H * zoom;
    const tx = Math.max(minTx, Math.min(0, rawTx));
    const ty = Math.max(minTy, Math.min(0, rawTy));
    return `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${zoom})`;
  }

  function render(container, opts) {
    if (!container || !opts || !opts.country) return;
    const country = opts.country;
    const def = COUNTRIES[country.id];
    const regions = Array.isArray(opts.regions) ? opts.regions : [];
    const selectedId = opts.selectedRegionId || "all";
    const isDark = opts.theme === "dark";
    const onSelect = typeof opts.onSelectRegion === "function" ? opts.onSelectRegion : () => {};

    container.textContent = "";
    if (!def) return;

    const uid = `whm-${country.id}`;
    const oceanTop = isDark ? "#112238" : "#dceeff";
    const oceanBottom = isDark ? "#162d47" : "#edf6ff";
    const landTop = isDark ? def.palette.landDark : def.palette.landLight;
    const landBottom = isDark ? def.palette.landDark2 : def.palette.landLight2;
    const strokeColor = isDark ? def.palette.strokeDark : def.palette.strokeLight;
    const haloColor = isDark ? def.palette.haloDark : def.palette.haloLight;
    const mtnStroke = isDark ? "rgba(255,255,255,0.22)" : "rgba(15,23,42,0.18)";

    const svg = svgEl("svg", {
      class: "illust-map-svg",
      viewBox: `0 0 ${VIEW_W} ${VIEW_H}`,
      role: "img",
      "aria-label": `${country.name} 일러스트 지도`,
    });

    const defs = svgEl("defs");

    const oceanGrad = svgEl("linearGradient", { id: `${uid}-ocean`, x1: "0", y1: "0", x2: "0.4", y2: "1" });
    oceanGrad.appendChild(svgEl("stop", { offset: "0%", "stop-color": oceanTop }));
    oceanGrad.appendChild(svgEl("stop", { offset: "100%", "stop-color": oceanBottom }));
    defs.appendChild(oceanGrad);

    const landGrad = svgEl("linearGradient", { id: `${uid}-land`, x1: "0", y1: "0", x2: "1", y2: "1" });
    landGrad.appendChild(svgEl("stop", { offset: "0%", "stop-color": landTop }));
    landGrad.appendChild(svgEl("stop", { offset: "100%", "stop-color": landBottom }));
    defs.appendChild(landGrad);

    const shadow = svgEl("filter", { id: `${uid}-shadow`, x: "-10%", y: "-10%", width: "120%", height: "130%" });
    shadow.appendChild(svgEl("feDropShadow", {
      dx: "0",
      dy: "5",
      stdDeviation: "5",
      "flood-color": isDark ? "#020617" : "#334155",
      "flood-opacity": isDark ? "0.45" : "0.14",
    }));
    defs.appendChild(shadow);

    svg.appendChild(defs);

    // Layer 1: Ocean backdrop, subtle graticule & waves
    svg.appendChild(svgEl("rect", { width: VIEW_W, height: VIEW_H, fill: `url(#${uid}-ocean)` }));

    const grat = svgEl("g", { class: "illust-graticule" });
    [110, 200, 290].forEach((y) => {
      grat.appendChild(svgEl("line", { x1: 0, y1: y, x2: VIEW_W, y2: y }));
    });
    [140, 280, 420].forEach((x) => {
      grat.appendChild(svgEl("line", { x1: x, y1: 0, x2: x, y2: VIEW_H }));
    });
    svg.appendChild(grat);

    (def.waves || []).forEach((w) => {
      svg.appendChild(svgEl("path", { class: "illust-ocean-wave", d: buildWavePath(w.x, w.y) }));
    });

    // Layer 2: Zoomable map stage (halo, shadow, land, mountains, sea labels, interactive pins)
    const stage = svgEl("g", { class: "illust-map-stage" });

    const paths = def.polygons.map((ring) => {
      const pts = ring.map(([lon, lat]) => {
        const p = projectCountryPoint(country.id, lat, lon);
        return [p.x, p.y];
      });
      return buildSmoothClosedPath(pts);
    });

    // Soft coastal halo
    paths.forEach((d) => {
      stage.appendChild(svgEl("path", {
        d,
        fill: "none",
        stroke: haloColor,
        "stroke-width": "11",
        "stroke-linejoin": "round",
      }));
    });

    // Main landmasses with drop shadow
    const landGroup = svgEl("g", { filter: `url(#${uid}-shadow)` });
    paths.forEach((d) => {
      landGroup.appendChild(svgEl("path", {
        d,
        fill: `url(#${uid}-land)`,
        stroke: strokeColor,
        "stroke-width": "2",
        "stroke-linejoin": "round",
      }));
    });
    stage.appendChild(landGroup);

    // Subtle mountain motifs
    (def.mountains || []).forEach((m) => {
      const p = projectCountryPoint(country.id, m.lat, m.lon);
      if (!p) return;
      const s = 9 * (m.s || 1);
      stage.appendChild(svgEl("path", {
        d: `M ${(p.x - s).toFixed(1)} ${(p.y + s * 0.45).toFixed(1)} L ${p.x.toFixed(1)} ${(p.y - s * 0.65).toFixed(1)} L ${(p.x + s).toFixed(1)} ${(p.y + s * 0.45).toFixed(1)}`,
        fill: "none",
        stroke: mtnStroke,
        "stroke-width": "1.6",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
      }));
    });

    // Subtle sea captions
    (def.seaLabels || []).forEach((sl) => {
      const p = projectCountryPoint(country.id, sl.lat, sl.lon);
      if (!p) return;
      const x = Math.max(48, Math.min(VIEW_W - 48, p.x));
      const y = Math.max(28, Math.min(VIEW_H - 22, p.y));
      const txt = svgEl("text", {
        class: "illust-sea-label",
        x: x.toFixed(1),
        y: y.toFixed(1),
        "text-anchor": "middle",
      });
      txt.textContent = sl.text;
      stage.appendChild(txt);
    });

    // Interactive city pins (render non-active first, active on top)
    const selectedObj = regions.find((r) => r.id === selectedId) || null;
    const orderedRegions = regions
      .filter((r) => Array.isArray(r.coords) && r.coords.length === 2)
      .sort((a, b) => (a.id === selectedId ? 1 : b.id === selectedId ? -1 : 0));

    let selectedPt = null;

    orderedRegions.forEach((r) => {
      const pt = projectCountryPoint(country.id, r.coords[0], r.coords[1]);
      if (!pt) return;
      const isActive = r.id === selectedId;
      if (isActive) selectedPt = pt;

      const offset = (def.labelOffsets && def.labelOffsets[r.id]) || { dx: 12, dy: 4, anchor: "start" };
      const pinG = svgEl("g", {
        class: "illust-pin" + (isActive ? " active" : ""),
        role: "button",
        tabindex: "0",
        "aria-label": `${r.name} 선택`,
        "data-region-id": r.id,
      });

      if (isActive) {
        pinG.appendChild(svgEl("circle", {
          class: "illust-pin-pulse",
          cx: pt.x.toFixed(1),
          cy: pt.y.toFixed(1),
          r: "8",
        }));
      }

      // Larger invisible hit target for easy touch tapping
      pinG.appendChild(svgEl("circle", {
        cx: pt.x.toFixed(1),
        cy: pt.y.toFixed(1),
        r: "18",
        fill: "transparent",
      }));

      pinG.appendChild(svgEl("circle", {
        class: "illust-pin-dot",
        cx: pt.x.toFixed(1),
        cy: pt.y.toFixed(1),
        r: isActive ? "7.5" : "5.8",
      }));

      const pillW = estimatePillWidth(r.shortName);
      const pillH = 20;
      let pillX = pt.x + offset.dx;
      if (offset.anchor === "end") pillX -= pillW;
      else if (offset.anchor === "middle") pillX -= pillW / 2;
      const pillY = pt.y + offset.dy - 14;

      // Clamp pill cleanly inside viewBox
      pillX = Math.max(6, Math.min(VIEW_W - pillW - 6, pillX));
      const clampedY = Math.max(6, Math.min(VIEW_H - pillH - 6, pillY));

      pinG.appendChild(svgEl("rect", {
        class: "illust-pin-pill",
        x: pillX.toFixed(1),
        y: clampedY.toFixed(1),
        width: pillW,
        height: pillH,
        rx: "10",
      }));

      const labelText = svgEl("text", {
        class: "illust-pin-text",
        x: (pillX + pillW / 2).toFixed(1),
        y: (clampedY + 13.8).toFixed(1),
        "text-anchor": "middle",
      });
      labelText.textContent = r.shortName;
      pinG.appendChild(labelText);

      const trigger = () => onSelect(r.id);
      pinG.addEventListener("click", trigger);
      pinG.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          trigger();
        }
      });

      stage.appendChild(pinG);
    });

    stage.style.transform = computeStageTransform(selectedPt);
    svg.appendChild(stage);

    // Layer 3: Fixed overlays (top-left stamp & bottom-right compass rose)
    const stamp = svgEl("g", { class: "illust-stamp", transform: "translate(14, 14)" });
    stamp.appendChild(svgEl("rect", { class: "illust-stamp-bg", x: "0", y: "0", width: "136", height: "42", rx: "11" }));
    const stampTitle = svgEl("text", { class: "illust-stamp-title", x: "11", y: "19" });
    stampTitle.textContent = `${country.flag} ${country.name}`;
    const stampSub = svgEl("text", { class: "illust-stamp-sub", x: "11", y: "33" });
    stampSub.textContent = def.enName;
    stamp.appendChild(stampTitle);
    stamp.appendChild(stampSub);
    svg.appendChild(stamp);

    const compass = svgEl("g", { class: "illust-compass", transform: `translate(${VIEW_W - 34}, ${VIEW_H - 34})` });
    compass.appendChild(svgEl("circle", { cx: "0", cy: "0", r: "18", class: "illust-compass-ring" }));
    compass.appendChild(svgEl("path", { d: "M 0 -11 L 4 2 L 0 -1 L -4 2 Z", class: "illust-compass-north" }));
    compass.appendChild(svgEl("path", { d: "M 0 11 L 4 -2 L 0 1 L -4 -2 Z", class: "illust-compass-south" }));
    const nLabel = svgEl("text", { x: "0", y: "-12.5", "text-anchor": "middle", class: "illust-compass-label" });
    nLabel.textContent = "N";
    compass.appendChild(nLabel);
    svg.appendChild(compass);

    container.appendChild(svg);

    // Floating city info card in bottom-left when a city is selected
    if (selectedObj) {
      const card = document.createElement("div");
      card.className = "illust-map-card";

      const title = document.createElement("div");
      title.className = "illust-map-card-title";
      title.textContent = selectedObj.name;
      card.appendChild(title);

      if (selectedObj.rentRange) {
        const rent = document.createElement("div");
        rent.className = "illust-map-card-meta";
        rent.textContent = "주거비: " + selectedObj.rentRange;
        card.appendChild(rent);
      }

      if (selectedObj.transit) {
        const transit = document.createElement("div");
        transit.className = "illust-map-card-meta";
        transit.textContent = "교통: " + selectedObj.transit;
        card.appendChild(transit);
      }

      container.appendChild(card);
    }
  }

  function resetView(container) {
    if (!container) return;
    const stage = container.querySelector(".illust-map-stage");
    if (stage) {
      stage.style.transform = computeStageTransform(null);
    }
  }

  window.WH_MAPS = {
    VIEW_W,
    VIEW_H,
    COUNTRIES,
    getCountryBounds,
    projectCountryPoint,
    estimatePillWidth,
    render,
    resetView,
  };
})();
