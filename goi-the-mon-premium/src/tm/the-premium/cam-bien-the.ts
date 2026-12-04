type Quyen = 'can-phep' | 'dang-xin' | 'da-cap' | 'bi-chan'
type APIHuong = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<PermissionState>
}
type GocMay = { beta: number; gamma: number; manHinh: number }

let quyen: Quyen = 'can-phep'
const khiDoiQuyen = new Set<() => void>()

function apiHuong(): APIHuong | undefined {
  if (typeof window === 'undefined' || !window.isSecureContext) return
  const camUng = navigator.maxTouchPoints > 0 || window.matchMedia?.('(any-pointer: coarse)').matches
  if (camUng && typeof window.DeviceOrientationEvent === 'function') return window.DeviceOrientationEvent
}

function datQuyen(moi: Quyen) {
  if (moi === quyen) return
  quyen = moi
  khiDoiQuyen.forEach(bao => bao())
}

export function trangThaiNghiengMay(): Quyen | 'an' {
  return typeof apiHuong()?.requestPermission === 'function' ? quyen : 'an'
}

export function theoDoiQuyenNghiengMay(bao: () => void) {
  khiDoiQuyen.add(bao)
  return () => { khiDoiQuyen.delete(bao) }
}

export async function xinQuyenNghiengMay(): Promise<void> {
  const api = apiHuong()
  if (!api?.requestPermission || quyen !== 'can-phep') return
  datQuyen('dang-xin')
  try {
    datQuyen(await api.requestPermission() === 'granted' ? 'da-cap' : 'bi-chan')
  } catch {
    datQuyen('bi-chan')
  }
}

function hienGocManHinh() {
  const goc = window.screen.orientation?.angle ?? window.orientation ?? 0
  return ((goc % 360) + 360) % 360
}

const donGoc = (goc: number) => ((goc + 540) % 360) - 180
const gioiHan = (goc: number) => Math.min(1, Math.max(-1, goc))

export function ngheNghiengMay(
  mat: HTMLElement,
  nhan: (x: number, y: number, theoMay: boolean) => void,
  duocChuyenDong: () => boolean,
  signal: AbortSignal,
) {
  const api = apiHuong()
  if (!api) return () => {}
  const canPhep = typeof api.requestPermission === 'function'
  const nghe = { signal, passive: true }
  let moc: GocMay | undefined
  let dangHien = true
  let cuX = 0
  let cuY = 0

  function datLai() {
    moc = undefined
    cuX = 0
    cuY = 0
    nhan(0, 0, false)
  }

  function docGoc(event: DeviceOrientationEvent) {
    if (!dangHien || document.hidden || !duocChuyenDong()) return
    const { beta, gamma } = event
    if (typeof beta !== 'number' || !Number.isFinite(beta) || typeof gamma !== 'number' || !Number.isFinite(gamma)) return
    // Safari có thể đã lưu quyền. Chỉ một sự kiện thật mới chứng minh được điều đó.
    if (canPhep && quyen !== 'da-cap') {
      if (!event.isTrusted) return
      datQuyen('da-cap')
    }
    const manHinh = hienGocManHinh()
    if (!moc || moc.manHinh !== manHinh) {
      moc = { beta, gamma, manHinh }
      cuX = 0
      cuY = 0
      nhan(0, 0, true)
      return
    }
    const ngang = donGoc(gamma - moc.gamma)
    const doc = donGoc(beta - moc.beta)
    const rad = manHinh * Math.PI / 180
    // Đổi trục của điện thoại sang trục màn hình, rồi lọc rung quanh điểm cân.
    const xGoc = ngang * Math.cos(rad) - doc * Math.sin(rad)
    const yGoc = ngang * Math.sin(rad) + doc * Math.cos(rad)
    const x = gioiHan(Math.abs(xGoc) < .85 ? 0 : xGoc / 22)
    const y = gioiHan(Math.abs(yGoc) < .85 ? 0 : yGoc / 24)
    if (x === cuX && y === cuY) return
    if (Math.abs(x - cuX) < .025 && Math.abs(y - cuY) < .025 && (x !== 0 || y !== 0)) return
    cuX = x
    cuY = y
    nhan(x, y, true)
  }

  window.addEventListener('deviceorientation', docGoc, nghe)
  window.addEventListener('orientationchange', datLai, nghe)
  window.screen.orientation?.addEventListener?.('change', datLai, nghe)
  document.addEventListener('visibilitychange', datLai, nghe)
  if (typeof IntersectionObserver === 'function') {
    const doiVung = new IntersectionObserver(([muc]) => {
      if (!muc || dangHien === muc.isIntersecting) return
      dangHien = muc.isIntersecting
      datLai()
    })
    doiVung.observe(mat)
    signal.addEventListener('abort', () => doiVung.disconnect(), { once: true })
  }
  return datLai
}
