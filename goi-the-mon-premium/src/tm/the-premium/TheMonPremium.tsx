import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ganHieuUngThe } from './chuyen-dong-the'
import NutNghiengMay from './NutNghiengMay'
import type { BienThe, MonThe } from './hinh-the-premium'
import css from './the-mon-premium.css?raw'

export type { BienThe, MonThe } from './hinh-the-premium'

interface ChiSo {
  nhan: string
  giaTri: number | string
  donVi?: string
}

export interface DuLieuTheMon {
  mon: MonThe
  khoi: string | number
  ten: string
  trangThai?: {
    chu: string
    kieu?: 'het-han' | 'no' | 'xong' | 'thuong'
  }
  chiSo?: ChiSo & { moTaGon?: string }
  han?: { nhan: string; giaTri: string }
  thongKe?: readonly ChiSo[]
}

export interface PropsTheMonPremium {
  duLieu: DuLieuTheMon
  bienThe?: BienThe
  /** Cường độ từ 0 đến 100, mặc định theo bản duyệt HTML. */
  doLapLanh?: number
  dieuKhien?: boolean
  reduceMotion?: boolean
  /** Tăng giá trị để phát nhịp của môn từ màn chứa thẻ. */
  lanQuet?: number
  onMoBanDo?: () => void
}

const TEN_MON: Record<MonThe, string> = { toan: 'Toán', ly: 'Lý', hoa: 'Hóa' }

export default function TheMonPremium(props: PropsTheMonPremium) {
  const host = useRef<HTMLDivElement>(null)
  const [goc, datGoc] = useState<ShadowRoot | null>(null)
  useLayoutEffect(() => {
    const div = host.current
    if (div) datGoc(div.shadowRoot ?? div.attachShadow({ mode: 'open' }))
  }, [])

  return <div className="the-mon-premium" data-the-mon-premium="" ref={host}>
    {goc && createPortal(<><style>{css}</style><MatTheMon {...props} /></>, goc)}
  </div>
}

function MatTheMon({ duLieu, bienThe = 'holo', doLapLanh = 86, dieuKhien = true, reduceMotion = false, lanQuet = 0, onMoBanDo }: PropsTheMonPremium) {
  const { mon, khoi, ten, trangThai, chiSo, han, thongKe = [] } = duLieu
  const tenIn = ten.trim().replace(/\s+/g, ' ').toLocaleUpperCase('vi')
  const tieuDe = TEN_MON[mon] + ' ' + khoi
  const khung = useRef<HTMLElement>(null)
  const deck = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const bo = useRef<ReturnType<typeof ganHieuUngThe>>(null)
  const lanCham = useRef<{ x: number; y: number; keo: boolean }>(null)
  const [matSau, datMatSau] = useState(false)
  const cuongDo = Number.isFinite(doLapLanh) ? Math.min(100, Math.max(0, doLapLanh)) / 100 : .86
  const cauHinhDau = useRef({ mon, bienThe, cuongDo, giamChuyenDong: reduceMotion })

  useLayoutEffect(() => {
    if (!khung.current || !deck.current || !canvas.current) return
    const hieuUng = ganHieuUngThe(khung.current, deck.current, canvas.current, cauHinhDau.current)
    bo.current = hieuUng
    return () => {
      hieuUng.huy()
      bo.current = null
    }
  }, [])

  useLayoutEffect(() => {
    bo.current?.capNhat({ mon, bienThe, cuongDo, giamChuyenDong: reduceMotion })
  }, [mon, bienThe, cuongDo, reduceMotion])

  useLayoutEffect(() => {
    if (lanQuet > 0) bo.current?.quetSang(false)
  }, [lanQuet])

  const nhanTrangThai = trangThai?.chu
    ? <span className="expiry" data-tone={trangThai.kieu ?? 'thuong'}>{trangThai.chu}</span>
    : null
  const chuThe = <div><span className="short-label">Chủ thẻ</span><strong className="owner" data-empty={!tenIn || undefined}>{tenIn || 'TÊN CỦA EM'}</strong></div>
  const hanThe = han?.giaTri ? <div className="expiry-date"><span className="short-label">{han.nhan}</span><strong>{han.giaTri}</strong></div> : null

  function quetSang() {
    datMatSau(false)
    bo.current?.quetSang(matSau)
  }

  return <section className="showcase" data-subject={mon} data-flipped={matSau || undefined} ref={khung}
    aria-label={`Thẻ Đỗ Đại Học môn ${TEN_MON[mon]} lớp ${khoi}`}>
    <div className="deck" ref={deck}>
      <div className="card-motion">
        <div className="flip">
          <div className="front face" data-style={bienThe} aria-hidden={matSau} inert={matSau}>
            <span className="texture" aria-hidden="true" />
            <span className="foil" aria-hidden="true" />
            <canvas className="scene" ref={canvas} aria-hidden="true" />
            <span className="scan" aria-hidden="true" />
            {bienThe === 'holo' && <article className="layout-holo design" data-layout="holo">
              <div className="card-brand">DODAIHOC.VN</div>
              <div className="headline">
                <div className="short-label">Thẻ đỗ đại học</div>
                <div className="card-title">{tieuDe}</div>
                {nhanTrangThai}
                {chiSo && <span className="debt"><strong className="value">{chiSo.giaTri}</strong>{' '}{chiSo.moTaGon || [chiSo.donVi, chiSo.nhan].filter(Boolean).join(' ')}</span>}
              </div>
              <div className="foot">{chuThe}{hanThe}</div>
            </article>}
            {bienThe === 'metal' && <article className="layout-metal design" data-layout="metal">
              <div className="identity"><span className="card-title">{tieuDe}</span><span className="card-brand">DODAIHOC.VN</span></div>
              <div className="ledger">
                {chiSo && <><div className="short-label">{chiSo.nhan}</div><div className="debt"><strong className="value">{chiSo.giaTri}</strong>{' '}<span className="short-label">{chiSo.donVi}</span></div></>}
                {nhanTrangThai}
              </div>
              <div className="foot">{chuThe}{hanThe}</div>
            </article>}
            {bienThe === 'pearl' && <article className="layout-pearl design" data-layout="pearl">
              <div>
                <div className="card-brand">DODAIHOC.VN</div>
                <div className="card-title">{tieuDe}</div>
                {nhanTrangThai}
              </div>
              <div className="tray">
                {chiSo ? <div><span className="short-label">{chiSo.nhan}</span><strong className="value">{chiSo.giaTri}</strong></div> : <span />}
                {chuThe}{hanThe}
              </div>
            </article>}
          </div>
          <div className="back face" aria-hidden={!matSau} inert={!matSau}>
            <article className="design">
              <div><div className="card-brand">DODAIHOC.VN</div><h2 className="back-name">{tieuDe}{tenIn && ' · ' + tenIn}</h2></div>
              {thongKe.length ? <dl className="statistics">{thongKe.map(({ nhan, giaTri, donVi }, index) =>
                <div key={index}><dt>{nhan}</dt><dd>{giaTri}{donVi && ' ' + donVi}</dd></div>,
              )}</dl> : <span />}
              <div className="foot">{nhanTrangThai}{hanThe}</div>
            </article>
          </div>
        </div>
      </div>
      {onMoBanDo && <button type="button" className="open-map" aria-label="Thẻ Đỗ Đại Học của em. Bấm để mở Bản đồ."
        onPointerDown={event => { lanCham.current = { x: event.clientX, y: event.clientY, keo: false } }}
        onPointerMove={event => {
          const cham = lanCham.current
          if (cham && Math.hypot(event.clientX - cham.x, event.clientY - cham.y) > 9) cham.keo = true
        }}
        onPointerCancel={() => { if (lanCham.current) lanCham.current.keo = true }}
        onClick={event => {
          event.stopPropagation()
          const laKeo = event.detail > 0 && lanCham.current?.keo
          lanCham.current = null
          if (!laKeo) onMoBanDo()
        }} />}
    </div>
    {dieuKhien && <div className="actions" onClick={event => event.stopPropagation()} onKeyDown={event => event.stopPropagation()}>
      <button type="button" className="primary" onClick={quetSang}>✦ Thử quét sáng</button>
      <button type="button" aria-pressed={matSau} onClick={() => datMatSau(!matSau)}>{matSau ? 'Về mặt trước' : 'Lật mặt sau'}</button>
      <NutNghiengMay />
      <span className="visually-hidden" role="status">{matSau ? 'Mặt sau thẻ' : 'Mặt trước thẻ'}</span>
    </div>}
  </section>
}
