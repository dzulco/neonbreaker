function ScorePanel({ stats }) {
  return (
    <div className="score-panel">
      <div className="score-cell score-total">
        <span className="score-label">PUNTOS</span>
        <strong>{String(stats.score).padStart(5, '0')}</strong>
      </div>
      <div className="score-cell">
        <span className="score-label">NIVEL</span>
        <strong>{String(stats.level).padStart(2, '0')}</strong>
      </div>
      <div className="score-cell lives-cell">
        <span className="score-label">VIDAS</span>
        <strong aria-label={`${stats.lives} vidas`}>
          {Array.from({ length: 3 }, (_, index) => (
            <span
              key={index}
              className={`life-icon${index < stats.lives ? ' is-active' : ''}`}
              aria-hidden="true"
            />
          ))}
        </strong>
      </div>
    </div>
  )
}

export default ScorePanel
