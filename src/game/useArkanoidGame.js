import { useCallback, useEffect, useRef, useState } from 'react'
import { GAME_WIDTH } from './gameConfig'
import {
  advanceLevel,
  createGame,
  drawGame,
  setPaddlePosition,
  stepGame,
} from './gameEngine'
import { createSoundEngine } from './soundEngine'

function getStats(game) {
  return {
    level: game.level,
    lives: game.lives,
    score: game.score,
  }
}

export function useArkanoidGame() {
  const canvasRef = useRef(null)
  const gameRef = useRef(createGame())
  const statusRef = useRef('ready')
  const keysRef = useRef({ left: false, right: false })
  const soundRef = useRef(createSoundEngine())
  const [status, setStatus] = useState('ready')
  const [stats, setStats] = useState({ level: 1, lives: 3, score: 0 })
  const [soundEnabled, setSoundEnabled] = useState(true)

  const changeStatus = useCallback((nextStatus) => {
    statusRef.current = nextStatus
    setStatus(nextStatus)
  }, [])

  const publishStats = useCallback(() => {
    setStats(getStats(gameRef.current))
  }, [])

  const drawCurrentGame = useCallback(() => {
    const context = canvasRef.current?.getContext('2d')
    if (context) drawGame(context, gameRef.current)
  }, [])

  const startGame = useCallback(() => {
    soundRef.current.unlock()
    soundRef.current.play('start')
    if (statusRef.current === 'paused') {
      changeStatus('playing')
      return
    }

    if (statusRef.current === 'won') {
      advanceLevel(gameRef.current)
    } else if (statusRef.current === 'lost') {
      gameRef.current = createGame()
    }

    changeStatus('playing')
    publishStats()
  }, [changeStatus, publishStats])

  const pauseGame = useCallback(() => {
    if (statusRef.current === 'playing') {
      soundRef.current.play('paddle')
      changeStatus('paused')
    } else if (statusRef.current === 'paused') {
      soundRef.current.unlock()
      soundRef.current.play('start')
      changeStatus('playing')
    }
  }, [changeStatus])

  const resetGame = useCallback(() => {
    gameRef.current = createGame()
    publishStats()
    drawCurrentGame()
    changeStatus('ready')
  }, [changeStatus, drawCurrentGame, publishStats])

  const toggleSound = useCallback(() => {
    setSoundEnabled((enabled) => {
      const nextEnabled = !enabled
      soundRef.current.setMuted(!nextEnabled)
      if (nextEnabled) soundRef.current.unlock()
      return nextEnabled
    })
  }, [])

  const movePaddle = useCallback((clientX, canvas) => {
    const bounds = canvas.getBoundingClientRect()
    if (!bounds.width) return
    const position = ((clientX - bounds.left) / bounds.width) * GAME_WIDTH
    const game = gameRef.current
    setPaddlePosition(game, position)
    if (statusRef.current === 'ready') {
      game.ball.x = game.paddleX + game.paddleWidth / 2
    }
    if (statusRef.current !== 'playing') drawCurrentGame()
  }, [drawCurrentGame])

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return undefined

    let animationFrame
    let previousTime = 0
    let previousStatsTime = 0

    const renderFrame = (time) => {
      const delta = previousTime ? (time - previousTime) / (1000 / 60) : 1
      previousTime = time
      const game = gameRef.current

      if (statusRef.current === 'playing') {
        const keyDirection = Number(keysRef.current.right) - Number(keysRef.current.left)
        if (keyDirection) {
          setPaddlePosition(
            game,
            game.paddleX + keyDirection * 6 * Math.min(delta, 2) + game.paddleWidth / 2,
          )
        }

        const event = stepGame(game, delta)
        const gameEvents = game.events || []
        gameEvents.forEach((gameEvent) => soundRef.current.play(gameEvent))
        game.events = []
        if (event) soundRef.current.play(event)
        if (event === 'game-over') changeStatus('lost')
        else if (event === 'level-complete') changeStatus('won')
        else if (event === 'life-lost') changeStatus('ready')
        if (event) publishStats()
      }

      drawGame(context, game)
      if (statusRef.current === 'playing' && time - previousStatsTime > 100) {
        publishStats()
        previousStatsTime = time
      }

      if (statusRef.current === 'playing') {
        animationFrame = window.requestAnimationFrame(renderFrame)
      }
    }

    renderFrame(0)
    return () => window.cancelAnimationFrame(animationFrame)
  }, [status, changeStatus, publishStats])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
        keysRef.current.left = true
        event.preventDefault()
      } else if (event.code === 'ArrowRight' || event.code === 'KeyD') {
        keysRef.current.right = true
        event.preventDefault()
      } else if (event.code === 'Space') {
        event.preventDefault()
        if (event.repeat) return
        if (statusRef.current === 'playing') pauseGame()
        else startGame()
      } else if (event.code === 'Escape' && statusRef.current === 'playing') {
        pauseGame()
      }
    }

    const handleKeyUp = (event) => {
      if (event.code === 'ArrowLeft' || event.code === 'KeyA') keysRef.current.left = false
      if (event.code === 'ArrowRight' || event.code === 'KeyD') keysRef.current.right = false
    }

    const handleBlur = () => {
      keysRef.current.left = false
      keysRef.current.right = false
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    window.addEventListener('blur', handleBlur)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      window.removeEventListener('blur', handleBlur)
    }
  }, [pauseGame, startGame])

  return {
    canvasRef,
    status,
    stats,
    startGame,
    pauseGame,
    resetGame,
    movePaddle,
    soundEnabled,
    toggleSound,
  }
}
