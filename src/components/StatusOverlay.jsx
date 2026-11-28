import Button from './Button'

const messages = {
  ready: {
    eyebrow: 'NIVEL EN ESPERA',
    title: '¿Listo?',
    description: 'Pulsa jugar y mantén la bola en movimiento.',
    action: 'INICIAR PARTIDA',
  },
  paused: {
    eyebrow: 'PAUSA',
    title: 'Toma aire.',
    description: 'El tablero te espera.',
    action: 'SEGUIR JUGANDO',
  },
  won: {
    eyebrow: 'TABLERO LIMPIO',
    title: '¡Brillante!',
    description: 'Un nivel más. ¿Puedes con todos?',
    action: 'SIGUIENTE NIVEL',
  },
  lost: {
    eyebrow: 'FIN DE PARTIDA',
    title: '¡Casi!',
    description: 'Cada intento te acerca al récord.',
    action: 'VOLVER A JUGAR',
  },
}

function StatusOverlay({ status, onStart, onResume }) {
  if (status === 'playing') return null

  const message = messages[status]
  const handleAction = status === 'paused' ? onResume : onStart

  return (
    <div className="status-overlay">
      <div className="overlay-card">
        <span className="overlay-kicker"><span className="live-dot" /> {message.eyebrow}</span>
        <h2>{message.title}</h2>
        <p>{message.description}</p>
        <Button variant="overlay" onClick={handleAction}>
          <span aria-hidden="true">▶</span> {message.action}
        </Button>
      </div>
    </div>
  )
}

export default StatusOverlay
