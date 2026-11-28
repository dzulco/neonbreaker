import Button from './Button'

function GameActions({ status, onStart, onPause, onReset }) {
  return (
    <div className="game-actions">
      {status === 'playing' ? (
        <Button variant="secondary" onClick={onPause}>
          <span aria-hidden="true">Ⅱ</span> PAUSAR
        </Button>
      ) : (
        <Button onClick={onStart}>
          <span aria-hidden="true">▶</span>
          {status === 'paused' ? 'CONTINUAR' : status === 'won' ? 'SIGUIENTE NIVEL' : 'JUGAR'}
        </Button>
      )}
      <Button variant="secondary" className="reset-button" onClick={onReset}>
        REINICIAR
      </Button>
    </div>
  )
}

export default GameActions
