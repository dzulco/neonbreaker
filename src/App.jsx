import { useArkanoidGame } from './game/useArkanoidGame'
import GameActions from './components/GameActions'
import GameBoard from './components/GameBoard'
import ScorePanel from './components/ScorePanel'
import StatusOverlay from './components/StatusOverlay'
import './App.css'

function App() {
  const {
    canvasRef,
    status,
    stats,
    startGame,
    pauseGame,
    resetGame,
    movePaddle,
    soundEnabled,
    toggleSound,
  } = useArkanoidGame()

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Neon Breaker inicio">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span>NEON<span className="brand-light">BREAKER</span></span>
        </a>
        <div className="topbar-actions">
          <button
            type="button"
            className="sound-button"
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Silenciar sonido' : 'Activar sonido'}
            aria-pressed={soundEnabled}
          >
            <span aria-hidden="true">{soundEnabled ? '♪' : '×'}</span>
            {soundEnabled ? 'SONIDO' : 'SILENCIO'}
          </button>
          <span className="topbar-label">ARCADE · 001</span>
        </div>
      </header>

      <section className="game-layout" aria-label="Juego Neon Breaker">
        <div className="intro">
          <p className="eyebrow"><span className="live-dot" /> LISTO PARA JUGAR</p>
          <h1>Rompe todos<br /><span>los bloques.</span></h1>
          <p className="intro-copy">
            Mantén la bola en juego y limpia el tablero. Cada rebote cuenta.
          </p>
        </div>

        <div className="game-column">
          <ScorePanel stats={stats} />
          <div className="board-frame">
            <GameBoard
              canvasRef={canvasRef}
              onMove={movePaddle}
              onPress={startGame}
              status={status}
            />
            <StatusOverlay
              status={status}
              onStart={startGame}
              onResume={startGame}
            />
          </div>
          <GameActions
            status={status}
            onStart={startGame}
            onPause={pauseGame}
            onReset={resetGame}
          />
          <div className="play-hint">
            <span className="hint-key">←</span>
            <span className="hint-key">→</span>
            <span>MOVER</span>
            <span className="hint-separator">·</span>
            <span className="hint-key hint-space">ESPACIO</span>
            <span>PAUSA</span>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <span>HECHO PARA UNA PARTIDA MÁS</span>
        <span className="footer-status"><span className="live-dot" /> SISTEMA EN LÍNEA</span>
      </footer>
    </main>
  )
}

export default App
