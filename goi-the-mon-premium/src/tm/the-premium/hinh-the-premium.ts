import { kep, motDomSang, type TuTheThe } from './nhip-the'

// Hình 3D chiếu lên mặt thẻ và bắt sáng theo tư thế hiện tại.
export type MonThe = 'toan' | 'ly' | 'hoa'
export type BienThe = 'holo' | 'metal' | 'pearl'
export type ViTri = { x: number; y: number }
export interface TinhHieuUng {
  mon: MonThe
  bienThe: BienThe
  cuongDo: number
}

type Diem2D = [number, number]
type Diem3D = [number, number, number]
type DiemChieu = [number, number, number, number]
type PhepChieu = (diem: Diem3D) => DiemChieu

const palettes = {
  toan: { h: 39, deep: "#48230c", mid: "#cb7331", light: "#ffd789", pale: "#fff1b5" },
  ly: { h: 200, deep: "#102c70", mid: "#337bea", light: "#8ee8ff", pale: "#e5f9ff" },
  hoa: { h: 158, deep: "#073c37", mid: "#2ab38c", light: "#88f3c4", pale: "#e8fff2" }
};

type BangMau = (typeof palettes)[MonThe]
const tau = Math.PI * 2

export function taoTrinhVe(ctx: CanvasRenderingContext2D) {
  const toaDo: ViTri = { x: 0, y: 0 }
  let chatLieu: BienThe = 'holo'
  let anh = .86

  function stroke(points: Diem2D[], color: string | CanvasGradient, weight: number) {
    ctx.beginPath();
    points.forEach(([x, y], index) => {
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke();
  }

  function ellipse(x: number, y: number, rx: number, ry: number, color: string, weight: number, rotation = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rotation, 0, tau);
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke();
  }

  function glow(x: number, y: number, radius: number, color: string, opacity: number) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, "transparent");
    ctx.save();
    ctx.globalAlpha *= opacity;
    ctx.fillStyle = gradient;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    ctx.restore();
  }

  function spark(x: number, y: number, radius: number, color: string, opacity = 1) {
    ctx.save();
    ctx.globalAlpha *= opacity;
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, -radius);
    ctx.quadraticCurveTo(radius * .11, -radius * .13, radius * .73, 0);
    ctx.quadraticCurveTo(radius * .1, radius * .09, 0, radius);
    ctx.quadraticCurveTo(-radius * .11, radius * .14, -radius * .73, 0);
    ctx.quadraticCurveTo(-radius * .1, -radius * .12, 0, -radius);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  function createProjection(x: number, y: number, scale: number, pitch: number, yaw: number): PhepChieu {
    const sinX = Math.sin(pitch);
    const cosX = Math.cos(pitch);
    const sinY = Math.sin(yaw);
    const cosY = Math.cos(yaw);
    return ([a, b, c]) => {
      const side = a * cosY - c * sinY;
      const depth = a * sinY + c * cosY;
      const vertical = b * cosX - depth * sinX;
      const z = b * sinX + depth * cosX;
      const distance = 3.9 / (3.9 - z);
      return [x + side * scale * distance, y + vertical * scale * distance, z, distance];
    };
  }

  function mixPoint(a: DiemChieu, b: DiemChieu, t: number): Diem2D {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  }

  // Platonic solid, with the visible triangles sorted by depth.
  const phi = (1 + Math.sqrt(5)) / 2;
  const vertices: Diem3D[] = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
  ].map(vertex => vertex.map(value => value / Math.hypot(1, phi)) as Diem3D);
  const facets = [
    [0,11,5], [0,5,1], [0,1,7], [0,7,10], [0,10,11], [1,5,9], [5,11,4], [11,10,2], [10,7,6], [7,1,8],
    [3,9,4], [3,4,2], [3,2,6], [3,6,8], [3,8,9], [4,9,5], [2,4,11], [6,2,10], [8,6,7], [9,8,1]
  ];

  function drawCrystal(project: PhepChieu, palette: BangMau, size: number, tuThe: TuTheThe) {
    const points = vertices.map(project);
    const benTrai = Math.min(...points.map(point => point[0]));
    const chieuNgang = Math.max(...points.map(point => point[0])) - benTrai;
    const anhCanh = (x: number) => motDomSang(tuThe.vet, (x - benTrai) / chieuNgang, .27) * tuThe.sang * anh;
    const faces = facets.map(([i, j, k], index) => {
      const [a, b, c] = [points[i], points[j], points[k]];
      return { a, b, c, index, z: (a[2] + b[2] + c[2]) / 3 };
    });
    faces.sort((a, b) => a.z - b.z);
    faces.forEach(({ a, b, c, index, z }) => {
      const hue = palette.h + 12 * Math.sin(index * .88 + toaDo.x * 2) + 46 * toaDo.x * anh;
      const loe = anhCanh((a[0] + b[0] + c[0]) / 3);
      const light = 27 + z * 19 + 15 * (1 + Math.sin(index * 2.31)) + loe * 18;
      const gradient = ctx.createLinearGradient(a[0], a[1], c[0], c[1]);
      gradient.addColorStop(0, "hsl(" + hue + " 88% " + light + "% / .97)");
      gradient.addColorStop(.24, "hsl(" + (hue - 9) + " 73% " + (light * .83) + "% / .88)");
      gradient.addColorStop(.68, "hsl(" + (hue + 10) + " 58% " + (light * .54) + "% / .93)");
      gradient.addColorStop(1, "hsl(" + (hue - 7) + " 76% 19% / .9)");
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.lineTo(c[0], c[1]);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.strokeStyle = z > .25 ? palette.light + "9c" : palette.mid + "50";
      ctx.lineWidth = Math.max(.4, size * .009);
      ctx.stroke();
      if (z > .08 && loe > .05) {
        ctx.save();
        ctx.globalAlpha = loe;
        ctx.strokeStyle = palette.pale;
        ctx.lineWidth = size * .018;
        ctx.stroke();
        ctx.restore();
      }
      // A second polished line placed within each visible cut face.
      if (z > .22) {
        const [refletX, refletY] = mixPoint(b, c, .74);
        const reflet = ctx.createLinearGradient(a[0], a[1], refletX, refletY);
        reflet.addColorStop(0, "#fff7d160");
        reflet.addColorStop(.42, "#90def639");
        reflet.addColorStop(1, "#fff0");
        stroke([mixPoint(a, b, .16), [refletX, refletY], mixPoint(a, c, .53)], reflet, Math.max(.35, size * .007));
      }
    });
    points.forEach(([x, y, z], index) => {
      if (z > .38 && index % 2 === 0) {
        const loe = anhCanh(x);
        if (loe > .08) glow(x, y, size * .15, palette.light, loe * .64);
        spark(x, y, size * (.062 + .19 * loe) * anh, palette.pale, .88);
      }
    });
  }

  const magnetCurve = Array.from({ length: 37 }, (_, index): Diem3D => {
    const angle = (index / 36) * Math.PI;
    return [Math.cos(angle) * .64, Math.sin(angle) * .63 - .27, .02];
  });
  const fieldCurves = Array.from({ length: 9 }, (_, index) => {
    const spread = index / 8;
    return Array.from({ length: 39 }, (_, step): Diem3D => {
      const angle = (step / 38) * Math.PI;
      return [Math.cos(angle) * (.63 + .03 * spread), -.36 - Math.sin(angle) * (.21 + .60 * spread), Math.sin(angle) * (spread - .47) * .76];
    });
  });

  function drawMagnet(project: PhepChieu, palette: BangMau, size: number, tuThe: TuTheThe) {
    fieldCurves.forEach((curve, index) => {
      const path: Diem2D[] = curve.map(point => {
        const [x, y] = project(point);
        return [x, y];
      });
      stroke(path, palette.light + (index % 2 === 0 ? "6a" : "3a"), Math.max(.55, size * .012));
      if (index % 2 === 0) {
        const particleAt = (index * 7 + Math.round(toaDo.x * 7) + path.length) % path.length;
        const [x, y] = path[particleAt];
        spark(x, y, size * .024 * anh, palette.pale, .77);
        const loe = tuThe.sang * anh;
        if (loe > .08) {
          const vet = kep(tuThe.vet * 1.1 - index * .012);
          const viTri = vet * (path.length - 1);
          const dau = Math.floor(viTri);
          const [aX, aY] = path[dau];
          const [bX, bY] = path[Math.min(dau + 1, path.length - 1)];
          const t = viTri - dau;
          const xDau = aX + (bX - aX) * t;
          const yDau = aY + (bY - aY) * t;
          const duoi = path.slice(Math.max(0, dau - 7), dau + 1);
          duoi.push([xDau, yDau]);
          ctx.save();
          ctx.globalAlpha = loe;
          ctx.lineCap = "round";
          stroke(duoi, palette.light, size * .033);
          stroke(duoi, palette.pale, size * .014);
          glow(xDau, yDau, size * .12, palette.light, .56);
          spark(xDau, yDau, size * .062, palette.pale);
          ctx.restore();
        }
      }
    });
    const body: Diem3D[] = [[.64, -.51, .02], ...magnetCurve, [-.64, -.51, .02]];
    const outline = body.map(project);
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    stroke(outline.map(([x, y]) => [x + size * .065, y + size * .09]), "#060e25", size * .31);
    const gradient = ctx.createLinearGradient(outline[0][0], outline[0][1], outline[0][0] - size * .3, outline[0][1] + size * .85);
    gradient.addColorStop(0, "#bfc9eb");
    gradient.addColorStop(.31, "#607d9e");
    gradient.addColorStop(.51, "#1b2944");
    gradient.addColorStop(.69, "#718cad");
    gradient.addColorStop(.83, "#abc6d8");
    gradient.addColorStop(1, "#3d5479");
    stroke(outline.map(([x, y]) => [x, y]), palette.deep, size * .33);
    stroke(outline.map(([x, y]) => [x, y]), gradient, size * .26);
    stroke(outline.map(([x, y]) => [x - size * .033, y - size * .052]), "#e7faff91", size * .017);
    stroke(outline.map(([x, y]) => [x + size * .039, y + size * .043]), "#060a21a2", size * .02);
    const caps = [[outline[0], outline[1]], [outline[outline.length - 1], outline[outline.length - 2]]];
    caps.forEach(([a, b], i) => {
      const enamel = ctx.createLinearGradient(a[0] - size * .15, a[1], a[0] + size * .16, b[1]);
      enamel.addColorStop(0, i === 0 ? "#1b4776" : "#33235b");
      enamel.addColorStop(.30, i === 0 ? "#80defe" : "#be9aff");
      enamel.addColorStop(.62, i === 0 ? "#448eff" : "#7359d3");
      enamel.addColorStop(1, i === 0 ? "#22467d" : "#302456");
      stroke([[a[0], a[1]], [b[0], b[1]]], enamel, size * .235);
      stroke([[a[0] - size * .061, a[1]], [b[0] - size * .061, b[1]]], "#deedffa9", size * .019);
      stroke([[b[0] - size * .081, b[1] + size * .091], [b[0] + size * .091, b[1] + size * .092]], "#f7feff71", size * .013);
      const loe = motDomSang(tuThe.vet, i, .24) * tuThe.sang * anh;
      if (loe > .06) glow(a[0], a[1], size * .20, palette.light, loe * .82);
      spark(a[0], a[1] - size * .05, size * (.06 + .16 * loe) * anh, palette.pale);
    });
    ctx.restore();
  }

  // Ethanol silhouette: C—C—O, with terminal and side hydrogen atoms.
  const atoms = [
    [-.42, .11, .20, .27, 0], [.09, -.22, -.1, .28, 0], [.62, .08, .14, .24, 1],
    [-.80, -.13, -.1, .13, 2], [-.35, .62, .28, .15, 2], [-.49, -.05, .70, .14, 2],
    [.11, -.77, -.15, .14, 2], [.2, -.19, -.61, .15, 2], [.91, -.14, .17, .14, 2]
  ];
  const bonds = [[0, 1], [1, 2], [0, 3], [0, 4], [0, 5], [1, 6], [1, 7], [2, 8]];
  const mocLienKet = [.14, .35, .42, .48, .54, .65, .74, .86];
  const mocQuaCau = [.10, .27, .47, .50, .56, .62, .73, .82, .94];

  function drawMolecule(project: PhepChieu, palette: BangMau, size: number, tuThe: TuTheThe) {
    const points = atoms.map(([x, y, z, radius, kind], index) => ({ point: project([x, y, z]), radius, kind, moc: mocQuaCau[index] }));
    type Manh = { z: number; atom: (typeof points)[number] } | { z: number; a: DiemChieu; b: DiemChieu; moc: number };
    const parts: Manh[] = points.map(atom => ({ z: atom.point[2] + .09, atom }));
    bonds.forEach(([from, to], index) => {
      const a = points[from].point;
      const b = points[to].point;
      parts.push({ z: (a[2] + b[2]) / 2, a, b, moc: mocLienKet[index] });
    });
    parts.sort((a, b) => a.z - b.z);
    ctx.lineCap = "round";
    parts.forEach(part => {
      if ('a' in part) {
        const { a, b } = part;
        const gradient = ctx.createLinearGradient(a[0], a[1], b[0], b[1]);
        gradient.addColorStop(0, palette.deep);
        gradient.addColorStop(.48, palette.light);
        gradient.addColorStop(1, palette.mid);
        stroke([[a[0], a[1]], [b[0], b[1]]], palette.deep, size * .101);
        stroke([[a[0], a[1]], [b[0], b[1]]], gradient, size * .079);
        stroke([[a[0], a[1] - size * .021], [b[0], b[1] - size * .021]], "#ffffff85", size * .012);
        const loe = motDomSang(tuThe.vet, part.moc, .20) * tuThe.sang * anh;
        if (loe > .05) {
          ctx.save();
          ctx.globalAlpha = loe;
          stroke([[a[0], a[1]], [b[0], b[1]]], palette.light, size * .12);
          stroke([[a[0], a[1]], [b[0], b[1]]], palette.pale, size * .026);
          ctx.restore();
        }
        return;
      }
      const { point: [x, y, z, distance], radius, kind, moc } = part.atom;
      const r = radius * size * distance;
      const hue = palette.h + (kind === 1 ? 127 : kind === 2 ? 25 : 0) + toaDo.x * 40 * anh;
      const lit = kind === 2 ? 59 : 40;
      const shine = x - r * (.39 - toaDo.x * .31);
      const shineY = y - r * (.42 - toaDo.y * .28);
      const glass = ctx.createRadialGradient(shine, shineY, r * .02, x, y, r * 1.07);
      glass.addColorStop(0, "#fefff9");
      glass.addColorStop(.07, "hsl(" + hue + " 91% 89%)");
      glass.addColorStop(.29, "hsl(" + (hue + 12) + " 68% " + (lit + 16) + "%)");
      glass.addColorStop(.67, "hsl(" + hue + " 69% " + (lit - 12) + "%)");
      glass.addColorStop(.82, "hsl(" + (hue + 17) + " 74% 16%)");
      glass.addColorStop(.92, "hsl(" + (hue + 24) + " 76% 29%)");
      glass.addColorStop(1, "hsl(" + (hue + 34) + " 85% 67%)");
      ctx.beginPath();
      ctx.arc(x, y, r, 0, tau);
      ctx.fillStyle = glass;
      ctx.fill();
      ellipse(x, y, r - .35, r - .35, palette.pale + "79", Math.max(.45, r * .02));
      const reflection = Array.from({length: 15}, (_, i): Diem2D => {
        const angle = .02 + i * .097;
        return [x + r * Math.cos(angle) * .83, y + r * Math.sin(angle) * .79];
      });
      stroke(reflection, "hsl(" + (hue + 61) + " 95% 82% / .64)", Math.max(.65, r * .071));
      ctx.beginPath();
      ctx.ellipse(x - r * .06, y + r * .08, r * .79, r * .73, -.27, .54, 2.5);
      ctx.strokeStyle = "hsl(" + (hue + 88) + " 92% 87% / .32)";
      ctx.lineWidth = Math.max(.38, r * .047);
      ctx.stroke();
      const loe = motDomSang(tuThe.vet, moc, .23) * tuThe.sang * anh;
      if (loe > .06) {
        glow(shine, shineY, r * 1.4, palette.light, loe * .67);
        ellipse(x, y, r, r, palette.pale, r * .055 * loe);
      }
      if (kind !== 2 || z > .24) {
        spark(shine, shineY, r * (.28 + loe * .68) * anh, "#fffdf3", .9);
      }
    });
  }

  function drawMedallion(x: number, y: number, size: number, palette: BangMau) {
    const metal = ctx.createLinearGradient(x - size, y - size, x + size, y + size);
    metal.addColorStop(0, "#1d1921");
    metal.addColorStop(.36, palette.mid);
    metal.addColorStop(.48, palette.pale);
    metal.addColorStop(.63, palette.deep);
    metal.addColorStop(.84, palette.light);
    metal.addColorStop(1, "#24202a");
    ctx.beginPath();
    ctx.arc(x, y, size * 1.22, 0, tau);
    ctx.fillStyle = metal;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, size * 1.14, 0, tau);
    ctx.fillStyle = "#14171d";
    ctx.fill();
    for (let i = 0; i < 13; i++) {
      const r = size * (.82 + i * .025);
      ellipse(x, y, r, r, i % 2 === 0 ? "#f6eff01e" : "#09090698", Math.max(.5, size * .012));
    }
    for (let i = 0; i < 72; i++) {
      const angle = (i / 72) * tau;
      const tip = size * (i % 6 === 0 ? 1.07 : 1.095);
      const edge = size * 1.126;
      const points: Diem2D[] = [[x + Math.cos(angle) * tip, y + Math.sin(angle) * tip],
        [x + Math.cos(angle) * edge, y + Math.sin(angle) * edge]];
      stroke(points, i % 6 === 0 ? palette.pale : palette.mid + "83", Math.max(.45, size * .012));
    }
    ellipse(x, y, size * 1.194, size * 1.194, "#ffffff72", 1);
  }

  function drawOrbit(x: number, y: number, size: number, palette: BangMau, pulse: number) {
    const count = chatLieu === "pearl" ? 23 : chatLieu === "holo" ? 33 : 12;
    for (let i = 0; i < count; i++) {
      const spin = i * 2.39996 + toaDo.x * .17;
      const distance = size * (.83 + ((i * 13) % 31) / 39 + pulse * .12);
      const a = x + Math.sin(spin) * distance;
      const b = y + Math.cos(spin) * distance * .73;
      const alpha = anh * (.18 + (i % 4) * .16 + pulse * .23);
      ctx.save();
      ctx.globalAlpha = alpha;
      const glint = chatLieu === "pearl" ? palette.mid : palette.pale;
      if (i % 7 === 1) {
        glow(a, b, size * .128, palette.light, .38);
        spark(a, b, size * (.05 + pulse * .095), glint);
      } else {
        ctx.beginPath();
        ctx.arc(a, b, Math.max(.4, size * (.004 + i % 3 * .004)), 0, tau);
        ctx.fillStyle = glint;
        ctx.fill();
      }
      ctx.restore();
    }
  }

  return (width: number, height: number, tuThe: TuTheThe, options: TinhHieuUng, current: ViTri) => {
    const { mon: subject, bienThe: style, cuongDo: strength } = options;
    toaDo.x = current.x;
    toaDo.y = current.y;
    chatLieu = style;
    anh = strength;
    if (!width || !height) return;
    ctx.clearRect(0, 0, width, height);
    const palette = palettes[subject];
    const isMetal = style === "metal";
    const isPearl = style === "pearl";
    const x = width * (isMetal ? .76 : .735) + current.x * width * .026;
    const y = height * (isPearl ? .42 : isMetal ? .452 : .475) + current.y * height * .038;
    const size = height * (isMetal ? .275 : isPearl ? .325 : .35);
    glow(x, y, size * 1.6, isPearl ? "#f9fff3" : palette.mid, isPearl ? .85 : .24 + tuThe.sang * anh * .11);
    drawOrbit(x, y, size * .94, palette, tuThe.sang * .61);
    if (isMetal) {
      drawMedallion(x, y, size, palette);
    } else {
      const orbitColor = isPearl ? palette.mid + "4c" : palette.light + "68";
      const rotation = -.38 + current.x * .23;
      ellipse(x, y, size * 1.58, size * .42, orbitColor, .88, rotation);
      ellipse(x, y, size * 1.42, size * .58, orbitColor, .54, rotation - .13);
    }
    const parallax = isMetal ? .45 : .73;
    const doNghieng = .19 + current.y * parallax;
    const gocXoay = -.24 + current.x * parallax + tuThe.xoay * (isMetal ? .72 : 1);
    const coHinh = size * tuThe.co;
    const project = createProjection(x, y - tuThe.nhac * .64, coHinh * (isMetal ? .86 : 1), doNghieng, gocXoay);
    ctx.save();
    if (subject === "toan") drawCrystal(project, palette, coHinh, tuThe);
    if (subject === "ly") drawMagnet(project, palette, coHinh, tuThe);
    if (subject === "hoa") drawMolecule(project, palette, coHinh, tuThe);
    ctx.restore();
  }
}
