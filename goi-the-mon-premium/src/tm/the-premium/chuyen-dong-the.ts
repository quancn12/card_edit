import { taoTrinhVe, type TinhHieuUng, type ViTri } from './hinh-the-premium'
import { kep, THOI_LUONG, tuTheLuc } from './nhip-the'
import { ngheNghiengMay } from './cam-bien-the'

interface TuyChon extends TinhHieuUng {
  giamChuyenDong: boolean
}

function gioiHan(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function ganHieuUngThe(khung: HTMLElement, mat: HTMLElement, canvas: HTMLCanvasElement, banDau: TuyChon) {
  const ctx = typeof CanvasRenderingContext2D === 'undefined' ? null : canvas.getContext('2d')
  const paint = ctx ? taoTrinhVe(ctx) : null
  const media = window.matchMedia?.('(prefers-reduced-motion: reduce)')
  const dich: ViTri = { x: 0, y: 0 }
  const hienTai: ViTri = { x: 0, y: 0 }
  const huongMay: ViTri = { x: 0, y: 0 }
  let tuyChon = banDau
  let giam = false
  let quetLuc: number | null = null
  let henQuet: ReturnType<typeof setTimeout> | undefined
  let frame = 0
  let rong = 0
  let cao = 0
  let conTro: number | null = null
  let uuTienTay = false

  function ve(luc: number) {
    frame = 0
    const dx = dich.x - hienTai.x
    const dy = dich.y - hienTai.y
    hienTai.x = Math.abs(dx) < .002 ? dich.x : hienTai.x + dx * .29
    hienTai.y = Math.abs(dy) < .002 ? dich.y : hienTai.y + dy * .29
    khung.style.setProperty('--rx', (-hienTai.y * 8).toFixed(2) + 'deg')
    khung.style.setProperty('--ry', (hienTai.x * 10).toFixed(2) + 'deg')
    khung.style.setProperty('--light-x', (61 + hienTai.x * 27).toFixed(2) + '%')
    khung.style.setProperty('--light-y', (39 + hienTai.y * 34).toFixed(2) + '%')
    khung.style.setProperty('--hue', (hienTai.x * 75 + hienTai.y * 22).toFixed(1) + 'deg')
    const daQua = quetLuc === null || giam ? THOI_LUONG : luc - quetLuc
    const tuThe = tuTheLuc(tuyChon.mon, daQua)
    const vet = kep((daQua - 100) / 590)
    const doSang = Math.sin(vet * Math.PI) * tuyChon.cuongDo * .74
    khung.style.setProperty('--rise', (-tuThe.nhac).toFixed(2) + 'px')
    khung.style.setProperty('--scan-x', (-118 + vet * 238).toFixed(2) + '%')
    khung.style.setProperty('--scan-alpha', doSang.toFixed(3))
    paint?.(rong, cao, tuThe, tuyChon, hienTai)
    if (hienTai.x !== dich.x || hienTai.y !== dich.y || daQua < THOI_LUONG) henVe()
  }

  function henVe() {
    if (!frame) frame = requestAnimationFrame(ve)
  }

  function doMatThe() {
    if (ctx) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      rong = canvas.clientWidth
      cao = canvas.clientHeight
      if (rong && cao) {
        canvas.width = Math.round(rong * dpr)
        canvas.height = Math.round(cao * dpr)
        ctx.setTransform(canvas.width / rong, 0, 0, canvas.height / cao, 0, 0)
        cancelAnimationFrame(frame)
        ve(performance.now())
        return
      }
    }
    henVe()
  }

  function traVeGiua() {
    conTro = null
    uuTienTay = false
    dich.x = giam ? 0 : huongMay.x
    dich.y = giam ? 0 : huongMay.y
    khung.classList.remove('interacting')
    henVe()
  }

  function capNhatChuyenDong() {
    const cu = giam
    giam = tuyChon.giamChuyenDong || media?.matches === true || document.documentElement.classList.contains('may-yeu')
    khung.classList.toggle('still', giam)
    if (cu !== giam) canLaiMay()
    if (giam) {
      hienTai.x = 0
      hienTai.y = 0
      traVeGiua()
    }
  }

  function diChuyen(event: PointerEvent) {
    if (giam || (event.pointerType !== 'mouse' && event.pointerId !== conTro)) return
    const r = mat.getBoundingClientRect()
    if (!r.width || !r.height) return
    uuTienTay = true
    dich.x = gioiHan(2 * (event.clientX - r.left) / r.width - 1, -1, 1)
    dich.y = gioiHan(2 * (event.clientY - r.top) / r.height - 1, -1, 1)
    khung.classList.add('interacting')
    henVe()
  }

  function batDau(event: PointerEvent) {
    if (event.pointerType !== 'mouse' && conTro === null) conTro = event.pointerId
    diChuyen(event)
  }

  function ketThucQuet() {
    quetLuc = null
    khung.classList.remove('scanning')
    henVe()
  }

  function quetSang(choLat: boolean) {
    clearTimeout(henQuet)
    ketThucQuet()
    const phat = () => {
      quetLuc = performance.now()
      khung.classList.add('scanning')
      henVe()
      henQuet = setTimeout(ketThucQuet, giam ? 240 : THOI_LUONG + 10)
    }
    if (choLat && !giam) henQuet = setTimeout(phat, 510)
    else phat()
  }

  function capNhat(moi: TuyChon) {
    if (moi.mon !== tuyChon.mon || moi.bienThe !== tuyChon.bienThe) {
      clearTimeout(henQuet)
      ketThucQuet()
    }
    tuyChon = moi
    khung.style.setProperty('--foil', String(tuyChon.cuongDo))
    capNhatChuyenDong()
    henVe()
  }

  const controller = new AbortController()
  const nghe = { signal: controller.signal }
  const canLaiMay = ngheNghiengMay(mat, (x, y, theoMay) => {
    huongMay.x = x
    huongMay.y = y
    khung.classList.toggle('theo-may', theoMay && !giam)
    if (giam || uuTienTay) return
    dich.x = x
    dich.y = y
    henVe()
  }, () => !giam, controller.signal)
  mat.addEventListener('pointerdown', batDau, nghe)
  mat.addEventListener('pointermove', diChuyen, nghe)
  mat.addEventListener('pointerleave', traVeGiua, nghe)
  mat.addEventListener('pointerup', traVeGiua, nghe)
  mat.addEventListener('pointercancel', traVeGiua, nghe)
  media?.addEventListener?.('change', capNhatChuyenDong, nghe)
  const theoDoiCo = typeof ResizeObserver === 'function' ? new ResizeObserver(doMatThe) : null
  const theoDoiMayYeu = new MutationObserver(capNhatChuyenDong)
  theoDoiMayYeu.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  if (theoDoiCo) theoDoiCo.observe(canvas)
  else window.addEventListener('resize', doMatThe, nghe)
  capNhat(banDau)
  doMatThe()

  return {
    capNhat,
    quetSang,
    huy() {
      controller.abort()
      theoDoiCo?.disconnect()
      theoDoiMayYeu.disconnect()
      cancelAnimationFrame(frame)
      clearTimeout(henQuet)
      khung.classList.remove('scanning', 'interacting', 'still', 'theo-may')
    },
  }
}
