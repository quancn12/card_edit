import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import TheMonPremium, { type BienThe, type DuLieuTheMon } from './TheMonPremium'
import NutNghiengMay from './NutNghiengMay'
import { taoAmDauDoc } from './am-dau-doc'
import './man-kich-hoat-the.css'

interface PropsManKichHoatThe {
  duLieu: DuLieuTheMon
  bienThe?: BienThe
  gon?: boolean
  onVaoHoc: () => void
  nhanVaoHoc?: string
}

type Buoc = 'cho' | 'quet' | 'xong'
type LuotKeo = { x: number; y: number; id: number; day: number; ray: number; rong: number; cao: number; yen: boolean }
const CANH_DOC_MS = 1080
const BAT_SANG_MS = 258
const CAN_CHAM = .93
const TEN_MON = { toan: 'Toán', ly: 'Lý', hoa: 'Hóa' }
const LOI_HUONG_DAN = 'Quẹt thẻ xuống khe hoặc bấm Nhận thẻ.'
const GOC_SANG = [-164, -145, -121, -99, -75, -52, -29, -11, 155, 180]

function gioiHan(so: number, min: number, max: number) {
  return Math.min(max, Math.max(min, so))
}

function giamChuyenDong() {
  return document.documentElement.classList.contains('may-yeu') ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
}

export default function ManKichHoatThe({ duLieu, bienThe = 'holo', gon = false, onVaoHoc, nhanVaoHoc = 'Vào học' }: PropsManKichHoatThe) {
  const [buoc, setBuoc] = useState<Buoc>('cho')
  const [keo, setKeo] = useState(false)
  const [lanQuet, setLanQuet] = useState(0)
  const [yen, setYen] = useState(false)
  const [batAm, setBatAm] = useState(false)
  const kheDoc = useRef<HTMLSpanElement>(null)
  const khoangKeo = useRef<HTMLDivElement>(null)
  const theKeo = useRef<HTMLDivElement>(null)
  const hanhDong = useRef<HTMLButtonElement>(null)
  const diemKeo = useRef<LuotKeo | null>(null)
  const daNhan = useRef(false)
  const daVaoHoc = useRef(false)
  const traTieuDiem = useRef(false)
  const henDoc = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const henSang = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const amDauDoc = useRef<ReturnType<typeof taoAmDauDoc>>(null)

  useEffect(() => () => {
    clearTimeout(henDoc.current)
    clearTimeout(henSang.current)
    amDauDoc.current?.dong()
    amDauDoc.current = null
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

  function datViTri(x: number, y: number, phanDoc: number) {
    const stage = khoangKeo.current
    if (!stage) return
    stage.style.setProperty('--kht-drag-x', x.toFixed(2) + 'px')
    stage.style.setProperty('--kht-drag-y', y.toFixed(2) + 'px')
    stage.style.setProperty('--kht-doc', phanDoc.toFixed(3))
    stage.toggleAttribute('data-gan', phanDoc >= .56)
  }

  function khoangCachDoc() {
    const stage = khoangKeo.current
    const the = theKeo.current
    const khe = kheDoc.current?.getBoundingClientRect()
    if (!stage || !the || !khe) return 36
    const mep = stage.getBoundingClientRect().top + the.offsetTop + the.offsetHeight
    return gioiHan(khe.top + khe.height / 2 - mep + 3, 23, stage.clientHeight * .38)
  }

  async function doiAm() {
    if (batAm) {
      amDauDoc.current?.dong()
      amDauDoc.current = null
      setBatAm(false)
      return
    }
    if (amDauDoc.current) return
    try {
      const am = taoAmDauDoc()
      if (!am) return
      amDauDoc.current = am
      await am.mo()
      if (amDauDoc.current === am) setBatAm(true)
    } catch {
      amDauDoc.current?.dong()
      amDauDoc.current = null
    }
  }

  function nhanThe(bangNut: boolean, day: number) {
    if (daNhan.current || daVaoHoc.current) return
    daNhan.current = true
    traTieuDiem.current = bangNut
    const tinh = giamChuyenDong()
    const stage = khoangKeo.current
    stage?.style.setProperty('--kht-khe', day + 'px')
    stage?.toggleAttribute('data-quet-tay', !bangNut && !tinh)
    setYen(tinh)
    if (tinh || !bangNut) amDauDoc.current?.phat()
    if (tinh) {
      datViTri(0, 0, 1)
      setBuoc('xong')
      return
    }
    if (bangNut) datViTri(0, 0, 0)
    setBuoc('quet')
    henSang.current = setTimeout(() => {
      if (bangNut) amDauDoc.current?.phat()
      setLanQuet(1)
    }, bangNut ? BAT_SANG_MS : 120)
    henDoc.current = setTimeout(() => {
      datViTri(0, 0, 1)
      setBuoc('xong')
    }, CANH_DOC_MS)
  }

  function batDau(event: PointerEvent<HTMLDivElement>) {
    if (buoc !== 'cho' || diemKeo.current || !event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return
    const khung = khoangKeo.current?.getBoundingClientRect()
    const ray = kheDoc.current?.getBoundingClientRect()
    if (!khung || !ray) return
    diemKeo.current = {
      x: event.clientX, y: event.clientY, id: event.pointerId, day: khoangCachDoc(), ray: Math.max(30, ray.width * .43),
      rong: khung.width, cao: khung.height, yen: giamChuyenDong(),
    }
    event.currentTarget.setPointerCapture(event.pointerId)
    setKeo(true)
  }

  function chieuKeo(event: PointerEvent<HTMLDivElement>, tu: LuotKeo) {
    const x = event.clientX - tu.x
    const y = event.clientY - tu.y
    const xuong = Math.abs(x) <= tu.ray && y > Math.abs(x) * .65
    return { x, y, phanDoc: xuong ? gioiHan(y / tu.day, 0, 1) : 0 }
  }

  function nhaTay(event: PointerEvent<HTMLDivElement>) {
    diemKeo.current = null
    setKeo(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
  }

  function chamKhe(event: PointerEvent<HTMLDivElement>, tu: LuotKeo, x: number, y: number) {
    nhaTay(event)
    if (!tu.yen) datViTri(x * .12, gioiHan(y, tu.day * CAN_CHAM, tu.day + 6), 1)
    nhanThe(false, tu.day)
  }

  function dangKeo(event: PointerEvent<HTMLDivElement>) {
    const tu = diemKeo.current
    if (tu?.id !== event.pointerId) return
    const { x, y, phanDoc } = chieuKeo(event, tu)
    if (phanDoc === 1) {
      chamKhe(event, tu, x, y)
      return
    }
    const hutVao = gioiHan((phanDoc - .46) / .54, 0, 1) ** 2
    const ngang = gioiHan(x, -tu.rong * .28, tu.rong * .28) * (1 - .88 * hutVao)
    const doc = gioiHan(y, -18, tu.cao * .42)
    datViTri(tu.yen ? 0 : ngang, tu.yen ? 0 : doc, phanDoc)
  }

  function ketThuc(event: PointerEvent<HTMLDivElement>, huy = false) {
    const tu = diemKeo.current
    if (tu?.id !== event.pointerId) return
    const { x, y, phanDoc } = chieuKeo(event, tu)
    if (!huy && phanDoc >= CAN_CHAM) chamKhe(event, tu, x, y)
    else {
      nhaTay(event)
      datViTri(0, 0, 0)
    }
  }

  const bien = { '--kht-ms': CANH_DOC_MS + 'ms' } as CSSProperties

  return <section className="kh-the" data-kich-hoat-the="" data-buoc={buoc} data-mon={duLieu.mon}
    data-gon={gon || undefined} data-tinh={yen || undefined} style={bien} aria-label="Nhận thẻ">
    {!gon && <div className="kh-the-title">
      <h1>Nhận thẻ <span>{TEN_MON[duLieu.mon]} {duLieu.khoi}</span></h1>
    </div>}
    <div className="kh-the-stage" ref={khoangKeo}>
      <div className="kh-the-grid" aria-hidden="true" />
      <div className="kh-the-portal" aria-hidden="true"><i /><i /><i /></div>
      <div className="kh-the-reader" data-dau-doc-the="" aria-hidden="true">
        <span className="kh-the-reader-base" /><span className="kh-the-reader-top" /><span className="kh-the-reader-slot" ref={kheDoc} /><span className="kh-the-reader-led" />
      </div>
      <div className="kh-the-grip" data-tay-cam-the="" data-keo={keo || undefined} ref={theKeo} onPointerDown={batDau}
        onPointerMove={dangKeo} onPointerUp={ketThuc} onPointerCancel={event => ketThuc(event, true)}
        onLostPointerCapture={event => ketThuc(event, true)}>
        <TheMonPremium duLieu={duLieu} bienThe={bienThe} doLapLanh={100} dieuKhien={false} lanQuet={lanQuet} reduceMotion={yen} />
      </div>
      <div className="kh-the-lip" aria-hidden="true" /><div className="kh-the-flare" aria-hidden="true" />
      <div className="kh-the-sparks" aria-hidden="true">
        {GOC_SANG.map(goc => <i key={goc} style={{ '--kht-goc': goc + 'deg' } as CSSProperties} />)}
      </div>
    </div>
    <div className="kh-the-actions">
      <p className="kh-the-status" role="status" aria-live="polite">
        {buoc === 'xong' ? <><span className="kh-the-dau-xong" aria-hidden="true">✓</span>Thẻ đã sẵn sàng.</> : buoc === 'quet' ? 'Đang đọc thẻ…' : LOI_HUONG_DAN}
      </p>
      <button className="kh-the-hanh-dong" type="button" ref={hanhDong} disabled={buoc === 'quet'}
        onClick={() => buoc === 'xong' ? vaoHoc() : nhanThe(true, khoangCachDoc())}>
        {buoc === 'xong' ? nhanVaoHoc : buoc === 'quet' ? 'Đang đọc thẻ…' : 'Nhận thẻ'}
        {buoc !== 'quet' && <span aria-hidden="true">→</span>}
      </button>
      {buoc !== 'xong' && <button className="kh-the-di-ngay" type="button" onClick={vaoHoc}>{nhanVaoHoc} ngay</button>}
      {buoc !== 'quet' && !yen && <NutNghiengMay />}
      {buoc === 'cho' && <button className="kh-the-am" type="button" aria-pressed={batAm} onClick={() => void doiAm()}>
        {batAm ? 'Âm quẹt: Bật' : 'Âm quẹt: Tắt'}
      </button>}
    </div>
  </section>
}
