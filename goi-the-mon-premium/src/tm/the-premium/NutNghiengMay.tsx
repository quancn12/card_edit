import { useSyncExternalStore } from 'react'
import { theoDoiQuyenNghiengMay, trangThaiNghiengMay, xinQuyenNghiengMay } from './cam-bien-the'

const anLucTai = () => 'an' as const

export default function NutNghiengMay() {
  const quyen = useSyncExternalStore(theoDoiQuyenNghiengMay, trangThaiNghiengMay, anLucTai)
  if (quyen === 'an' || quyen === 'da-cap') return null
  if (quyen === 'bi-chan') return <small className="kh-nghieng-may" role="status">Có thể vuốt trên thẻ để đổi góc.</small>
  return <button type="button" className="kh-nghieng-may" disabled={quyen === 'dang-xin'} onClick={() => void xinQuyenNghiengMay()}>
    {quyen === 'dang-xin' ? 'Đang chờ quyền cảm biến…' : 'Bật nghiêng theo máy'}
  </button>
}
