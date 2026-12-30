// Pure HTML5 2D Canvas orthographic globe renderer for CCESTA Travel Recap (Cinema Engine v4).
// Features: Obsidian Gold, Pearl Coast and Natural Earth themes, subtle 35mm film grain, deep-space starfield,
// atmospheric rim glow, 3D arched flight ribbons + ground shadows, true forward-facing smooth steering
// for ALL ground/sea/air vehicles, IG Reels / 4:5 Feed Golden Safe Zone (y=336–1370), km/mi support,
// arrival pulse rings, and guaranteed zero-overlap moving avatar + rotation-aware city labels.

import { regionName, shortCity } from './globe-data.mjs?v=13';

export const LW = 1080;
export const LH = 1920;
const DEG = Math.PI / 180;
const KM_TO_MI = 0.621371;
const EARTH_CIRCUM_KM = 40075;
const GOLD_RGB = [239, 213, 160];
const ANTIQUE_GOLD_RGB = [132, 97, 45];
const FONT_STACK = 'Inter, "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", system-ui, sans-serif';

const cl = x => (x < 0 ? 0 : x > 1 ? 1 : x);
const sm = x => { const t = cl(x); return t * t * (3 - 2 * t); };
const ease = x => { const t = cl(x); return t * t * t * (10 + t * (-15 + 6 * t)); };
const blend = (a, b, t) => a + (b - a) * t;
const rgbMix = (a, b, t, alpha = 1) => {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return alpha >= 0.999 ? `rgb(${r},${g},${bl})` : `rgba(${r},${g},${bl},${alpha.toFixed(3)})`;
};

// Cached 256×256 subtle organic 35mm film-grain tile (allocated once, zero per-frame GC)
let _grainPattern = null;
function getGrainPattern(ctx) {
  if (_grainPattern) return _grainPattern;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const gctx = c.getContext('2d');
  const img = gctx.createImageData(256, 256);
  const d = img.data;
  let s = 918273645;
  for (let i = 0; i < d.length; i += 4) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const v = (s >>> 24);
    d[i] = v; d[i + 1] = v; d[i + 2] = v;
    d[i + 3] = 20;
  }
  gctx.putImageData(img, 0, 0);
  _grainPattern = ctx.createPattern(c, 'repeat');
  return _grainPattern;
}

// Cached two-tone antique-gold CC + espresso ESTA logo for Editorial Linen theme
let _darkLogoSrc = null, _darkLogoCanvas = null;
function getDarkLogo(logo) {
  if (!logo?.naturalWidth || typeof document === 'undefined') return logo;
  if (_darkLogoSrc === logo && _darkLogoCanvas) return _darkLogoCanvas;
  const c = document.createElement('canvas');
  c.width = logo.naturalWidth; c.height = logo.naturalHeight;
  const lctx = c.getContext('2d');
  lctx.drawImage(logo, 0, 0);
  lctx.globalCompositeOperation = 'source-atop';
  const splitX = Math.round(c.width * 0.347);
  lctx.fillStyle = '#84612d';
  lctx.fillRect(0, 0, splitX, c.height);
  lctx.fillStyle = '#22201f';
  lctx.fillRect(splitX, 0, c.width - splitX, c.height);
  _darkLogoSrc = logo; _darkLogoCanvas = c;
  return c;
}

// Deterministic deep-space starfield (165 stars; zero runtime allocations)
const STARS = (() => {
  let s = 20261223;
  const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const arr = [];
  for (let i = 0; i < 165; i++) {
    const bright = i < 16;
    arr.push({
      x: rnd() * LW,
      y: rnd() * LH,
      r: bright ? 1.7 + rnd() * 1.1 : 0.65 + rnd() * 1.1,
      a: bright ? 0.56 + rnd() * 0.34 : 0.18 + rnd() * 0.40,
      ph: rnd() * Math.PI * 2,
      sp: 0.9 + rnd() * 1.6,
      glow: bright
    });
  }
  return arr;
})();

function drawStars(ctx, time, cx, cy, R, fullScreen, isLight) {
  if (fullScreen || isLight) return;
  ctx.save();
  const r2 = (R - 2) * (R - 2);
  for (let i = 0; i < STARS.length; i++) {
    const st = STARS[i];
    const sx = (st.x + time * 1.8) % LW;
    const dx = sx - cx, dy = st.y - cy;
    if (dx * dx + dy * dy < r2) continue;
    const tw = 0.72 + 0.28 * Math.sin(time * st.sp + st.ph);
    const alpha = st.a * tw;
    if (st.glow) {
      const g = ctx.createRadialGradient(sx, st.y, 0, sx, st.y, st.r * 4.2);
      g.addColorStop(0, `rgba(255,250,238,${(alpha * 0.88).toFixed(3)})`);
      g.addColorStop(0.35, `rgba(225,228,242,${(alpha * 0.25).toFixed(3)})`);
      g.addColorStop(1, 'rgba(225,228,242,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(sx, st.y, st.r * 4.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = `rgba(248,246,240,${alpha.toFixed(3)})`;
    ctx.beginPath(); ctx.arc(sx, st.y, st.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function lonLatToUnit(lon, lat) {
  const lo = lon * DEG, la = lat * DEG, clat = Math.cos(la);
  return [clat * Math.cos(lo), clat * Math.sin(lo), Math.sin(la)];
}

function norm3(x, y, z) {
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
}

function blendUnit(a, b, t) {
  return norm3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
}

function axes(c) {
  let ex = -c[1], ey = c[0], ez = 0;
  const el = Math.hypot(ex, ey);
  if (el < 1e-6) { ex = 1; ey = 0; ez = 0; }
  else { ex /= el; ey /= el; }
  const nx = c[1] * ez - c[2] * ey;
  const ny = c[2] * ex - c[0] * ez;
  const nz = c[0] * ey - c[1] * ex;
  return [[ex, ey, ez], [nx, ny, nz]];
}

function decodeRing(enc, scale) {
  const n = enc.length >> 1;
  const xyz = new Float32Array(n * 3);
  const dist = new Float32Array(n + 1);
  let ix = 0, iy = 0, sx = 0, sy = 0, sz = 0, area = 0;
  let prevLon = 0, prevLat = 0, firstLon = 0, firstLat = 0;
  for (let i = 0; i < n; i++) {
    ix += enc[i * 2]; iy += enc[i * 2 + 1];
    const lon = ix / scale, lat = iy / scale;
    if (i === 0) { firstLon = lon; firstLat = lat; }
    else area += prevLon * lat - lon * prevLat;
    prevLon = lon; prevLat = lat;
    const lo = lon * DEG, la = lat * DEG, clat = Math.cos(la);
    const x = clat * Math.cos(lo), y = clat * Math.sin(lo), z = Math.sin(la);
    xyz[i * 3] = x; xyz[i * 3 + 1] = y; xyz[i * 3 + 2] = z;
    sx += x; sy += y; sz += z;
    if (i > 0) {
      dist[i] = dist[i - 1] + Math.hypot(x - xyz[i * 3 - 3], y - xyz[i * 3 - 2], z - xyz[i * 3 - 1]);
    }
  }
  area = Math.abs(area + prevLon * firstLat - firstLon * prevLat) * 0.5;
  if (n > 1) {
    dist[n] = dist[n - 1] + Math.hypot(xyz[0] - xyz[(n - 1) * 3], xyz[1] - xyz[(n - 1) * 3 + 1], xyz[2] - xyz[(n - 1) * 3 + 2]);
  }
  const bc = norm3(sx, sy, sz);
  let minDot = 1;
  for (let i = 0; i < n; i++) {
    const d = xyz[i * 3] * bc[0] + xyz[i * 3 + 1] * bc[1] + xyz[i * 3 + 2] * bc[2];
    if (d < minDot) minDot = d;
  }
  const rad = Math.acos(Math.max(-1, Math.min(1, minDot)));
  return { n, xyz, dist, total: dist[n], area, bc, rad, sinRad: Math.sin(rad) };
}

export function decodeWorld(raw) {
  const scale = raw.s || 100;
  const byCC = new Map();
  const all = [];
  for (const [cc, items] of Object.entries(raw.c)) {
    const polys = [];
    for (const it of items) {
      const list = Array.isArray(it[0]) ? it : [it];
      const rings = list.map(r => decodeRing(r, scale));
      const poly = { cc, outer: rings[0], rings };
      polys.push(poly);
      all.push(poly);
    }
    byCC.set(cc, polys);
  }
  return { names: raw.n || {}, byCC, all };
}

function ringVisible(ring, c, e, n, R, cx, cy) {
  const bc = ring.bc;
  const dc = bc[0] * c[0] + bc[1] * c[1] + bc[2] * c[2];
  if (dc < -ring.sinRad - 0.002 && ring.rad < Math.PI * 0.5) return 0;
  if (R > 900 && ring.rad < 0.85) {
    const px = cx + R * (bc[0] * e[0] + bc[1] * e[1] + bc[2] * e[2]);
    const py = cy - R * (bc[0] * n[0] + bc[1] * n[1] + bc[2] * n[2]);
    const pr = R * ring.sinRad + 8;
    if (px + pr < 0 || px - pr > LW || py + pr < 0 || py - pr > LH) return 0;
  }
  if (ring.rad < Math.PI * 0.5 && dc > ring.sinRad + 0.002) return 2;
  return 1;
}

function traceRingFill(ctx, ring, c, e, n, R, cx, cy, vis) {
  const { xyz, n: len } = ring;
  const ex = e[0], ey = e[1], ez = e[2];
  const nx = n[0], ny = n[1], nz = n[2];
  if (vis === 2) {
    for (let i = 0; i < len; i++) {
      const k = i * 3;
      const x = xyz[k], y = xyz[k + 1], z = xyz[k + 2];
      const sx = cx + R * (x * ex + y * ey + z * ez);
      const sy = cy - R * (x * nx + y * ny + z * nz);
      if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    return true;
  }

  const c0 = c[0], c1 = c[1], c2 = c[2];
  const pts = [];
  let anyFront = false;
  let px = xyz[(len - 1) * 3], py = xyz[(len - 1) * 3 + 1], pz = xyz[(len - 1) * 3 + 2];
  let pd = px * c0 + py * c1 + pz * c2;

  const limbPoint = (ax, ay, az, ad, bx, by, bz, bd) => {
    const t = ad / (ad - bd);
    const ix = ax + (bx - ax) * t, iy = ay + (by - ay) * t, iz = az + (bz - az) * t;
    const il = Math.hypot(ix, iy, iz) || 1;
    const ux = ix / il, uy = iy / il, uz = iz / il;
    const u = ux * ex + uy * ey + uz * ez;
    const v = -(ux * nx + uy * ny + uz * nz);
    return [cx + R * u, cy + R * v, Math.atan2(v, u)];
  };

  for (let i = 0; i < len; i++) {
    const k = i * 3;
    const x = xyz[k], y = xyz[k + 1], z = xyz[k + 2];
    const d = x * c0 + y * c1 + z * c2;
    if (d > 0) {
      anyFront = true;
      if (pd <= 0) {
        const lp = limbPoint(px, py, pz, pd, x, y, z, d);
        pts.push([lp[0], lp[1], 2, lp[2]]);
      }
      pts.push([cx + R * (x * ex + y * ey + z * ez), cy - R * (x * nx + y * ny + z * nz), 0, 0]);
    } else if (pd > 0) {
      const lp = limbPoint(px, py, pz, pd, x, y, z, d);
      pts.push([lp[0], lp[1], 1, lp[2]]);
    }
    px = x; py = y; pz = z; pd = d;
  }
  if (!anyFront || pts.length < 3) return false;

  const addArc = (a0, a1) => {
    let diff = a1 - a0;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const steps = Math.max(1, Math.min(28, Math.ceil(Math.abs(diff) / 0.14)));
    for (let s = 1; s < steps; s++) {
      const a = a0 + (diff * s) / steps;
      ctx.lineTo(cx + R * Math.cos(a), cy + R * Math.sin(a));
    }
  };

  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1], cur = pts[i];
    if (prev[2] === 1 && cur[2] === 2) addArc(prev[3], cur[3]);
    ctx.lineTo(cur[0], cur[1]);
  }
  if (pts[pts.length - 1][2] === 1 && pts[0][2] === 2) addArc(pts[pts.length - 1][3], pts[0][3]);
  ctx.closePath();
  return true;
}

function strokePolyline(ctx, xyz, count, c, e, n, R, cx, cy, closed = false) {
  const c0 = c[0], c1 = c[1], c2 = c[2];
  const ex = e[0], ey = e[1], ez = e[2];
  const nx = n[0], ny = n[1], nz = n[2];
  const total = closed ? count + 1 : count;
  let drawing = false;
  let px = 0, py = 0, pz = 0, pd = -1;
  for (let i = 0; i < total; i++) {
    const idx = (i === count ? 0 : i) * 3;
    const x = xyz[idx], y = xyz[idx + 1], z = xyz[idx + 2];
    const d = x * c0 + y * c1 + z * c2;
    if (d > 0.001) {
      if (!drawing && i > 0 && pd <= 0.001) {
        const t = (pd - 0.001) / (pd - d);
        const ix = px + (x - px) * t, iy = py + (y - py) * t, iz = pz + (z - pz) * t;
        const il = Math.hypot(ix, iy, iz) || 1;
        ctx.moveTo(cx + R * ((ix * ex + iy * ey + iz * ez) / il), cy - R * ((ix * nx + iy * ny + iz * nz) / il));
        drawing = true;
      }
      const sx = cx + R * (x * ex + y * ey + z * ez);
      const sy = cy - R * (x * nx + y * ny + z * nz);
      if (!drawing) { ctx.moveTo(sx, sy); drawing = true; }
      else ctx.lineTo(sx, sy);
    } else {
      if (drawing) {
        const t = (pd - 0.001) / (pd - d);
        const ix = px + (x - px) * t, iy = py + (y - py) * t, iz = pz + (z - pz) * t;
        const il = Math.hypot(ix, iy, iz) || 1;
        ctx.lineTo(cx + R * ((ix * ex + iy * ey + iz * ez) / il), cy - R * ((ix * nx + iy * ny + iz * nz) / il));
        drawing = false;
      }
    }
    px = x; py = y; pz = z; pd = d;
  }
}

function flightAlt(u, arc, mode) {
  if (mode !== 'flight') return 0;
  const peak = Math.min(0.11, Math.max(0.022, arc * 0.13));
  return Math.sin(Math.PI * cl(u)) * peak;
}

function strokeRoute3D(ctx, route, mode, pMax, c, e, n, R, cx, cy) {
  const { xyz, count, arc } = route;
  if (pMax <= 0.0005 || count < 2) return;
  const c0 = c[0], c1 = c[1], c2 = c[2];
  const ex = e[0], ey = e[1], ez = e[2];
  const nx = n[0], ny = n[1], nz = n[2];
  const lastFloat = cl(pMax) * (count - 1);
  const k = Math.min(count - 1, Math.floor(lastFloat));
  const frac = lastFloat - k;
  const totalPts = k + (frac > 1e-4 ? 2 : 1);
  let drawing = false;

  for (let i = 0; i < totalPts; i++) {
    let x, y, z, u;
    if (i <= k) {
      x = xyz[i * 3]; y = xyz[i * 3 + 1]; z = xyz[i * 3 + 2];
      u = i / (count - 1);
    } else {
      const a = k * 3, b = Math.min(count - 1, k + 1) * 3;
      const p = norm3(xyz[a] + (xyz[b] - xyz[a]) * frac, xyz[a + 1] + (xyz[b + 1] - xyz[a + 1]) * frac, xyz[a + 2] + (xyz[b + 2] - xyz[a + 2]) * frac);
      x = p[0]; y = p[1]; z = p[2];
      u = cl(pMax);
    }
    const h = flightAlt(u, arc, mode);
    const rad = 1 + h;
    const d = x * c0 + y * c1 + z * c2;
    const eu = (x * ex + y * ey + z * ez) * rad;
    const nv = (x * nx + y * ny + z * nz) * rad;
    const vis = d > 0.001 || (h > 0 && (eu * eu + nv * nv) > 1.002);
    if (vis) {
      const sx = cx + R * eu;
      const sy = cy - R * nv;
      if (!drawing) { ctx.moveTo(sx, sy); drawing = true; }
      else ctx.lineTo(sx, sy);
    } else {
      drawing = false;
    }
  }
}

function strokeRingRange(ctx, ring, d0, d1, c, e, n, R, cx, cy) {
  if (d1 <= d0) return;
  const { xyz, dist, n: len } = ring;
  const at = d => {
    let lo = 0, hi = len;
    while (lo + 1 < hi) { const mid = (lo + hi) >> 1; if (dist[mid] <= d) lo = mid; else hi = mid; }
    const span = dist[hi] - dist[lo] || 1;
    const t = (d - dist[lo]) / span;
    const a = lo * 3, b = (hi === len ? 0 : hi) * 3;
    return [xyz[a] + (xyz[b] - xyz[a]) * t, xyz[a + 1] + (xyz[b + 1] - xyz[a + 1]) * t, xyz[a + 2] + (xyz[b + 2] - xyz[a + 2]) * t, lo];
  };
  const s = at(d0), f = at(d1);
  const buf = [s[0], s[1], s[2]];
  for (let i = s[3] + 1; i <= f[3] && i < len; i++) {
    buf.push(xyz[i * 3], xyz[i * 3 + 1], xyz[i * 3 + 2]);
  }
  buf.push(f[0], f[1], f[2]);
  strokePolyline(ctx, buf, buf.length / 3, c, e, n, R, cx, cy, false);
}

function drawCountryHighlight(ctx, world, cc, lev, c, e, n, R, cx, cy, op, time, focus = true, isLight = false) {
  if (lev <= 0.001 || op <= 0.005) return;
  const polys = world.byCC.get(cc);
  if (!polys) return;

  const visPolys = [];
  ctx.beginPath();
  let any = false;
  for (const poly of polys) {
    const v = ringVisible(poly.outer, c, e, n, R, cx, cy);
    if (!v) continue;
    let drawn = false;
    for (const r of poly.rings) {
      if (traceRingFill(ctx, r, c, e, n, R, cx, cy, r === poly.outer ? v : 1)) drawn = true;
    }
    if (drawn) { any = true; visPolys.push(poly.outer); }
  }
  if (!any) return;

  // Clean luminous warm champagne-gold fill (zero muddy olive-brown!)
  ctx.fillStyle = isLight
    ? `rgba(209,172,102,${(0.28 * sm(lev) * op).toFixed(3)})`
    : `rgba(232,198,136,${(0.24 * sm(lev) * op).toFixed(3)})`;
  ctx.fill('evenodd');

  const col = isLight
    ? rgbMix([188, 166, 134], ANTIQUE_GOLD_RGB, 0.92 * op)
    : rgbMix([78, 72, 62], GOLD_RGB, 0.96 * op);
  ctx.strokeStyle = col;
  ctx.lineWidth = focus ? 2.5 : 1.25;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (const r of visPolys) {
    if (lev >= 0.999) strokePolyline(ctx, r.xyz, r.n, c, e, n, R, cx, cy, true);
    else strokeRingRange(ctx, r, 0, r.total * lev, c, e, n, R, cx, cy);
  }
  ctx.stroke();

  if (focus && lev >= 0.999) {
    let best = visPolys[0];
    for (let i = 1; i < visPolys.length; i++) if (visPolys[i].area > best.area) best = visPolys[i];
    const st = ((time / 2.0) + 0.15) % 1;
    const base = isLight ? ANTIQUE_GOLD_RGB : GOLD_RGB;
    const peak = isLight ? [250, 232, 186] : [255, 250, 228];
    for (let k = 0; k < 12; k++) {
      const fr = (st + k * 0.0045) % 1;
      const p0 = fr * best.total;
      const p1 = Math.min(best.total, p0 + 0.0048 * best.total);
      const b = Math.pow(Math.sin(Math.PI * (k + 0.5) / 12), 1.25);
      ctx.strokeStyle = rgbMix(base, peak, b * op);
      ctx.lineWidth = 2.2 + b * 2.2;
      ctx.beginPath();
      strokeRingRange(ctx, best, p0, p1, c, e, n, R, cx, cy);
      ctx.stroke();
    }
  }
}

export function greatCircleKm(a, b) {
  const u = lonLatToUnit(a[5], a[4]), v = lonLatToUnit(b[5], b[4]);
  const dot = Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]));
  return Math.acos(dot) * 6371.0088;
}

function makeRoutePoints(leg) {
  if (leg.trackPoints && leg.trackPoints.length >= 2) {
    const raw = leg.trackPoints.map(([lo, la]) => lonLatToUnit(lo, la));
    const d = [0];
    for (let i = 1; i < raw.length; i++) {
      d.push(d[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1], raw[i][2] - raw[i - 1][2]));
    }
    const total = d[d.length - 1] || 0.0001;
    const count = Math.max(96, Math.min(520, Math.round(total * 640)));
    const xyz = new Float32Array(count * 3);
    let j = 0;
    for (let i = 0; i < count; i++) {
      const target = (i / (count - 1)) * total;
      while (j < raw.length - 2 && d[j + 1] < target) j++;
      const t = (target - d[j]) / (d[j + 1] - d[j] || 1);
      const p = blendUnit(raw[j], raw[j + 1], t);
      xyz[i * 3] = p[0]; xyz[i * 3 + 1] = p[1]; xyz[i * 3 + 2] = p[2];
    }
    return { xyz, count, arc: total };
  }

  const u = lonLatToUnit(leg.a[5], leg.a[4]);
  const v = lonLatToUnit(leg.b[5], leg.b[4]);
  const dot = Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]));
  const ang = Math.acos(dot);
  const count = Math.max(84, Math.min(360, Math.round(ang * 260)));
  const xyz = new Float32Array(count * 3);
  const sa = Math.sin(ang);
  let antiPerp = null;
  if (sa < 1e-5 && dot < 0) {
    const ref = Math.abs(u[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    antiPerp = norm3(
      u[1] * ref[2] - u[2] * ref[1],
      u[2] * ref[0] - u[0] * ref[2],
      u[0] * ref[1] - u[1] * ref[0]
    );
  }
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    let p;
    if (i === count - 1) {
      p = v;
    } else if (antiPerp) {
      const a = t * Math.PI;
      p = norm3(u[0] * Math.cos(a) + antiPerp[0] * Math.sin(a), u[1] * Math.cos(a) + antiPerp[1] * Math.sin(a), u[2] * Math.cos(a) + antiPerp[2] * Math.sin(a));
    } else if (sa < 1e-5) {
      p = blendUnit(u, v, t);
    } else {
      const w0 = Math.sin((1 - t) * ang) / sa, w1 = Math.sin(t * ang) / sa;
      p = norm3(u[0] * w0 + v[0] * w1, u[1] * w0 + v[1] * w1, u[2] * w0 + v[2] * w1);
    }
    xyz[i * 3] = p[0]; xyz[i * 3 + 1] = p[1]; xyz[i * 3 + 2] = p[2];
  }
  return { xyz, count, arc: ang };
}

function sampleRoute(r, p) {
  const x = cl(p) * (r.count - 1);
  const j = Math.min(Math.floor(x), r.count - 2);
  const t = x - j;
  const a = j * 3, b = (j + 1) * 3;
  return norm3(
    r.xyz[a] + (r.xyz[b] - r.xyz[a]) * t,
    r.xyz[a + 1] + (r.xyz[b + 1] - r.xyz[a + 1]) * t,
    r.xyz[a + 2] + (r.xyz[b + 2] - r.xyz[a + 2]) * t
  );
}

export function buildTimeline(validLegs, pace = 'regular', config = {}) {
  if (!validLegs.length) return null;
  const paceMult = pace === 'fast' ? 0.72 : pace === 'slow' ? 1.25 : 1.0;
  const intro = config.intro ?? 0.55;
  const outro = config.outro ?? 2.85;
  const routes = validLegs.map(makeRoutePoints);
  const dts = validLegs.map((l, i) => {
    if (l.sec) return Math.round(l.sec * paceMult * 100) / 100;
    const base = l.mode === 'flight' ? (routes[i].arc > 0.7 ? 1.95 : 1.62) : 1.55;
    return Math.round(base * paceMult * 100) / 100;
  });
  const ts = [intro];
  const kmt = [0];
  for (let i = 0; i < validLegs.length; i++) {
    ts.push(ts[i] + dts[i]);
    kmt.push(kmt[i] + validLegs[i].km);
  }
  const totalSec = Math.round((ts[ts.length - 1] + outro) * 30) / 30;

  const radii = validLegs.map((l, i) => {
    if (l.midR) return l.midR;
    const a = routes[i].arc;
    if (l.mode === 'flight') {
      return a > 0.55
        ? Math.min(1300, Math.max(660, 240 / Math.max(a, 0.001)))
        : Math.min(3400, Math.max(1700, 290 / Math.max(a, 0.001)));
    }
    return Math.min(10500, Math.max(5200, 240 / Math.max(a, 0.001)));
  });

  const close = validLegs.map((l, i) => {
    if (l.endR) return l.endR;
    const cc = l.b[3];
    const tiny = ['HK', 'MO', 'SG', 'MV', 'MT', 'LU', 'MC', 'VA'].includes(cc);
    if (l.mode !== 'flight') return Math.max(6600, Math.min(13500, radii[i] * 1.28));
    if (tiny) return Math.max(9200, Math.min(15500, radii[i] * 2.8));
    return Math.max(4600, Math.min(7600, radii[i] * 1.75));
  });
  close[close.length - 1] = Math.min(5800, close[close.length - 1]);

  const ccs = [];
  const seen = new Set();
  for (const l of validLegs) {
    for (const cc of [l.a[3], l.b[3]]) {
      if (cc && !seen.has(cc)) { seen.add(cc); ccs.push(cc); }
    }
  }

  const counts = { flight: 0, bus: 0, train: 0, car: 0, ferry: 0 };
  for (const l of validLegs) counts[l.mode] = (counts[l.mode] || 0) + 1;

  const uniq = new Map();
  for (const l of validLegs) {
    uniq.set(l.a[0], lonLatToUnit(l.a[5], l.a[4]));
    uniq.set(l.b[0], lonLatToUnit(l.b[5], l.b[4]));
  }
  const uPts = [...uniq.values()];
  let bestDot = 2, pairA = uPts[0], pairB = uPts[0];
  for (let i = 0; i < uPts.length; i++) {
    for (let j = i + 1; j < uPts.length; j++) {
      const d = uPts[i][0] * uPts[j][0] + uPts[i][1] * uPts[j][1] + uPts[i][2] * uPts[j][2];
      if (d < bestDot) { bestDot = d; pairA = uPts[i]; pairB = uPts[j]; }
    }
  }
  let center;
  if (bestDot > -0.92 && bestDot < 1.5) {
    const mid = norm3(pairA[0] + pairB[0], pairA[1] + pairB[1], pairA[2] + pairB[2]);
    let sx = 0, sy = 0, sz = 0;
    for (const p of uPts) { sx += p[0]; sy += p[1]; sz += p[2]; }
    const avg = Math.hypot(sx, sy, sz) > 0.05 ? norm3(sx, sy, sz) : mid;
    center = blendUnit(mid, avg, 0.22);
  } else {
    let sx = 0, sy = 0, sz = 0;
    for (const p of uPts) { sx += p[0]; sy += p[1]; sz += p[2]; }
    center = Math.hypot(sx, sy, sz) > 0.05 ? norm3(sx, sy, sz) : uPts[0];
  }
  const endLon = config.endLon ?? (Math.atan2(center[1], center[0]) / DEG);
  const endLat = config.endLat ?? Math.max(-42, Math.min(48, Math.asin(Math.max(-1, Math.min(1, center[2]))) / DEG));

  const first = validLegs[0].a;
  const startVec = lonLatToUnit(first[5] - 7, Math.max(-45, Math.min(55, first[4] + 1.5)));

  return {
    legs: validLegs, routes, dts, ts, kmt,
    totalKm: kmt[kmt.length - 1],
    totalSec, intro, outro, radii, close, ccs, counts,
    startVec, endLon, endLat
  };
}

function legProgress(z, mode) {
  if (mode !== 'flight') {
    const f = cl((z - 0.05) / 0.78);
    return 0.78 * sm(f) + 0.22 * ease(f);
  }
  return ease((z - 0.06) / 0.72);
}

function cameraAt(tl, t) {
  const { ts, dts, routes, radii, close, legs, startVec, endLon, endLat } = tl;
  const N = routes.length;
  const r0 = sampleRoute(routes[0], 0);
  if (t < ts[0]) {
    const z = ts[0] > 0.01 ? ease(t / ts[0]) : 1;
    const R = Math.exp(blend(Math.log(820), Math.log(1280), z));
    const endCy = blend(0.515, 0.475, sm((1280 - 720) / 1150));
    return { c: blendUnit(startVec, r0, z), R, cyFrac: blend(0.512, endCy, z) };
  }
  if (t >= ts[N]) {
    const k = t - ts[N];
    const q = ease(k / 0.86);
    const target = lonLatToUnit(endLon - 4.0 * Math.max(0, k - 0.75), endLat);
    const lastPt = sampleRoute(routes[N - 1], 1);
    const lastCy = blend(0.515, 0.475, sm((close[N - 1] - 720) / 1150));
    return {
      c: blendUnit(lastPt, target, q),
      R: Math.exp(blend(Math.log(close[N - 1]), Math.log(414), q)),
      cyFrac: blend(lastCy, 0.328, q)
    };
  }
  let i = N - 1;
  for (let k = 0; k < N; k++) if (t < ts[k + 1]) { i = k; break; }
  const z = (t - ts[i]) / dts[i];
  const p = legProgress(z, legs[i].mode);
  const cur = sampleRoute(routes[i], p);
  const lead = sampleRoute(routes[i], Math.min(1, p + 0.06 * Math.sin(Math.PI * p)));
  const tracked = blendUnit(cur, lead, 0.45);
  const old = i ? sampleRoute(routes[i - 1], 1) : r0;
  const oldR = i ? close[i - 1] : 1280;
  const dest = sampleRoute(routes[i], 1);
  let c = blendUnit(old, tracked, ease(z / 0.20));
  c = blendUnit(c, dest, ease((z - 0.68) / 0.28));
  const q = ease(z / 0.34), m = ease((z - 0.38) / 0.56);
  const R = Math.exp(blend(blend(Math.log(oldR), Math.log(radii[i]), q), Math.log(close[i]), m));
  // Lush balanced framing inside IG Reels safe window (y=336..1450) with zero empty lower third
  const cyFrac = blend(0.515, 0.475, sm((R - 720) / 1150));
  return { c, R, cyFrac };
}

function projectPt(v, c, e, n, R, cx, cy, alt = 0) {
  const rad = 1 + alt;
  return [
    cx + R * rad * (v[0] * e[0] + v[1] * e[1] + v[2] * e[2]),
    cy - R * rad * (v[0] * n[0] + v[1] * n[1] + v[2] * n[2]),
    v[0] * c[0] + v[1] * c[1] + v[2] * c[2]
  ];
}

function traceRoundRect(ctx, x, y, w, h, r) {
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  const rad = Math.min(r, w / 2, h / 2);
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawFlag(ctx, flags, cc, x, y, w, h, alpha = 1, isLight = false) {
  if (!flags?.img || !flags.index) return false;
  const idx = flags.index.get((cc || '').toUpperCase());
  if (idx === undefined) return false;
  const col = idx % flags.cols, row = Math.floor(idx / flags.cols);
  const rad = Math.max(2, h * 0.13);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.beginPath();
  traceRoundRect(ctx, x, y, w, h, rad);
  ctx.save();
  ctx.clip();
  ctx.drawImage(flags.img, col * flags.w, row * flags.h, flags.w, flags.h, x, y, w, h);
  ctx.restore();
  if (isLight) {
    ctx.strokeStyle = 'rgba(32,41,49,0.16)';
    ctx.lineWidth = 1.25;
    ctx.stroke();
  }
  ctx.restore();
  return true;
}

function drawTracked(ctx, y, text, color, size = 44, tracking = 9, maxW = 900, isLight = false) {
  const chars = Array.from(text);
  if (!chars.length) return;
  let sz = size, tr = tracking;
  ctx.font = `600 ${sz}px ${FONT_STACK}`;
  const measure = () => chars.reduce((s, ch) => s + ctx.measureText(ch).width, 0) + tr * Math.max(0, chars.length - 1);
  while (measure() > maxW && sz > 24) {
    sz -= 1; tr = Math.max(2, tracking * (sz / size));
    ctx.font = `600 ${sz}px ${FONT_STACK}`;
  }
  const widths = chars.map(ch => ctx.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + tr * Math.max(0, chars.length - 1);
  let x = (LW - total) / 2;
  ctx.save();
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = isLight ? 'rgba(255,255,255,0.85)' : 'rgba(5,6,10,0.82)';
  ctx.shadowBlur = isLight ? 10 : 16;
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], x, y);
    x += widths[i] + tr;
  }
  ctx.restore();
}

function measurePlaceTag(ctx, flags, name, cc, size = 35) {
  ctx.font = `700 ${size}px ${FONT_STACK}`;
  const hasFlag = Boolean(flags?.index?.has((cc || '').toUpperCase()));
  const fw = hasFlag ? Math.round(size * 1.28) : 0;
  const fh = hasFlag ? Math.round(fw * 0.74) : 0;
  const gap = hasFlag ? 11 : 0;
  const tw = ctx.measureText(name).width;
  return { hasFlag, fw, fh, gap, totalW: fw + gap + tw, h: Math.max(fh, size * 1.15) };
}

function boxesOverlap(a, b) {
  return a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
}

// Guaranteed zero-overlap placement inside IG Reels safe box (y=396..1238, clear of HUD & right action bar)
function resolveTagBox(px, py, totalW, h, avoidBoxes, preferSide = 'below') {
  const halfW = totalW / 2, halfH = h / 2;
  const clampBox = (cx, cy) => {
    const x0 = Math.max(64, Math.min(LW - 118 - totalW, cx - halfW));
    const y0 = Math.max(396, Math.min(1238 - h, cy - halfH));
    return [x0, y0, x0 + totalW, y0 + h];
  };

  const cands = preferSide === 'right'
    ? [[px + halfW + 64, py + 18], [px + halfW + 108, py + 18], [px, py + 94], [px, py + 144], [px - halfW - 64, py + 18], [px - halfW - 108, py + 18], [px, py + 188], [px, py - 190]]
    : preferSide === 'left'
    ? [[px - halfW - 64, py + 18], [px - halfW - 108, py + 18], [px, py + 94], [px, py + 144], [px + halfW + 64, py + 18], [px + halfW + 108, py + 18], [px, py + 188], [px, py - 190]]
    : [[px, py + 94], [px, py + 144], [px, py + 184], [px + halfW + 76, py + 22], [px - halfW - 76, py + 22], [px + halfW + 116, py + 22], [px - halfW - 116, py + 22], [px, py - 190]];

  for (const [cx, cy] of cands) {
    const box = clampBox(cx, cy);
    if (!avoidBoxes.some(ab => boxesOverlap(box, ab))) return box;
  }

  let box = clampBox(px, py + 96);
  for (let step = 0; step < 8; step++) {
    const hit = avoidBoxes.find(ab => boxesOverlap(box, ab));
    if (!hit) break;
    const tryDown = clampBox(px, hit[3] + halfH + 14);
    if (!avoidBoxes.some(ab => boxesOverlap(tryDown, ab))) { box = tryDown; break; }
    const tryUp = clampBox(px, hit[1] - halfH - 14);
    if (!avoidBoxes.some(ab => boxesOverlap(tryUp, ab))) { box = tryUp; break; }
    box = tryDown;
  }
  return box;
}

function drawPlaceTagBox(ctx, flags, box, m, name, cc, alpha, size = 35, isLight = false) {
  const a = cl(alpha);
  if (a < 0.01) return;
  const [x0, y0] = box;
  const midX = x0 + m.totalW / 2, midY = y0 + m.h / 2;
  ctx.save();
  // Smooth elliptical contrast halo (fades cleanly to alpha 0 at all four edges, zero rectangular band)
  const rx = Math.max(m.totalW * 0.62, 68), ry = m.h * 0.5 + 22;
  ctx.save();
  ctx.translate(midX, midY);
  ctx.scale(rx, ry);
  const halo = ctx.createRadialGradient(0, 0, 0.12, 0, 0, 1);
  if (isLight) {
    halo.addColorStop(0, `rgba(255,255,255,${(0.72 * a).toFixed(3)})`);
    halo.addColorStop(1, 'rgba(255,255,255,0)');
  } else {
    halo.addColorStop(0, `rgba(6,8,13,${(0.68 * a).toFixed(3)})`);
    halo.addColorStop(1, 'rgba(6,8,13,0)');
  }
  ctx.fillStyle = halo;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();

  if (m.hasFlag) drawFlag(ctx, flags, cc, x0, midY - m.fh / 2, m.fw, m.fh, a, isLight);
  ctx.globalAlpha = a;
  ctx.font = `700 ${size}px ${FONT_STACK}`;
  ctx.fillStyle = isLight ? '#202931' : '#faf7f1';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = isLight ? 'rgba(255,255,255,0.85)' : 'rgba(5,6,10,0.95)';
  ctx.shadowBlur = isLight ? 8 : 14;
  ctx.fillText(name, x0 + m.fw + m.gap, midY + 1);
  ctx.restore();
}

function drawAvatar(ctx, avatar, x, y, size, alpha, isLight = false) {
  if (!avatar || alpha < 0.01) return;
  const r = size / 2;
  ctx.save();
  ctx.globalAlpha = cl(alpha);
  ctx.fillStyle = isLight ? 'rgba(132,97,45,0.92)' : 'rgba(239,213,160,0.94)';
  ctx.beginPath();
  ctx.moveTo(x - 8, y + r - 2);
  ctx.lineTo(x + 8, y + r - 2);
  ctx.lineTo(x, y + r + 10);
  ctx.closePath();
  ctx.fill();

  ctx.shadowColor = isLight ? 'rgba(32,41,49,0.28)' : 'rgba(0,0,0,0.62)';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = isLight ? '#ffffff' : '#151411';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.save();
  ctx.clip();
  ctx.drawImage(avatar, x - r, y - r, size, size);
  ctx.restore();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = isLight ? 'rgba(132,97,45,0.94)' : 'rgba(239,213,160,0.95)';
  ctx.stroke();
  ctx.restore();
}

function drawArrivalPulse(ctx, x, y, rp, isLight = false) {
  if (rp <= 0.005 || rp >= 1) return;
  ctx.save();
  const r1 = 8 + 42 * ease(rp);
  const a1 = (1 - sm(rp)) * (isLight ? 0.62 : 0.78);
  ctx.strokeStyle = isLight ? `rgba(132,97,45,${a1.toFixed(3)})` : `rgba(255,248,225,${a1.toFixed(3)})`;
  ctx.lineWidth = 2.6 * (1 - rp * 0.45);
  ctx.beginPath(); ctx.arc(x, y, r1, 0, Math.PI * 2); ctx.stroke();

  if (rp > 0.14) {
    const p2 = cl((rp - 0.14) / 0.86);
    const r2 = 6 + 28 * ease(p2);
    const a2 = (1 - sm(p2)) * 0.55;
    ctx.strokeStyle = isLight ? `rgba(176,136,68,${a2.toFixed(3)})` : `rgba(239,213,160,${a2.toFixed(3)})`;
    ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(x, y, r2, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

function formatModeSummary(counts, vlang) {
  const order = ['flight', 'bus', 'train', 'car', 'ferry'];
  const parts = [];
  for (const m of order) {
    const n = counts[m] || 0;
    if (!n) continue;
    if (vlang === 'zh-Hant') {
      const lbl = { flight: '班飛機', bus: '段巴士', train: '段火車', car: '段自駕', ferry: '段渡輪' }[m];
      parts.push(`${n} ${lbl}`);
    } else {
      const lbl = {
        flight: n === 1 ? 'FLIGHT' : 'FLIGHTS',
        bus: n === 1 ? 'BUS' : 'BUSES',
        train: n === 1 ? 'TRAIN' : 'TRAINS',
        car: n === 1 ? 'DRIVE' : 'DRIVES',
        ferry: n === 1 ? 'FERRY' : 'FERRIES'
      }[m];
      parts.push(`${n} ${lbl}`);
    }
  }
  return parts.join('  ·  ');
}

function convDist(km, unit) {
  return unit === 'mi' ? km * KM_TO_MI : km;
}

function fmtLegDist(km, unit = 'km') {
  const v = convDist(km, unit);
  if (v >= 1000) return `${(v / 1000).toFixed(1)}k`;
  return Math.round(v).toLocaleString('en');
}

// Draw big centered distance number with clean champagne-gold unit suffix (`8.4k km` / `128 km` / `5.2k mi`)
function drawDistWithUnit(ctx, cx, y, numStr, unitStr, numSize, unitSize, numColor, unitColor, alpha = 1) {
  ctx.save();
  ctx.globalAlpha *= cl(alpha);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = `700 ${numSize}px ${FONT_STACK}`;
  const nw = ctx.measureText(numStr).width;
  ctx.font = `500 ${unitSize}px ${FONT_STACK}`;
  const uw = ctx.measureText(' ' + unitStr).width;
  const x0 = cx - (nw + uw) / 2;
  ctx.font = `700 ${numSize}px ${FONT_STACK}`;
  ctx.fillStyle = numColor;
  ctx.fillText(numStr, x0, y);
  ctx.font = `500 ${unitSize}px ${FONT_STACK}`;
  ctx.fillStyle = unitColor;
  ctx.fillText(' ' + unitStr, x0 + nw, y + Math.round((numSize - unitSize) * 0.22));
  ctx.restore();
}

// Preview-only IG Reels / 4:5 Feed safe-zone guide overlay (never baked into exported video)
function drawSafeZoneOverlay(ctx, isLight = false, uiLang = 'en') {
  ctx.save();
  ctx.strokeStyle = isLight ? 'rgba(180, 32, 48, 0.72)' : 'rgba(255, 110, 120, 0.72)';
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 8]);
  // Top IG / 4:5 Feed crop line (y = 285)
  ctx.beginPath(); ctx.moveTo(0, 285); ctx.lineTo(LW, 285); ctx.stroke();
  // Bottom IG Reels UI overlay zone (y = 1480)
  ctx.fillStyle = isLight ? 'rgba(180, 32, 48, 0.12)' : 'rgba(255, 70, 90, 0.14)';
  ctx.fillRect(0, 1480, LW, LH - 1480);
  ctx.beginPath(); ctx.moveTo(0, 1480); ctx.lineTo(LW, 1480); ctx.stroke();
  // Right IG action buttons column
  ctx.fillStyle = isLight ? 'rgba(180, 32, 48, 0.10)' : 'rgba(255, 70, 90, 0.11)';
  ctx.fillRect(LW - 140, 1020, 140, 460);
  ctx.setLineDash([]);
  ctx.fillStyle = isLight ? 'rgba(165, 24, 42, 0.94)' : 'rgba(255, 168, 176, 0.94)';
  ctx.font = `600 22px ${FONT_STACK}`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  const topLbl = uiLang === 'zh-Hant' ? '4:5 貼文／IG 上方安全線' : '4:5 Feed / IG Top Safe Line';
  const botLbl = uiLang === 'zh-Hant' ? 'IG Reels 底部介面區（保留空白）' : 'IG Reels Bottom UI Zone (Keep Clear)';
  ctx.fillText(topLbl, 28, 294);
  ctx.fillText(botLbl, 28, 1496);
  ctx.restore();
}

export function renderGlobeFrame(canvas, ctx, tl, t, opts) {
  const {
    world, flags, sprites, logo, avatar, title,
    vlang = 'en',
    uiLang = vlang,
    theme = 'obsidian',
    unit = 'km',
    spriteStyle = 'ccesta',
    footerText = 'ccesta.thechrisxc.com',
    openingPunchline = '',
    showSafeGuide = false,
  } = opts;

  const isLight = theme === 'linen';
  const natural = theme === 'natural';
  const routeGold = '#E5BC60';
  const scale = canvas.width / LW;
  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, 0, 0);

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, 0, LH);
  if (isLight) {
    bg.addColorStop(0, '#ffffff');
    bg.addColorStop(0.5, '#f8faf9');
    bg.addColorStop(1, '#f9f9f6');
  } else {
    bg.addColorStop(0, '#06070b');
    bg.addColorStop(0.5, '#090b11');
    bg.addColorStop(1, '#0b0d14');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, LW, LH);

  if (!world || !tl) {
    ctx.fillStyle = isLight ? '#6b6052' : '#c8bba8';
    ctx.font = `400 34px ${FONT_STACK}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(vlang === 'zh-Hant' ? '選擇出發與抵達地點即可預覽' : 'Add a route to preview your globe', LW / 2, LH / 2);
    ctx.restore();
    return;
  }

  const { c, R, cyFrac } = cameraAt(tl, t);
  const [e, n] = axes(c);
  const cx = LW * 0.5, cy = LH * cyFrac;
  const fullScreen = R > Math.hypot(LW, LH) * 0.72;

  // 0. Starfield + atmospheric outer horizon glow
  drawStars(ctx, t, cx, cy, R, fullScreen, isLight);
  if (!fullScreen) {
    const atmo = ctx.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * 1.13);
    if (isLight) {
      atmo.addColorStop(0, 'rgba(87,134,171,0.18)');
      atmo.addColorStop(0.5, 'rgba(87,134,171,0.05)');
      atmo.addColorStop(1, 'rgba(87,134,171,0)');
    } else {
      atmo.addColorStop(0, 'rgba(226,220,206,0.15)');
      atmo.addColorStop(0.45, 'rgba(210,218,236,0.045)');
      atmo.addColorStop(1, 'rgba(0,0,0,0)');
    }
    ctx.fillStyle = atmo;
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.13, 0, Math.PI * 2); ctx.fill();
  }

  // 1. Globe ocean + land polygons (clipped inside sphere disk)
  ctx.save();
  let oceanColor = isLight ? '#f8faf9' : '#0b0e15';
  if (isLight) {
    oceanColor = ctx.createRadialGradient(cx - .28 * R, cy - .34 * R, 0, cx, cy, R);
    oceanColor.addColorStop(0, '#daeae9');
    oceanColor.addColorStop(.69, '#c2dbdf');
    oceanColor.addColorStop(1, '#abc6d2');
  }
  if (natural) {
    oceanColor = ctx.createRadialGradient(cx - R * .32, cy - R * .4, 0, cx, cy, R);
    oceanColor.addColorStop(0, '#128db2');
    oceanColor.addColorStop(.64, '#094b83');
    oceanColor.addColorStop(1, '#042452');
  }
  if (!fullScreen) {
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = oceanColor;
    ctx.fill();
    ctx.clip();
  } else {
    ctx.fillStyle = oceanColor;
    ctx.fillRect(0, 0, LW, LH);
  }

  if (natural) {
    const x=cx-R*.46,y=cy-R*.31;
    const glint=ctx.createRadialGradient(x,y,0,x,y,R*.31);
    glint.addColorStop(0,'rgba(234,253,255,.72)');
    glint.addColorStop(.36,'rgba(159,239,255,.28)');
    glint.addColorStop(1,'rgba(130,222,254,0)');
    ctx.fillStyle=glint;ctx.fillRect(0,0,LW,LH);
  }
  ctx.beginPath();
  for (const poly of world.all) {
    const v = ringVisible(poly.outer, c, e, n, R, cx, cy);
    if (!v) continue;
    for (const r of poly.rings) {
      traceRingFill(ctx, r, c, e, n, R, cx, cy, r === poly.outer ? v : 1);
    }
  }
  if (isLight) {
    ctx.save();
    ctx.shadowColor = 'rgba(35,83,100,.24)';
    ctx.shadowOffsetY = scale * 3;
    ctx.shadowBlur = scale * 8;
  }
  ctx.fillStyle = natural ? '#54875a' : isLight ? '#fffefb' : '#252933';
  ctx.fill('evenodd');
  if (isLight) ctx.restore();
  if (natural) {
    if (world.relief) {
      ctx.save();
      ctx.clip('evenodd');
      reliefMap(ctx,world.relief,c,e,n,cx,cy,R);
      ctx.restore();
    } else {
    // Illustrative washes anchored to the globe, not terrain data.
    ctx.save();
    ctx.clip('evenodd');
    for (const [lon, lat, spread, rgb] of EARTH_WASHES) {
      const [x, y, depth] = projectPt(lonLatToUnit(lon, lat), c, e, n, R, cx, cy);
      if (depth <= 0) continue;
      const r = R * spread;
      if (x + r < 0 || x - r > LW || y + r < 0 || y - r > LH) continue;
      const wash = ctx.createRadialGradient(x, y, 0, x, y, r);
      wash.addColorStop(0, 'rgb(' + rgb + ')');
      wash.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.globalAlpha = sm(depth / .45);
      ctx.fillStyle = wash;
      ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    ctx.globalAlpha = 1;
    drawLandTint(ctx, c, e, n, cx, cy, R);
    ctx.restore();
    }
  }
  ctx.strokeStyle = natural ? 'rgba(230,244,222,.26)' : isLight ? '#b5c7c9' : '#1a1d26';
  ctx.lineWidth = R > 2500 ? 1.25 : 0.9;
  ctx.lineJoin = 'round';
  ctx.stroke();

  if (natural) {
    drawSunlight(ctx, cx, cy, R);
  } else if (!fullScreen) {
    const sh = ctx.createRadialGradient(cx + R * 0.16, cy - R * 0.18, R * 0.05, cx, cy, R);
    if (isLight) {
      sh.addColorStop(0, 'rgba(255,255,255,0.22)');
      sh.addColorStop(0.62, 'rgba(255,255,255,0)');
      sh.addColorStop(1, 'rgba(64,102,119,0.20)');
    } else {
      sh.addColorStop(0, 'rgba(255,250,240,0.045)');
      sh.addColorStop(0.56, 'rgba(0,0,0,0)');
      sh.addColorStop(1, 'rgba(0,0,0,0.40)');
    }
    ctx.fillStyle = sh;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
  }

  const { ts, dts, legs, routes, kmt, ccs, counts, totalKm } = tl;
  const N = legs.length;
  let idx = -1;
  if (t >= ts[N]) idx = N;
  else if (t >= ts[0]) {
    for (let k = 0; k < N; k++) if (t < ts[k + 1]) { idx = k; break; }
  }

  const rimStroke = natural ? 'rgba(169,224,255,.39)' : isLight ? 'rgba(71,111,145,0.36)' : 'rgba(235,226,208,0.22)';

  // 2. End card phase (100% inside IG Reels Golden Safe Zone y=180..1385!)
  if (idx >= N) {
    const v = t - ts[N];
    const q = sm(v / 0.86);
    const op = blend(0.45, 0.82, q);
    for (const cc of ccs) drawCountryHighlight(ctx, world, cc, 1, c, e, n, R, cx, cy, op, v, false, isLight);

    // Subtle glowing gold dot on visited tiny territories (HK, SG, MV, etc.)
    const tinyDrawn = new Set();
    for (const lg of legs) {
      for (const st of [lg.a, lg.b]) {
        const cc = st[3];
        if (!cc || tinyDrawn.has(cc)) continue;
        const polys = world.byCC.get(cc);
        const maxA = polys ? Math.max(...polys.map(p => p.outer.area), 0) : 0;
        if (maxA < 0.25) {
          tinyDrawn.add(cc);
          const pt = projectPt(lonLatToUnit(st[5], st[4]), c, e, n, R, cx, cy);
          if (pt[2] > 0.02) {
            ctx.fillStyle = isLight ? `rgba(132,97,45,${(0.32 * op).toFixed(3)})` : `rgba(239,213,160,${(0.36 * op).toFixed(3)})`;
            ctx.beginPath(); ctx.arc(pt[0], pt[1], 11, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = isLight ? `rgba(132,97,45,${Math.min(1, op + 0.22).toFixed(3)})` : `rgba(239,213,160,${Math.min(1, op + 0.24).toFixed(3)})`;
            ctx.beginPath(); ctx.arc(pt[0], pt[1], 4.2, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
    }
    ctx.restore(); // end globe clip

    if (!fullScreen) {
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.strokeStyle = rimStroke; ctx.lineWidth = 1.8; ctx.stroke();
    }

    // 3D arched golden ribbons over the full-Earth summary
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = routeGold;
    ctx.lineWidth = 4.8;
    ctx.beginPath();
    for (let j = 0; j < N; j++) strokeRoute3D(ctx, routes[j], legs[j].mode, 1, c, e, n, R, cx, cy);
    ctx.stroke();

    // Smoothly fade out lingering avatar on end-card transition
    const avaOut = 1 - sm(v / 0.24);
    if (avatar && avaOut > 0.01) {
      const lp = projectPt(sampleRoute(routes[N - 1], 1), c, e, n, R, cx, cy);
      if (lp[2] > 0) drawAvatar(ctx, avatar, lp[0], Math.max(360, lp[1] - 104), 72, avaOut, isLight);
    }

    // Dynamic CCESTA End Card — lush balanced framing still 100% above IG Reels bottom UI (y=918..1432)
    const q2 = sm((v - 0.10) / 0.56);
    if (q2 > 0.005) {
      ctx.save();
      ctx.globalAlpha = q2;
      const baseRgb = natural ? '6,17,29' : isLight ? '253,253,250' : '8,10,15';
      const fade = ctx.createLinearGradient(0, 840, 0, 980);
      fade.addColorStop(0, `rgba(${baseRgb},0)`);
      fade.addColorStop(1, `rgba(${baseRgb},0.94)`);
      ctx.fillStyle = fade;
      ctx.fillRect(0, 840, LW, 140);
      ctx.fillStyle = `rgba(${baseRgb},0.94)`;
      ctx.fillRect(0, 980, LW, LH - 980);

      const useLogo = isLight ? getDarkLogo(logo) : logo;
      if (useLogo?.naturalWidth || useLogo?.width) {
        const lw = 154;
        const lh = Math.round(lw * ((useLogo.naturalHeight || useLogo.height) / (useLogo.naturalWidth || useLogo.width)));
        ctx.drawImage(useLogo, (LW - lw) / 2, 922, lw, lh);
      }

      const heading = (title || '').trim() || (vlang === 'zh-Hant' ? '2026 旅行回顧' : '2026 Recap');
      let tsz = 74;
      ctx.font = `600 ${tsz}px ${FONT_STACK}`;
      while (ctx.measureText(heading).width > 880 && tsz > 34) { tsz -= 2; ctx.font = `600 ${tsz}px ${FONT_STACK}`; }
      let dispHeading = heading;
      if (ctx.measureText(dispHeading).width > 880) {
        const chars = Array.from(dispHeading);
        while (chars.length > 4 && ctx.measureText(chars.join('') + '…').width > 880) chars.pop();
        dispHeading = chars.join('') + '…';
      }
      ctx.fillStyle = isLight ? '#202931' : '#fbf8ee';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(dispHeading, LW / 2, 1014, 900);

      const overflow = ccs.length > 24 ? ccs.length - 23 : 0;
      const shown = overflow ? [...ccs.slice(0, 23), '+' + overflow] : ccs.slice(0, 24);
      const maxPerRow = shown.length <= 10 ? shown.length : Math.ceil(shown.length / 2);
      const rows = shown.length <= 10 ? [shown] : [shown.slice(0, maxPerRow), shown.slice(maxPerRow)];
      const fw = rows.length === 1
        ? Math.min(56, Math.floor((780 - (maxPerRow - 1) * 16) / Math.max(1, maxPerRow)))
        : Math.min(46, Math.floor((780 - (maxPerRow - 1) * 12) / maxPerRow));
      const fh = Math.round(fw * 0.72);
      const gap = rows.length === 1 ? 16 : 12;
      const baseY = rows.length === 1 ? 1086 : 1070;
      rows.forEach((row, ri) => {
        const rw = row.length * fw + (row.length - 1) * gap;
        let fx = (LW - rw) / 2;
        const fy = baseY + ri * (fh + 10);
        for (const cc of row) {
          if (cc.startsWith('+')) {
            ctx.save();
            ctx.fillStyle = isLight ? 'rgba(132,97,45,0.14)' : 'rgba(239,213,160,0.16)';
            ctx.strokeStyle = isLight ? 'rgba(132,97,45,0.45)' : 'rgba(239,213,160,0.45)';
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            traceRoundRect(ctx, fx, fy, fw, fh, Math.max(3, fh * 0.14));
            ctx.fill(); ctx.stroke();
            ctx.fillStyle = isLight ? '#6f5023' : '#EFD5A0';
            ctx.font = `700 ${Math.max(14, Math.round(fh * 0.52))}px ${FONT_STACK}`;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(cc, fx + fw / 2, fy + fh / 2 + 1, fw - 4);
            ctx.restore();
          } else {
            drawFlag(ctx, flags, cc, fx, fy, fw, fh, 1, isLight);
          }
          fx += fw + gap;
        }
      });

      const divY = rows.length === 1 ? 1156 : 1172;
      ctx.strokeStyle = isLight ? 'rgba(132,97,45,0.24)' : 'rgba(239,213,160,0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(145, divY); ctx.lineTo(LW - 145, divY); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(492, divY + 26); ctx.lineTo(492, divY + 152); ctx.stroke();

      const q3 = ease((v - 0.16) / 0.78);
      const cNum = Math.max(1, Math.round(ccs.length * Math.min(1, q3 * 1.15)));
      const accentCol = isLight ? '#84612d' : '#EFD5A0';
      const inkCol = isLight ? '#202931' : '#fbf8ee';
      const mutedCol = isLight ? '#415267' : '#cfc3b0';

      ctx.fillStyle = accentCol;
      ctx.font = `700 84px ${FONT_STACK}`;
      ctx.fillText(String(q3 >= 0.99 ? ccs.length : cNum), 320, divY + 72);
      ctx.fillStyle = mutedCol;
      ctx.font = `600 20px ${FONT_STACK}`;
      ctx.fillText(vlang === 'zh-Hant' ? '國家／地區' : (ccs.length === 1 ? 'REGION' : 'REGIONS'), 320, divY + 134);

      const dispTot = Math.round(convDist(totalKm, unit) * q3).toLocaleString('en');
      let ksz = 80;
      ctx.font = `700 ${ksz}px ${FONT_STACK}`;
      while (ctx.measureText(dispTot + ' ' + unit).width > 395 && ksz > 48) { ksz -= 2; ctx.font = `700 ${ksz}px ${FONT_STACK}`; }
      drawDistWithUnit(ctx, 712, divY + 72, dispTot, unit, ksz, Math.round(ksz * 0.40), inkCol, accentCol, 1);

      const earthRatio = (totalKm / EARTH_CIRCUM_KM) * q3;
      const distSub = (totalKm / EARTH_CIRCUM_KM) >= 0.05
        ? (vlang === 'zh-Hant' ? `繞地球 ${earthRatio.toFixed(2)} 圈` : `${earthRatio.toFixed(2)}× AROUND THE EARTH`)
        : (vlang === 'zh-Hant' ? '總旅程距離' : 'TOTAL DISTANCE');
      ctx.textAlign = 'center';
      ctx.fillStyle = mutedCol;
      ctx.font = `600 20px ${FONT_STACK}`;
      ctx.fillText(distSub, 712, divY + 134);

      const summary = formatModeSummary(counts, vlang);
      ctx.fillStyle = isLight ? '#33455a' : '#dfd0b4';
      ctx.font = `500 24px ${FONT_STACK}`;
      ctx.fillText(summary, LW / 2, divY + 206, 820);

      if (footerText) {
        ctx.fillStyle = isLight ? '#84612d' : 'rgba(239,213,160,0.84)';
        ctx.font = `500 22px ${FONT_STACK}`;
        ctx.fillText(footerText, LW / 2, divY + 260, 820);
      }
      ctx.restore();
    }

    // Subtle organic 35mm film grain over dark obsidian frame
    if (!isLight) {
      const gp = getGrainPattern(ctx);
      if (gp) { ctx.save(); ctx.globalAlpha = 0.24; ctx.fillStyle = gp; ctx.fillRect(0, 0, LW, LH); ctx.restore(); }
    }
    if (showSafeGuide) drawSafeZoneOverlay(ctx, isLight, uiLang);
    ctx.restore();
    return;
  }

  // 3. Intro phase (crisp launch straight into journey; visible from frame 0)
  if (idx < 0) {
    const q = ts[0] > 0.05 ? 0.72 + 0.28 * sm(t / Math.min(0.40, ts[0])) : 1;
    const first = legs[0].a;
    drawCountryHighlight(ctx, world, first[3], q, c, e, n, R, cx, cy, 1, t, true, isLight);
    ctx.restore();
    if (!fullScreen) {
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.strokeStyle = rimStroke; ctx.lineWidth = 1.8; ctx.stroke();
    }
    const [x, y] = projectPt(sampleRoute(routes[0], 0), c, e, n, R, cx, cy);
    ctx.fillStyle = isLight ? '#84612d' : '#EFD5A0';
    ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
    drawArrivalPulse(ctx, x, y, cl(t / Math.max(0.22, ts[0])), isLight);

    const rName = regionName(first[3], vlang, world.names);
    const titleCol = isLight ? `rgba(32,41,49,${q.toFixed(3)})` : `rgba(246,242,233,${q.toFixed(3)})`;
    if (openingPunchline) {
      ctx.save();
      ctx.font = `600 58px ${FONT_STACK}`;
      ctx.fillStyle = isLight ? '#202931' : '#fbf8ee';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.shadowColor = isLight ? 'rgba(255,255,255,0.85)' : 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 18;
      ctx.fillText(openingPunchline, LW / 2, 336);
      ctx.restore();
    } else {
      drawTracked(ctx, 336, vlang === 'zh-Hant' ? rName : rName.toUpperCase(), titleCol, 44, vlang === 'zh-Hant' ? 12 : 9, 900, isLight);
    }

    const avaX = Math.max(72, Math.min(LW - 120, x));
    const avaY = Math.max(400, y - 72);
    const avoid = avatar ? [[avaX - 46, avaY - 46, avaX + 46, avaY + 54]] : [];
    const cityName = shortCity(first, vlang);
    const m = measurePlaceTag(ctx, flags, cityName, first[3], 35);
    const tagBox = resolveTagBox(x, y, m.totalW, m.h, avoid, 'below');
    drawPlaceTagBox(ctx, flags, tagBox, m, cityName, first[3], q, 35, isLight);
    drawAvatar(ctx, avatar, avaX, avaY, 72, q, isLight);

    if (!isLight) {
      const gp = getGrainPattern(ctx);
      if (gp) { ctx.save(); ctx.globalAlpha = 0.24; ctx.fillStyle = gp; ctx.fillRect(0, 0, LW, LH); ctx.restore(); }
    }
    if (showSafeGuide) drawSafeZoneOverlay(ctx, isLight, uiLang);
    ctx.restore();
    return;
  }

  // 4. Active leg phase
  const l = legs[idx];
  const z = (t - ts[idx]) / dts[idx];
  const p = legProgress(z, l.mode);
  const ac = l.a[3], bc = l.b[3];
  const ap = shortCity(l.a, vlang), bp = shortCity(l.b, vlang);
  const dep = 1 - sm((z - 0.14) / 0.26);
  const arr = sm((z - 0.30) / 0.26);

  // Softly keep previously visited countries lit
  const prevCC = new Set();
  for (let j = 0; j < idx; j++) { prevCC.add(legs[j].a[3]); prevCC.add(legs[j].b[3]); }
  prevCC.delete(ac); prevCC.delete(bc);
  for (const cc of prevCC) drawCountryHighlight(ctx, world, cc, 1, c, e, n, R, cx, cy, 0.30, t, false, isLight);

  if (ac !== bc) {
    drawCountryHighlight(ctx, world, ac, 1, c, e, n, R, cx, cy, 0.45 + 0.55 * dep, t, true, isLight);
    drawCountryHighlight(ctx, world, bc, cl((z - 0.58) / 0.26), c, e, n, R, cx, cy, 1, Math.max(0, t - ts[idx] - 0.80 * dts[idx]), true, isLight);
  } else {
    drawCountryHighlight(ctx, world, ac, 1, c, e, n, R, cx, cy, 1, t, true, isLight);
  }

  // Past ground tracks inside globe
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let j = 0; j < idx; j++) {
    if (legs[j].mode === 'flight') continue;
    ctx.strokeStyle = routeGold;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    strokePolyline(ctx, routes[j].xyz, routes[j].count, c, e, n, R, cx, cy, false);
    ctx.stroke();
  }
  ctx.restore(); // end globe clip

  if (!fullScreen) {
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.strokeStyle = rimStroke; ctx.lineWidth = 1.8; ctx.stroke();
  }

  // Past 3D arched flight ribbons
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let j = 0; j < idx; j++) {
    if (legs[j].mode !== 'flight') continue;
    ctx.strokeStyle = routeGold;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    strokeRoute3D(ctx, routes[j], 'flight', 1, c, e, n, R, cx, cy);
    ctx.stroke();
  }

  // Active route, single stroke
  if (p > 0.001) {
    ctx.strokeStyle = routeGold;
    ctx.lineWidth = 5;
    ctx.beginPath();
    strokeRoute3D(ctx, routes[idx], l.mode, p, c, e, n, R, cx, cy);
    ctx.stroke();
  }

  // Endpoint pins + crisp arrival pulse ring
  const pA = projectPt(sampleRoute(routes[idx], 0), c, e, n, R, cx, cy);
  const pB = projectPt(sampleRoute(routes[idx], 1), c, e, n, R, cx, cy);
  for (const [pt, q] of [[pA, Math.max(0.28, dep)], [pB, Math.max(0.28, arr)]]) {
    if (pt[2] > 0.001 && pt[0] > 0 && pt[0] < LW && pt[1] > 0 && pt[1] < LH) {
      ctx.fillStyle = isLight ? rgbMix([165, 148, 122], ANTIQUE_GOLD_RGB, q) : rgbMix([60, 56, 50], [255, 246, 222], q);
      ctx.beginPath(); ctx.arc(pt[0], pt[1], 5.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  const pulseP = cl((z - 0.72) / 0.28);
  if (pulseP > 0 && pB[2] > 0.001) drawArrivalPulse(ctx, pB[0], pB[1], pulseP, isLight);

  // Moving vehicle position + smoothed direction heading along actual road/flight curve
  const curPt = sampleRoute(routes[idx], p);
  const alt = flightAlt(p, routes[idx].arc, l.mode);
  const [gx, gy] = projectPt(curPt, c, e, n, R, cx, cy, 0);
  let [vx, vy] = projectPt(curPt, c, e, n, R, cx, cy, alt);
  const span = l.mode === 'flight' ? 0.045 : 0.065;
  const pPrev = Math.max(0, p - span), pNext = Math.min(1, p + span);
  const t0 = projectPt(sampleRoute(routes[idx], pPrev), c, e, n, R, cx, cy, flightAlt(pPrev, routes[idx].arc, l.mode));
  const t1 = projectPt(sampleRoute(routes[idx], pNext), c, e, n, R, cx, cy, flightAlt(pNext, routes[idx].arc, l.mode));
  const heading = Math.atan2(t1[1] - t0[1], t1[0] - t0[0]);

  // Determine forward horizontal facing for ground/sea vehicles (NEVER drive backwards or flip awkwardly on tiny city-entry turns!)
  const cosH = Math.cos(heading);
  const netDx = pB[0] - pA[0];
  const dLon = ((l.b[5] - l.a[5] + 540) % 360) - 180;
  const overallWest = Math.abs(netDx) > 42 ? (netDx < 0) : (Math.abs(dLon) > 0.01 ? (dLon < 0) : (netDx < 0));
  const goingLeft = l.mode !== 'flight' && (
    Math.abs(netDx) > 42 ? overallWest : (Math.abs(cosH) > 0.14 ? (cosH < 0) : overallWest)
  );

  const spriteKey = l.spriteKey || l.mode;
  const leftSpriteKey = spriteKey + 'L';
  const usePrebuiltLeft = goingLeft && spriteStyle === 'branded' && Boolean(sprites?.[leftSpriteKey]);
  const sprite = usePrebuiltLeft
    ? sprites[leftSpriteKey]
    : (sprites?.[spriteKey] || sprites?.[l.mode] || sprites?.flight);

  const liftPop = 0.88 + 0.19 * Math.sin(Math.PI * p);
  let vehW = 152, vehH = 104;
  let drawW = 160, drawH = 160;

  if (sprite) {
    if (spriteStyle === 'branded') {
      const baseLen = l.mode === 'train' ? 425 : l.mode === 'bus' ? 212 : 218;
      const targetLen = baseLen * (l.mode === 'flight' ? liftPop : (0.94 + 0.11 * Math.sin(Math.PI * p)));
      const aspect = (sprite.naturalWidth || sprite.width) / Math.max(1, sprite.naturalHeight || sprite.height);
      if (aspect >= 1) { drawW = targetLen; drawH = targetLen / aspect; }
      else { drawH = targetLen; drawW = targetLen * aspect; }
      vehW = l.mode === 'train' ? drawW * 0.84 : drawW * 0.72;
      vehH = l.mode === 'train' ? drawH * 0.56 : drawH * 0.68;
    } else {
      const baseSz = l.mode === 'train' ? 190 : l.mode === 'flight' ? 172 : l.mode === 'car' ? 152 : 168;
      drawW = drawH = baseSz * liftPop;
      if (l.mode === 'train') {
        drawW = 392 * liftPop;
        drawH = drawW * 112 / 432;
      }
      vehW = drawW * 0.74;
      vehH = drawH * 0.58;
    }
  }

  // Keep vehicle visible cleanly right up to landing
  const vehAlpha = sm(z / 0.08) * (1 - sm((z - 0.88) / 0.11));

  // Compute rotation angle for ground/sea vehicles (continuous, zero ±180° discontinuity on sharp GPX turns)
  let groundRot = 0;
  if (l.mode !== 'flight') {
    const isoAlpha = spriteStyle === 'branded' ? 24 * DEG : 0;
    const maxPitch = 34 * DEG;
    const slope = Math.atan2(Math.sin(heading), Math.abs(cosH) + 1e-4);
    const pitch = Math.max(-maxPitch, Math.min(maxPitch, (goingLeft ? -slope : slope) * 0.70));
    groundRot = goingLeft ? (pitch + isoAlpha) : (pitch - isoAlpha);
  }

  // Rest the express wheels just above the route, preserving its screen-space anchor.
  if (l.mode === 'train' && sprite) {
    groundRot = Math.max(-.85, Math.min(.85, Math.atan2((goingLeft ? -1 : 1)*Math.sin(heading),Math.abs(cosH))));
    vx += Math.sin(groundRot)*drawH*.36;
    vy -= Math.cos(groundRot)*drawH*.36;
  }

  // Moving avatar rides smoothly above the vehicle with rotation-aware clearance (never hits top title!)
  const avaSize = 72;
  const avaHalf = avaSize / 2;
  const avaX = Math.max(72, Math.min(LW - 120, vx));
  const effRot = l.mode === 'flight' ? heading : groundRot;
  const rotHalfW = Math.max(vehW * 0.5, Math.abs(Math.cos(effRot)) * (drawW * 0.48) + Math.abs(Math.sin(effRot)) * (drawH * 0.44));
  const rotHalfH = Math.max(vehH * 0.5, Math.abs(Math.sin(effRot)) * (drawW * 0.48) + Math.abs(Math.cos(effRot)) * (drawH * 0.44));
  const rotUp = Math.max(vehH * 0.54, rotHalfH);
  const avaLift = Math.max(58, rotUp) + avaHalf + 16;
  const avaY = Math.max(400, vy - avaLift);
  const avaAlpha = avatar ? 1 : 0;

  // Build rotation-aware collision-avoidance boxes for moving vehicle + moving avatar
  const avoidBoxes = [];
  if (vehAlpha > 0.04) {
    avoidBoxes.push([vx - rotHalfW - 14, vy - rotHalfH - 14, vx + rotHalfW + 14, vy + rotHalfH + 16]);
  }
  if (avaAlpha > 0.04) {
    avoidBoxes.push([avaX - avaHalf - 12, avaY - avaHalf - 12, avaX + avaHalf + 12, avaY + avaHalf + 22]);
  }

  const routeDx = pB[0] - pA[0], routeDy = pB[1] - pA[1];
  const routeLen = Math.hypot(routeDx, routeDy) || 1;
  const arrPrefer = (routeDy / routeLen) < -0.58 ? (routeDx >= 0 ? 'right' : 'left') : 'below';
  const depPrefer = (routeDy / routeLen) > 0.58 ? (routeDx >= 0 ? 'left' : 'right') : 'below';

  let boxA = null, boxB = null;
  const mA = measurePlaceTag(ctx, flags, ap, ac, 33);
  const mB = measurePlaceTag(ctx, flags, bp, bc, 36);
  const placedBoxes = [...avoidBoxes];

  if (pB[2] > 0.001 && arr > 0.01 && pB[0] > 30 && pB[0] < LW - 30 && pB[1] > 360 && pB[1] < 1265) {
    boxB = resolveTagBox(pB[0], pB[1], mB.totalW, mB.h, placedBoxes, arrPrefer);
    placedBoxes.push([boxB[0] - 8, boxB[1] - 8, boxB[2] + 8, boxB[3] + 8]);
  }
  if (pA[2] > 0.001 && dep > 0.01 && pA[0] > 30 && pA[0] < LW - 30 && pA[1] > 360 && pA[1] < 1265) {
    boxA = resolveTagBox(pA[0], pA[1], mA.totalW, mA.h, placedBoxes, depPrefer);
  }

  // Draw collision-free place labels
  if (boxA) drawPlaceTagBox(ctx, flags, boxA, mA, ap, ac, dep, 33, isLight);
  if (boxB) drawPlaceTagBox(ctx, flags, boxB, mB, bp, bc, arr, 36, isLight);

  // Draw ground shadow under flying plane (feathered radial gradient — Safari < 17.2 compatible, no ctx.filter blur)
  if (l.mode === 'flight' && alt > 0.004 && vehAlpha > 0.02) {
    ctx.save();
    ctx.globalAlpha = vehAlpha * Math.min(isLight ? 0.24 : 0.42, (isLight ? 0.12 : 0.18) + alt * 2.4);
    ctx.translate(gx, gy);
    ctx.rotate(heading);
    ctx.scale(1, 0.5);
    const sr = drawW * 0.34;
    const sg = ctx.createRadialGradient(0, 0, sr * 0.18, 0, 0, sr);
    if (isLight) {
      sg.addColorStop(0, 'rgba(60,48,32,0.72)');
      sg.addColorStop(0.6, 'rgba(60,48,32,0.30)');
      sg.addColorStop(1, 'rgba(60,48,32,0)');
    } else {
      sg.addColorStop(0, 'rgba(0,0,0,0.82)');
      sg.addColorStop(0.6, 'rgba(0,0,0,0.36)');
      sg.addColorStop(1, 'rgba(0,0,0,0)');
    }
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(0, 0, sr, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Draw hero moving vehicle (ALL modes face forward & steer smoothly along route!)
  if (sprite && vehAlpha > 0.005) {
    ctx.save();
    ctx.globalAlpha = vehAlpha;
    if (spriteStyle === 'branded' && !isLight) {
      // Gently harmonize high-chroma brand colors (neon green / bright yellow) into warm obsidian-gold atmosphere
      ctx.filter = 'saturate(0.84) contrast(1.03)';
    }
    ctx.translate(vx, vy);
    if (l.mode==='train') drawH=drawW*.4;
    if (l.mode === 'flight') {
      if (isLight) {
        ctx.shadowColor = 'rgba(24,58,79,.58)';
        ctx.shadowBlur = 7 * scale;
        ctx.shadowOffsetY = 2 * scale;
      }
      const noseOffset = Math.atan(.5*8/Math.sqrt(244));
      ctx.rotate(heading - noseOffset);
      ctx.drawImage(sprite, -drawW / 2, -drawH / 2, drawW, drawH);
    } else if (usePrebuiltLeft) {
      // Dedicated left-facing branded sprite (front windshield leads left + logos read left-to-right!)
      ctx.rotate(groundRot - (goingLeft ? -1 : 1)*Math.atan(.5*8/Math.sqrt(244)));
      ctx.drawImage(sprite, -drawW / 2, -drawH / 2, drawW, drawH);
    } else if (goingLeft) {
      // Mirror right-facing sprite horizontally so windshield/nose leads left, then steer cleanly
      ctx.rotate(groundRot - (goingLeft ? -1 : 1)*Math.atan(.5*8/Math.sqrt(244)));
      ctx.scale(-1, 1);
      ctx.drawImage(sprite, -drawW / 2, -drawH / 2, drawW, drawH);
    } else {
      ctx.rotate(groundRot - (goingLeft ? -1 : 1)*Math.atan(.5*8/Math.sqrt(244)));
      ctx.drawImage(sprite, -drawW / 2, -drawH / 2, drawW, drawH);
    }
    ctx.restore();
  }

  // Draw moving avatar cleanly above vehicle
  if (avatar && avaAlpha > 0.005) {
    drawAvatar(ctx, avatar, avaX, avaY, avaSize, avaAlpha, isLight);
  }


  // Top country / region header (or seamless opening punchline handoff on Leg 0!)
  const trk = vlang === 'zh-Hant' ? 12 : 9;
  const rnA = regionName(ac, vlang, world.names);
  const rnB = regionName(bc, vlang, world.names);
  const headRgb = isLight ? '32,41,49' : '246,242,233';
  if (openingPunchline && idx === 0 && z < 0.72) {
    const pOut = 1 - sm((z - 0.36) / 0.28);
    const destIn = sm((z - 0.50) / 0.22);
    if (pOut > 0.02) {
      ctx.save();
      ctx.globalAlpha = pOut;
      ctx.font = `600 58px ${FONT_STACK}`;
      ctx.fillStyle = isLight ? '#202931' : '#fbf8ee';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.shadowColor = isLight ? 'rgba(255,255,255,0.85)' : 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 18;
      ctx.fillText(openingPunchline, LW / 2, 336);
      ctx.restore();
    }
    if (destIn > 0.02) drawTracked(ctx, 336, vlang === 'zh-Hant' ? rnB : rnB.toUpperCase(), `rgba(${headRgb},${(destIn * 0.96).toFixed(3)})`, 44, trk, 900, isLight);
  } else if (ac === bc) {
    drawTracked(ctx, 336, vlang === 'zh-Hant' ? rnA : rnA.toUpperCase(), `rgba(${headRgb},0.96)`, 44, trk, 900, isLight);
  } else {
    const topOut = 1 - sm((z - 0.14) / 0.22);
    const topIn = sm((z - 0.34) / 0.24);
    if (topOut > 0.02) drawTracked(ctx, 336, vlang === 'zh-Hant' ? rnA : rnA.toUpperCase(), `rgba(${headRgb},${(topOut * 0.96).toFixed(3)})`, 44, trk, 900, isLight);
    if (topIn > 0.02) drawTracked(ctx, 336, vlang === 'zh-Hant' ? rnB : rnB.toUpperCase(), `rgba(${headRgb},${(topIn * 0.96).toFixed(3)})`, 44, trk, 900, isLight);
  }

  // Bottom HUD — lush balanced lower-third placement still 100% above IG Reels UI (y=1306..1438)!
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const kk = l.km * p;
  const holdingPrev = idx > 0 && p < 0.008;
  const dispKm = holdingPrev ? legs[idx - 1].km : Math.max(1, kk);
  const dispOp = holdingPrev ? (legs[idx - 1].operator || '').trim() : (l.operator || '').trim();
  const hudAlpha = holdingPrev ? (0.50 + 0.50 * (1 - sm(z / 0.09))) : Math.max(0.32, sm((z - 0.04) / 0.14));

  // Soft seamless elliptical halo behind HUD
  ctx.save();
  const hRgb = isLight ? '253,253,250' : '8,10,15';
  ctx.translate(LW / 2, 1372);
  ctx.scale(1.65, 0.78);
  const hudBg = ctx.createRadialGradient(0, 0, 24, 0, 0, 225);
  hudBg.addColorStop(0, `rgba(${hRgb},${isLight ? 0.52 : 0.46})`);
  hudBg.addColorStop(0.65, `rgba(${hRgb},${isLight ? 0.22 : 0.18})`);
  hudBg.addColorStop(1, `rgba(${hRgb},0)`);
  ctx.fillStyle = hudBg;
  ctx.beginPath(); ctx.arc(0, 0, 225, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  if (dispOp) {
    ctx.font = `500 28px ${FONT_STACK}`;
    ctx.fillStyle = isLight
      ? `rgba(32,47,63,${hudAlpha.toFixed(3)})`
      : `rgba(226,214,192,${hudAlpha.toFixed(3)})`;
    ctx.fillText(dispOp, LW / 2, 1306, 760);
  }

  const numStr = fmtLegDist(dispKm, unit);
  drawDistWithUnit(
    ctx, LW / 2, 1374, numStr, unit, 84, 34,
    isLight ? '#202931' : '#faf8f1',
    isLight ? '#84612d' : '#EFD5A0',
    hudAlpha
  );

  const runDist = Math.round(convDist(kmt[idx] + kk, unit)).toLocaleString('en');
  ctx.font = `500 27px ${FONT_STACK}`;
  ctx.fillStyle = isLight ? '#84612d' : '#EFD5A0';
  ctx.fillText(vlang === 'zh-Hant' ? `累計 ${runDist} ${unit}` : `${runDist} ${unit} total`, LW / 2, 1438);

  // Subtle organic 35mm film grain over dark obsidian frame
  if (!isLight) {
    const gp = getGrainPattern(ctx);
    if (gp) { ctx.save(); ctx.globalAlpha = 0.24; ctx.fillStyle = gp; ctx.fillRect(0, 0, LW, LH); ctx.restore(); }
  }
  if (showSafeGuide) drawSafeZoneOverlay(ctx, isLight, uiLang);

  ctx.restore();
}


// Longitude, latitude, radius as fraction of globe, RGB.
const EARTH_WASHES = [
  [114, 31, .23, '65,131,72'], [86, 30, .23, '175,145,106'],
  [15, 49, .27, '88,143,78'], [47, 52, .23, '126,150,81'],
  [10, 8, .29, '133,152,76'], [143, -6, .27, '42,114,64'],
  [-42, 75, .32, '213,225,225'], [0, -90, .44, '224,235,238'],
  [10, 23, .47, '216,179,117'], [42, 23, .39, '194,158,106'],
  [73, 39, .47, '193,157,105'], [101, 42, .33, '194,165,112'],
  [135, -25, .38, '189,139,91'], [20, -23, .3, '174,143,95'],
  [-110, 33, .34, '173,145,100'], [-61, -6, .49, '27,104,68'],
  [22, 0, .33, '40,100,68'], [109, 7, .44, '36,117,66'],
  [90, 65, .57, '80,125,87'], [-105, 60, .48, '88,121,103']
];

// A deterministic, globe-locked illustration, not satellite or elevation data.
// Sample a periodic 3-D field on the sphere, so coastlines and tint turn together.
let tintSurface, tintPixels, tintContext, tintField;
function drawLandTint(ctx, c, e, n, cx, cy, radius) {
  const w = 360, h = 640;
  if (!tintSurface) {
    tintSurface = document.createElement('canvas');
    tintSurface.width = w; tintSurface.height = h;
    tintContext = tintSurface.getContext('2d');
    tintPixels = tintContext.createImageData(w, h);
    tintField = new Float32Array(64 ** 3);
    let seed = 821;
    for (let i = 0; i < tintField.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      tintField[i] = seed / 2147483648 - 1;
    }
  }
  const pixels = tintPixels.data, step = LW / w, inv = 1 / radius;
  for (let j = 0; j < h; j++) {
    const y = (cy - (j + .5) * step) * inv;
    for (let i = 0; i < w; i++) {
      const x = ((i + .5) * step - cx) * inv, d = 1 - x*x - y*y;
      const k = (j*w+i)*4;
      if (d <= 0) { pixels[k+3] = 0; continue; }
      const z = Math.sqrt(d);
      const u = c[0]*z + e[0]*x + n[0]*y;
      const v = c[1]*z + e[1]*x + n[1]*y;
      const t = c[2]*z + n[2]*y;
      const f = noise3(u*24,v*24,t*24) + .62*noise3(u*73,v*73,t*73)
        + .40*noise3(u*175,v*175,t*175) + .23*noise3(u*349,v*349,t*349);
      pixels[k] = f > 0 ? 247 : 9;
      pixels[k+1] = f > 0 ? 224 : 54;
      pixels[k+2] = f > 0 ? 161 : 40;
      pixels[k+3] = Math.abs(f) * 49;
    }
  }
  tintContext.putImageData(tintPixels, 0, 0);
  ctx.drawImage(tintSurface, 0, 0, LW, LH);
}
function noise3(x,y,z) {
  const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z);
  x -= a; y -= b; z -= c;
  const l = a & 63, r = (a+1) & 63, u = (b&63)<<6, v = ((b+1)&63)<<6;
  const i = (c&63)<<12, j = ((c+1)&63)<<12, p = tintField;
  return (1-z)*((1-y)*((1-x)*p[i+u+l]+x*p[i+u+r])+y*((1-x)*p[i+v+l]+x*p[i+v+r]))
       + z*((1-y)*((1-x)*p[j+u+l]+x*p[j+u+r])+y*((1-x)*p[j+v+l]+x*p[j+v+r]));
}

// Camera-space sun from upper left. Bake the diffuse light, soft terminator
// and thin atmosphere once. The same normal field applies at every zoom.
let solarDisk;
function drawSunlight(ctx, cx, cy, R) {
  if (!solarDisk) {
    const size = 1024;
    solarDisk = document.createElement('canvas');
    solarDisk.width = solarDisk.height = size;
    const g = solarDisk.getContext('2d');
    const layer = g.createImageData(size, size), p = layer.data;
    for (let j = 0; j < size; j++) {
      const y = 1 - (2*j+1)/size;
      for (let i = 0; i < size; i++) {
        const x = (2*i+1)/size - 1;
        const z = Math.sqrt(Math.max(0, 1-x*x-y*y));
        const sun = -.778*x + .514*y + .36*z;
        const day = sm((sun+.18)/.48);
        const shade = .055 + .49*(1-day) + .18*(1-z) + .13*(1-sun)*day;
        const air = Math.pow(1-z, 6) * (.45 + .54*day);
        const glow = .095 * Math.max(0,sun)**6;
        const a = shade*(1-air-glow) + air + glow;
        const k = (j*size+i)*4;
        p[k]   = ( 3*shade*(1-air-glow) + 121*air + 255*glow)/a;
        p[k+1] = (28*shade*(1-air-glow) + 207*air + 249*glow)/a;
        p[k+2] = (65*shade*(1-air-glow) + 255*air + 224*glow)/a;
        p[k+3] = 255*a;
      }
    }
    g.putImageData(layer,0,0);
  }
  ctx.drawImage(solarDisk,cx-R,cy-R,2*R,2*R);
}

// Natural Earth HYP_50M_SR_W public-domain shaded relief, inverse orthographic projection.
let terrain, tile;
function reliefMap(ctx,img,c,e,n,cx,cy,R) {
  const W=img.naturalWidth,H=img.naturalHeight;
  if (!terrain) {
    const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;
    const g=tmp.getContext('2d');g.drawImage(img,0,0);
    terrain=g.getImageData(0,0,W,H).data;
    tile=document.createElement('canvas');
  }
  const scale=Math.min(1,ctx.canvas.width/LW);
  const w=Math.round(LW*scale),h=Math.round(LH*scale);
  if(tile.width!==w){tile.width=w;tile.height=h}
  const g=tile.getContext('2d'),frame=g.createImageData(w,h),p=frame.data;
  for(let j=Math.max(0,Math.floor((cy-R)*scale));j<Math.min(h,(cy+R)*scale);j++){
    const y=(cy-(j+.5)/scale)/R;
    for(let i=0;i<w;i++){
      const x=((i+.5)/scale-cx)/R,z2=1-x*x-y*y;
      if(z2<0)continue;
      const z=Math.sqrt(z2);
      const u=(.5+Math.atan2(x*e[1]+y*n[1]+z*c[1],x*e[0]+y*n[0]+z*c[0])/(2*Math.PI))*(W-1);
      const v=(.5-Math.asin(Math.min(1,Math.max(-1,x*e[2]+y*n[2]+z*c[2])))/Math.PI)*(H-1);
      const a=Math.min(W-2,u|0),b=Math.min(H-2,v|0),f=u-a,t=v-b;
      const k=4*(j*w+i),l=4*(b*W+a);
      for(let q=0;q<3;q++){
        const m=l+q,r=m+4*W;
        const val=(terrain[m]*(1-f)+terrain[m+4]*f)*(1-t)+(terrain[r]*(1-f)+terrain[r+4]*f)*t;
        p[k+q]=(val*1.39-(q===0?97:q===1?88:103))*(.74+.26*Math.max(0,-.778*x+.514*y+.36*z)**3);
      }
      p[k+3]=255;
    }
  }
  g.putImageData(frame,0,0);ctx.drawImage(tile,0,0,LW,LH);
}
