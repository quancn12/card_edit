export function taoAmDauDoc() {
  const Audio = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Audio) return null
  const ctx = new Audio()

  function not(tanSo: number, luc: number, dai: number, amLuong: number, kieu: OscillatorType, cuoi = tanSo) {
    const nen = ctx.createOscillator()
    const doLon = ctx.createGain()
    nen.type = kieu
    nen.frequency.setValueAtTime(tanSo, luc)
    nen.frequency.exponentialRampToValueAtTime(cuoi, luc + dai)
    doLon.gain.setValueAtTime(.001, luc)
    doLon.gain.exponentialRampToValueAtTime(amLuong, luc + .008)
    doLon.gain.exponentialRampToValueAtTime(.001, luc + dai)
    nen.connect(doLon)
    doLon.connect(ctx.destination)
    nen.start(luc)
    nen.stop(luc + dai + .012)
  }

  return {
    mo: () => ctx.resume(),
    phat() {
      if (ctx.state !== 'running') return
      const luc = ctx.currentTime + .01
      not(230, luc, .074, .062, 'triangle', 108)
      not(1170, luc, .047, .024, 'sine', 580)
      not(659.25, luc + .16, .14, .049, 'sine')
      not(987.77, luc + .22, .19, .037, 'sine')
    },
    dong: () => { void ctx.close().catch(() => {}) },
  }
}
