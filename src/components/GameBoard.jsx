import { GAME_HEIGHT, GAME_WIDTH } from '../game/gameConfig'

function GameBoard({ canvasRef, onMove, onPress, status }) {
  const handlePointerMove = (event) => {
    onMove(event.clientX, event.currentTarget)
  }

  const handlePointerDown = (event) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    onMove(event.clientX, event.currentTarget)
    if (status === 'ready') onPress()
  }

  return (
    <canvas
      ref={canvasRef}
      className="game-canvas"
      width={GAME_WIDTH}
      height={GAME_HEIGHT}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      aria-label="Tablero del juego. Arrastra para mover la plataforma."
      role="img"
    />
  )
}

export default GameBoard
