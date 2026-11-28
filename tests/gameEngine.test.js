import assert from 'node:assert/strict'
import test from 'node:test'
import { advanceLevel, createGame, stepGame } from '../src/game/gameEngine.js'
import { BRICK_HEIGHT, BRICK_TOP, GAME_HEIGHT } from '../src/game/gameConfig.js'

test('the ball bounces off the left wall', () => {
  const game = createGame()
  game.ball = { x: 7, y: 200, vx: -4, vy: 0 }

  stepGame(game, 1)

  assert.equal(game.ball.x, 6)
  assert.equal(game.ball.vx, 4)
})

test('hitting a brick awards points and removes that brick', () => {
  const game = createGame()
  const brick = game.bricks[0]
  game.ball = {
    x: brick.x + brick.width / 2,
    y: BRICK_TOP + BRICK_HEIGHT + 7,
    vx: 0,
    vy: -5,
  }

  stepGame(game, 1)

  assert.equal(game.score, 50)
  assert.equal(brick.active, false)
})

test('losing the final life ends the game', () => {
  const game = createGame()
  game.lives = 1
  game.ball = { x: 200, y: GAME_HEIGHT + 7, vx: 0, vy: 1 }

  const event = stepGame(game, 1)

  assert.equal(event, 'game-over')
  assert.equal(game.lives, 0)
})

test('special bricks grow the paddle and add extra balls', () => {
  const game = createGame()
  const growBrick = game.bricks.find((brick) => brick.special === 'grow')
  const originalWidth = game.paddleWidth
  game.ball = {
    x: growBrick.x + growBrick.width / 2,
    y: growBrick.y + growBrick.height + 7,
    vx: 0,
    vy: -5,
  }

  stepGame(game, 1)

  assert.ok(game.paddleWidth > originalWidth)
  assert.equal(game.paddleColor, '#75ff9d')
})

test('multi-ball brick creates two extra balls', () => {
  const game = createGame()
  const multiBrick = game.bricks.find((brick) => brick.special === 'multi')
  game.ball = {
    x: multiBrick.x + multiBrick.width / 2,
    y: multiBrick.y + multiBrick.height + 7,
    vx: 0,
    vy: -5,
  }

  stepGame(game, 1)

  assert.equal(game.extraBalls.length, 2)
})

test('advancing level creates a new board and resets paddle effects', () => {
  const game = createGame()
  game.level = 1
  game.paddleWidth = 126
  game.paddleColor = '#75ff9d'
  const firstLevelSpeed = Math.hypot(game.ball.vx, game.ball.vy)

  advanceLevel(game)

  assert.equal(game.level, 2)
  assert.equal(game.paddleWidth, 76)
  assert.equal(game.extraBalls.length, 0)
  assert.ok(game.bricks.some((brick) => !brick.active))
  assert.ok(Math.hypot(game.ball.vx, game.ball.vy) > firstLevelSpeed)
})
