import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import TheMonPremium, { type BienThe, type DuLieuTheMon } from './TheMonPremium'
import NutNghiengMay from './NutNghiengMay'
import './man-kich-hoat-the.css'

interface PropsManKichHoatThe {
  duLieu: DuLieuTheMon
  bienThe?: BienThe
  gon?: boolean
  onVaoHoc: () => void
  nhanVaoHoc?: string
}

type Buoc = 'cho' | 'quet' | 'xong'
type Diem = { x: number; y: number }
type LuotKeo = Diem & { id: number }
const GIUA: Diem = { x: 0, y: 0 }
const CANH_DOC_MS = 1180
const BAT_SANG_MS = 385
const TEN_MON = { toan: 'Toán', ly: 'Lý', hoa: 'Hóa' }
const LOI_HUONG_DAN = 'Kéo thẻ xuống đầu đọc hoặc bấm Nhận thẻ.'
const GOC_SANG = [-161, -132, -103, -77, -53, -28, 3, 159]

function gioiHan(so: number, min: number, max: number) {
  return Math.min(max, Math.max(min, so))
}

function giamChuyenDong() {
  return document.documentElement.classList.contains('may-yeu') ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
}

export default function ManKichHoatThe({ duLieu, bienThe = 'holo', gon = false, onVaoHoc, nhanVaoHoc = 'Vào học' }: PropsManKichHoatThe) {
  const [buoc, setBuoc] = useState<Buoc>('cho')
  const [viTri, setViTri] = useState<Diem>(GIUA)
  const [keo, setKeo] = useState(false)
  const [gan, setGan] = useState(false)
  const [lanQuet, setLanQuet] = useState(0)
  const [yen, setYen] = useState(false)
  const dauDoc = useRef<HTMLDivElement>(null)
  const khoangKeo = useRef<HTMLDivElement>(null)
  const hanhDong = useRef<HTMLButtonElement>(null)
  const diemKeo = useRef<LuotKeo | null>(null)
  const daNhan = useRef(false)
  const daVaoHoc = useRef(false)
  const traTieuDiem = useRef(false)
  const henDoc = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const henSang = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => {
    clearTimeout(henDoc.current)
    clearTimeout(henSang.current)
  }, [])

  useLayoutEffect(() => {
    if (buoc === 'xong' && traTieuDiem.current) hanhDong.current?.focus({ preventScroll: true })
  }, [buoc])

  function vaoHoc() {
    if (daVaoHoc.current) return
    daVaoHoc.current = true
    clearTimeout(henDoc.current)
    clearTimeout(henSang.current)
    onVaoHoc()
  }

  function nhanThe(bangNut: boolean) {
    if (daNhan.current || daVaoHoc.current) return
    daNhan.current = true
    traTieuDiem.current = bangNut
    const tinh = giamChuyenDong()
    setYen(tinh)
    if (tinh) {
      setViTri(GIUA)
      setBuoc('xong')
      return
    }
    setBuoc('quet')
    henSang.current = setTimeout(() => setLanQuet(1), BAT_SANG_MS)
    henDoc.current = setTimeout(() => {
      setViTri(GIUA)
      setBuoc('xong')
    }, CANH_DOC_MS)
  }

  function oGanDauDoc(x: number, y: number) {
    const r = dauDoc.current?.getBoundingClientRect()
    return !!r && x >= r.left - 12 && x <= r.right + 12 && y >= r.top - 20 && y <= r.bottom + 42
  }

  function batDau(event: PointerEvent<HTMLDivElement>) {
    if (buoc !== 'cho' || diemKeo.current || !event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return
    diemKeo.current = { x: event.clientX, y: event.clientY, id: event.pointerId }
    event.currentTarget.setPointerCapture(event.pointerId)
    setKeo(true)
  }

  function dangKeo(event: PointerEvent<HTMLDivElement>) {
    const tu = diemKeo.current
    const khung = khoangKeo.current?.getBoundingClientRect()
    if (tu?.id !== event.pointerId || !khung) return
    const ganDauDoc = oGanDauDoc(event.clientX, event.clientY)
    setGan(ganDauDoc)
    if (giamChuyenDong()) return
    setViTri({
      x: gioiHan(event.clientX - tu.x, -khung.width * .27, khung.width * .27),
      y: gioiHan(event.clientY - tu.y, -20, khung.height * .42),
    })
  }

  function ketThuc(event: PointerEvent<HTMLDivElement>, huy = false) {
    const tu = diemKeo.current
    if (tu?.id !== event.pointerId) return
    diemKeo.current = null
    setKeo(false)
    setGan(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    if (!huy && event.clientY > tu.y + 20 && oGanDauDoc(event.clientX, event.clientY)) nhanThe(false)
    else setViTri(GIUA)
  }

  const bien = {
    '--kht-ms': CANH_DOC_MS + 'ms',
    '--kht-drag-x': viTri.x + 'px',
    '--kht-drag-y': viTri.y + 'px',
  } as CSSProperties

  return <section className="kh-the" data-kich-hoat-the="" data-buoc={buoc} data-mon={duLieu.mon}
    data-gon={gon || undefined} data-tinh={yen || undefined} style={bien} aria-label="Nhận thẻ">
    {!gon && <div className="kh-the-title">
      <h1>Nhận thẻ <span>{TEN_MON[duLieu.mon]} {duLieu.khoi}</span></h1>
    </div>}
    <div className="kh-the-stage" ref={khoangKeo} data-gan={gan || undefined}>
      <div className="kh-the-grid" aria-hidden="true" />
      <div className="kh-the-portal" aria-hidden="true"><i /><i /><i /></div>
      <div className="kh-the-reader" ref={dauDoc} data-dau-doc-the="" aria-hidden="true">
        <span className="kh-the-reader-base" /><span className="kh-the-reader-top" /><span className="kh-the-reader-slot" /><span className="kh-the-reader-led" />
      </div>
      <div className="kh-the-grip" data-tay-cam-the="" data-keo={keo || undefined} onPointerDown={batDau}
        onPointerMove={dangKeo} onPointerUp={ketThuc} onPointerCancel={event => ketThuc(event, true)}
        onLostPointerCapture={event => ketThuc(event, true)}>
        <TheMonPremium duLieu={duLieu} bienThe={bienThe} doLapLanh={100} dieuKhien={false} lanQuet={lanQuet} reduceMotion={yen} />
      </div>
      <div className="kh-the-flare" aria-hidden="true" />
      <div className="kh-the-sparks" aria-hidden="true">
        {GOC_SANG.map(goc => <i key={goc} style={{ '--kht-goc': goc + 'deg' } as CSSProperties} />)}
      </div>
    </div>
    <div className="kh-the-actions">
      <p className="kh-the-status" role="status" aria-live="polite">
        {buoc === 'xong' ? 'Thẻ đã sẵn sàng. Bắt đầu học thôi!' : buoc === 'quet' ? 'Đang đọc thẻ…' : LOI_HUONG_DAN}
      </p>
      <button className="kh-the-hanh-dong" type="button" ref={hanhDong} disabled={buoc === 'quet'}
        onClick={() => buoc === 'xong' ? vaoHoc() : nhanThe(true)}>
        {buoc === 'xong' ? nhanVaoHoc : buoc === 'quet' ? 'Đang đọc thẻ…' : 'Nhận thẻ'}
        {buoc !== 'quet' && <span aria-hidden="true">→</span>}
      </button>
      {buoc !== 'xong' && <button className="kh-the-di-ngay" type="button" onClick={vaoHoc}>{nhanVaoHoc} ngay</button>}
      {buoc !== 'quet' && !yen && <NutNghiengMay />}
    </div>
  </section>
}
