import {
  BALL_RADIUS,
  BRICK_COLORS,
  BRICK_COLUMNS,
  BRICK_GAP,
  BRICK_HEIGHT,
  BRICK_ROWS,
  BRICK_TOP,
  GAME_HEIGHT,
  GAME_WIDTH,
  PADDLE_HEIGHT,
  PADDLE_WIDTH,
} from './gameConfig.js'

const PADDLE_Y = GAME_HEIGHT - 34
const SPECIAL_IMAGES = {
  grow: '/grow.svg',
  shrink: '/shrink.svg',
  multi: '/multi.svg',
}
const loadedSpecialImages = {}

function isBrickVisible(row, column, level) {
  const pattern = (level - 1) % 6

  if (pattern === 1) {
    return row === 0 || row === BRICK_ROWS - 1 || column === 0 || column === BRICK_COLUMNS - 1
  }
  if (pattern === 2) {
    return (row + column) % 2 === 0
  }
  if (pattern === 3) {
    const center = (BRICK_COLUMNS - 1) / 2
    return Math.abs(column - center) + row <= 5
  }
  if (pattern === 4) {
    return row === 0 || column === 0 || (row + column) % 4 !== 0
  }
  if (pattern === 5) {
    return row % 2 === 0 || column % 3 !== 1
  }
  return true
}

function createBricks(level) {
  const margin = 18
  const brickWidth =
    (GAME_WIDTH - margin * 2 - BRICK_GAP * (BRICK_COLUMNS - 1)) /
    BRICK_COLUMNS

  return Array.from({ length: BRICK_ROWS * BRICK_COLUMNS }, (_, index) => {
    const row = Math.floor(index / BRICK_COLUMNS)
    const column = index % BRICK_COLUMNS
    const visible = isBrickVisible(row, column, level)
    const specialPosition = (index + level * 5) % 17
    const special =
      visible && specialPosition === 2 ? 'grow' :
      visible && specialPosition === 7 ? 'shrink' :
      visible && specialPosition === 13 ? 'multi' :
      null

    return {
      x: margin + column * (brickWidth + BRICK_GAP),
      y: BRICK_TOP + row * (BRICK_HEIGHT + BRICK_GAP),
      width: brickWidth,
      height: BRICK_HEIGHT,
      color: BRICK_COLORS[(BRICK_ROWS - row - 1 + level - 1) % BRICK_COLORS.length],
      special,
      active: visible,
    }
  })
}

function createBall(paddleX, paddleWidth = PADDLE_WIDTH, level = 1) {
  const baseSpeed = 3.44
  const levelSpeed = baseSpeed + (level - 1) * 0.38
  const vx = levelSpeed * 0.58
  const vy = -levelSpeed * 0.82
  return {
    x: paddleX + paddleWidth / 2,
    y: PADDLE_Y - BALL_RADIUS - 1,
    vx,
    vy,
  }
}

export function createGame() {
  const paddleX = (GAME_WIDTH - PADDLE_WIDTH) / 2
  return {
    ball: createBall(paddleX),
    extraBalls: [],
    bricks: createBricks(1),
    level: 1,
    lives: 3,
    paddleX,
    paddleWidth: PADDLE_WIDTH,
    paddleColor: '#76fff1',
    score: 0,
    events: [],
  }
}

export function resetBall(game) {
  game.paddleX = (GAME_WIDTH - game.paddleWidth) / 2
  game.ball = createBall(game.paddleX, game.paddleWidth, game.level)
  game.extraBalls = []
}

export function setPaddlePosition(game, x) {
  game.paddleX = Math.max(0, Math.min(GAME_WIDTH - game.paddleWidth, x - game.paddleWidth / 2))
}

export function advanceLevel(game) {
  game.level += 1
  game.bricks = createBricks(game.level)
  game.extraBalls = []
  game.paddleWidth = PADDLE_WIDTH
  game.paddleColor = '#76fff1'
  resetBall(game)
  game.events = []
}

function activateSpecialBrick(game, brick) {
  if (brick.special === 'grow') {
    const center = game.paddleX + game.paddleWidth / 2
    game.paddleWidth = Math.min(126, game.paddleWidth * 1.28)
    game.paddleX = Math.max(0, Math.min(GAME_WIDTH - game.paddleWidth, center - game.paddleWidth / 2))
    game.paddleColor = '#75ff9d'
    game.events.push('special')
  } else if (brick.special === 'shrink') {
    const center = game.paddleX + game.paddleWidth / 2
    game.paddleWidth = Math.max(38, game.paddleWidth * 0.78)
    game.paddleX = Math.max(0, Math.min(GAME_WIDTH - game.paddleWidth, center - game.paddleWidth / 2))
    game.paddleColor = '#ff75a8'
    game.events.push('special')
  } else if (brick.special === 'multi') {
    const angle = [-0.55, 0.55]
    for (const offset of angle) {
      const speed = Math.max(4.5, Math.hypot(game.ball.vx, game.ball.vy))
      game.extraBalls.push({
        x: game.ball.x,
        y: game.ball.y,
        vx: Math.sin(offset) * speed,
        vy: -Math.cos(offset) * speed,
      })
    }
    game.paddleColor = '#ffd166'
    game.events.push('multi')
  }
}

export function stepGame(game, delta) {
  const ball = game.ball
  const previousX = ball.x
  const previousY = ball.y
  const speedScale = Math.min(delta, 2)
  const events = game.events || (game.events = [])

  ball.x += ball.vx * speedScale
  ball.y += ball.vy * speedScale

  if (ball.x - BALL_RADIUS <= 0) {
    ball.x = BALL_RADIUS
    ball.vx = Math.abs(ball.vx)
    events.push('wall')
  } else if (ball.x + BALL_RADIUS >= GAME_WIDTH) {
    ball.x = GAME_WIDTH - BALL_RADIUS
    ball.vx = -Math.abs(ball.vx)
    events.push('wall')
  }

  if (ball.y - BALL_RADIUS <= 0) {
    ball.y = BALL_RADIUS
    ball.vy = Math.abs(ball.vy)
    events.push('wall')
  }

  const paddleTop = PADDLE_Y
  if (
    ball.vy > 0 &&
    previousY + BALL_RADIUS <= paddleTop &&
    ball.y + BALL_RADIUS >= paddleTop &&
    ball.x + BALL_RADIUS >= game.paddleX &&
    ball.x - BALL_RADIUS <= game.paddleX + game.paddleWidth
  ) {
    const hitPosition =
      (ball.x - (game.paddleX + game.paddleWidth / 2)) / (game.paddleWidth / 2)
    const angle = hitPosition * (Math.PI / 3)
    const speed = Math.hypot(ball.vx, ball.vy)
    ball.vx = Math.sin(angle) * speed
    ball.vy = -Math.cos(angle) * speed
    ball.y = paddleTop - BALL_RADIUS
    events.push('paddle')
  }

  for (const brick of game.bricks) {
    if (!brick.active) continue

    const closestX = Math.max(brick.x, Math.min(ball.x, brick.x + brick.width))
    const closestY = Math.max(brick.y, Math.min(ball.y, brick.y + brick.height))
    const distanceX = ball.x - closestX
    const distanceY = ball.y - closestY

    if (distanceX * distanceX + distanceY * distanceY > BALL_RADIUS * BALL_RADIUS) {
      continue
    }

    brick.active = false
    game.score += (BRICK_ROWS - Math.floor((brick.y - BRICK_TOP) / (BRICK_HEIGHT + BRICK_GAP))) * 10
    activateSpecialBrick(game, brick)
    events.push('brick')

    if (Math.abs(previousY - ball.y) >= Math.abs(previousX - ball.x)) {
      ball.vy *= -1
    } else {
      ball.vx *= -1
    }

    if (game.bricks.every(({ active }) => !active)) return 'level-complete'
    break
  }

  for (let index = game.extraBalls.length - 1; index >= 0; index -= 1) {
    const extraBall = game.extraBalls[index]
    extraBall.x += extraBall.vx * speedScale
    extraBall.y += extraBall.vy * speedScale

    if (extraBall.x - BALL_RADIUS <= 0) {
      extraBall.x = BALL_RADIUS
      extraBall.vx = Math.abs(extraBall.vx)
    } else if (extraBall.x + BALL_RADIUS >= GAME_WIDTH) {
      extraBall.x = GAME_WIDTH - BALL_RADIUS
      extraBall.vx = -Math.abs(extraBall.vx)
    }

    if (extraBall.y - BALL_RADIUS <= 0) {
      extraBall.y = BALL_RADIUS
      extraBall.vy = Math.abs(extraBall.vy)
    }

    if (
      extraBall.vy > 0 &&
      extraBall.y + BALL_RADIUS >= PADDLE_Y &&
      extraBall.x + BALL_RADIUS >= game.paddleX &&
      extraBall.x - BALL_RADIUS <= game.paddleX + game.paddleWidth
    ) {
      const hitPosition =
        (extraBall.x - (game.paddleX + game.paddleWidth / 2)) / (game.paddleWidth / 2)
      const angle = hitPosition * (Math.PI / 3)
      const speed = Math.hypot(extraBall.vx, extraBall.vy)
      extraBall.vx = Math.sin(angle) * speed
      extraBall.vy = -Math.cos(angle) * speed
      extraBall.y = PADDLE_Y - BALL_RADIUS
      events.push('paddle')
    }

    for (const brick of game.bricks) {
      if (!brick.active) continue
      const closestX = Math.max(brick.x, Math.min(extraBall.x, brick.x + brick.width))
      const closestY = Math.max(brick.y, Math.min(extraBall.y, brick.y + brick.height))
      const distanceX = extraBall.x - closestX
      const distanceY = extraBall.y - closestY
      if (distanceX * distanceX + distanceY * distanceY > BALL_RADIUS * BALL_RADIUS) continue

      brick.active = false
      game.score += (BRICK_ROWS - Math.floor((brick.y - BRICK_TOP) / (BRICK_HEIGHT + BRICK_GAP))) * 10
      activateSpecialBrick(game, brick)
      extraBall.vy *= -1
      events.push('brick')
      if (game.bricks.every(({ active }) => !active)) return 'level-complete'
      break
    }

    if (extraBall.y - BALL_RADIUS > GAME_HEIGHT) {
      game.extraBalls.splice(index, 1)
    }
  }

  if (ball.y - BALL_RADIUS > GAME_HEIGHT) {
    game.lives -= 1
    if (game.lives <= 0) return 'game-over'
    resetBall(game)
    return 'life-lost'
  }

  return null
}

function drawBrick(context, brick) {
  context.save()
  context.shadowColor = `${brick.color}55`
  context.shadowBlur = 10
  context.fillStyle = brick.color
  context.beginPath()
  context.roundRect(brick.x, brick.y, brick.width, brick.height, 4)
  context.fill()
  context.shadowBlur = 0
  context.fillStyle = '#ffffff52'
  context.beginPath()
  context.roundRect(brick.x + 3, brick.y + 2, brick.width - 6, 2, 1)
  context.fill()
  if (brick.special) {
    let image = loadedSpecialImages[brick.special]
    if (!image) {
      image = new Image()
      image.src = SPECIAL_IMAGES[brick.special]
      loadedSpecialImages[brick.special] = image
    }
    if (image.complete && image.naturalWidth) {
      const iconSize = Math.min(16, brick.height - 4)
      context.drawImage(
        image,
        brick.x + brick.width / 2 - iconSize / 2,
        brick.y + brick.height / 2 - iconSize / 2,
        iconSize,
        iconSize,
      )
    }
  }
  context.restore()
}

export function drawGame(context, game) {
  context.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT)
  context.fillStyle = '#0c151b'
  context.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT)

  context.fillStyle = '#ffffff09'
  for (let x = 20; x < GAME_WIDTH; x += 24) {
    for (let y = 18; y < GAME_HEIGHT; y += 24) {
      context.fillRect(x, y, 1, 1)
    }
  }

  game.bricks.forEach((brick) => {
    if (brick.active) drawBrick(context, brick)
  })

  const paddleGradient = context.createLinearGradient(
    game.paddleX,
    PADDLE_Y,
    game.paddleX + game.paddleWidth,
    PADDLE_Y,
  )
  paddleGradient.addColorStop(0, game.paddleColor)
  paddleGradient.addColorStop(0.5, '#ffffff')
  paddleGradient.addColorStop(1, game.paddleColor)
  context.save()
  context.shadowColor = `${game.paddleColor}bb`
  context.shadowBlur = 18
  context.fillStyle = paddleGradient
  context.beginPath()
  context.roundRect(game.paddleX, PADDLE_Y, game.paddleWidth, PADDLE_HEIGHT, 6)
  context.fill()
  context.restore()

  const ballGlow = context.createRadialGradient(
    game.ball.x - 2,
    game.ball.y - 2,
    1,
    game.ball.x,
    game.ball.y,
    BALL_RADIUS * 2.4,
  )
  ballGlow.addColorStop(0, '#ffffff')
  ballGlow.addColorStop(0.45, '#aafff5')
  ballGlow.addColorStop(1, '#45efe000')
  context.fillStyle = ballGlow
  context.beginPath()
  context.arc(game.ball.x, game.ball.y, BALL_RADIUS * 2.4, 0, Math.PI * 2)
  context.fill()

  context.fillStyle = '#f2fffc'
  context.beginPath()
  context.arc(game.ball.x, game.ball.y, BALL_RADIUS - 1, 0, Math.PI * 2)
  context.fill()

  for (const extraBall of game.extraBalls) {
    const glow = context.createRadialGradient(
      extraBall.x - 2,
      extraBall.y - 2,
      1,
      extraBall.x,
      extraBall.y,
      BALL_RADIUS * 2.4,
    )
    glow.addColorStop(0, '#ffffff')
    glow.addColorStop(0.45, '#ffd166')
    glow.addColorStop(1, '#ffd16600')
    context.fillStyle = glow
    context.beginPath()
    context.arc(extraBall.x, extraBall.y, BALL_RADIUS * 2.4, 0, Math.PI * 2)
    context.fill()
  }
}
