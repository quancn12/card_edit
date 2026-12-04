import type { MonThe } from './hinh-the-premium'

export interface TuTheThe {
  nhac: number
  co: number
  xoay: number
  sang: number
  vet: number
}

type KhungPhim = TuTheThe & { ms: number }

export const THOI_LUONG = 820
const DAU: KhungPhim = { ms: 0, nhac: 0, co: 1, xoay: 0, sang: 0, vet: 0 }
const CUOI: KhungPhim = { ...DAU, ms: THOI_LUONG, vet: 1 }

// Mỗi phách có một tư thế giữ dáng, một điểm nhấn và một nhịp hạ.
const KICH_BAN: Record<MonThe, readonly KhungPhim[]> = {
  toan: [
    DAU,
    { ms: 105, nhac: -.8, co: .964, xoay: 0, sang: 0, vet: 0 },
    { ms: 220, nhac: 3.8, co: 1.048, xoay: 0, sang: .84, vet: .21 },
    { ms: 365, nhac: 2.9, co: 1.035, xoay: 0, sang: .95, vet: .55 },
    { ms: 535, nhac: 1.3, co: 1.008, xoay: 0, sang: .60, vet: .93 },
    CUOI,
  ],
  ly: [
    DAU,
    { ms: 105, nhac: .1, co: .99, xoay: -.045, sang: .38, vet: 0 },
    { ms: 225, nhac: 2.3, co: 1.027, xoay: -.02, sang: .92, vet: .18 },
    { ms: 390, nhac: 3.1, co: 1.041, xoay: .045, sang: .93, vet: .63 },
    { ms: 545, nhac: 1.4, co: 1.011, xoay: .03, sang: .72, vet: 1 },
    CUOI,
  ],
  hoa: [
    DAU,
    { ms: 100, nhac: .1, co: .973, xoay: -.095, sang: .20, vet: .04 },
    { ms: 250, nhac: 2.8, co: 1.045, xoay: .09, sang: .91, vet: .24 },
    { ms: 420, nhac: 3.5, co: 1.044, xoay: .19, sang: .94, vet: .61 },
    { ms: 600, nhac: 1.8, co: 1.015, xoay: .08, sang: .54, vet: .93 },
    CUOI,
  ],
}

export const kep = (v: number) => Math.min(1, Math.max(0, v))
const noi = (a: number, b: number, t: number) => a + (b - a) * t

export function tuTheLuc(mon: MonThe, ms: number): TuTheThe {
  if (ms <= 0 || ms >= THOI_LUONG) return DAU
  const cacKhung = KICH_BAN[mon]
  const sau = cacKhung.findIndex(khung => khung.ms > ms)
  const a = cacKhung[sau - 1]
  const b = cacKhung[sau]
  const t = (ms - a.ms) / (b.ms - a.ms)
  const mem = t * t * (3 - 2 * t)
  return {
    nhac: noi(a.nhac, b.nhac, mem),
    co: noi(a.co, b.co, mem),
    xoay: noi(a.xoay, b.xoay, mem),
    sang: noi(a.sang, b.sang, mem),
    vet: noi(a.vet, b.vet, t),
  }
}

export function motDomSang(vet: number, moc: number, rong: number) {
  return kep(1 - Math.abs(vet - moc) / rong) ** 2
}
