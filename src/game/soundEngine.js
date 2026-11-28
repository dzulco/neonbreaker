export function createSoundEngine() {
  let context = null
  let muted = false

  const getContext = () => {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext
      if (!AudioContext) return null
      context = new AudioContext()
    }
    if (context.state === 'suspended') context.resume()
    return context
  }

  const tone = (frequency, duration, volume = 0.08, type = 'sine', delay = 0) => {
    if (muted) return
    const audioContext = getContext()
    if (!audioContext) return

    const start = audioContext.currentTime + delay
    const oscillator = audioContext.createOscillator()
    const gain = audioContext.createGain()
    oscillator.type = type
    oscillator.frequency.setValueAtTime(frequency, start)
    gain.gain.setValueAtTime(volume, start)
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration)
    oscillator.connect(gain)
    gain.connect(audioContext.destination)
    oscillator.start(start)
    oscillator.stop(start + duration)
  }

  return {
    unlock() {
      getContext()
    },
    setMuted(nextMuted) {
      muted = nextMuted
      if (!muted) getContext()
    },
    play(event) {
      if (muted) return
      if (event === 'wall' || event === 'paddle') {
        tone(event === 'paddle' ? 240 : 180, 0.07, 0.088, 'square')
      } else if (event === 'brick') {
        tone(620, 0.08, 0.12, 'triangle')
        tone(820, 0.06, 0.072, 'triangle', 0.035)
      } else if (event === 'special') {
        tone(520, 0.1, 0.12, 'triangle')
        tone(780, 0.12, 0.11, 'triangle', 0.07)
      } else if (event === 'multi') {
        tone(440, 0.1, 0.12, 'triangle')
        tone(660, 0.1, 0.12, 'triangle', 0.06)
        tone(880, 0.14, 0.11, 'triangle', 0.12)
      } else if (event === 'life-lost') {
        tone(220, 0.18, 0.14, 'sawtooth')
        tone(150, 0.24, 0.11, 'sawtooth', 0.14)
      } else if (event === 'level-complete') {
        tone(440, 0.12, 0.11, 'triangle')
        tone(660, 0.12, 0.11, 'triangle', 0.12)
        tone(880, 0.18, 0.11, 'triangle', 0.24)
      } else if (event === 'game-over') {
        tone(300, 0.16, 0.13, 'sawtooth')
        tone(220, 0.16, 0.13, 'sawtooth', 0.16)
        tone(140, 0.28, 0.13, 'sawtooth', 0.32)
      } else if (event === 'start') {
        tone(330, 0.08, 0.1, 'triangle')
        tone(440, 0.12, 0.1, 'triangle', 0.08)
      }
    },
  }
}
