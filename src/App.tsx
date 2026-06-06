import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  canPlacePair,
  createActivePair,
  createEmptyBoard,
  getHardDropPair,
  getPairCells,
  lockPair,
  movePair,
  resolveChains,
  rotatePair,
} from './game/logic'
import { createRandomPair } from './game/random'
import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  type ActivePair,
  type Board,
  type ColorPair,
} from './game/types'

interface GameState {
  board: Board
  active: ActivePair
  next: ColorPair
  score: number
  chain: number
  bestChain: number
  gameOver: boolean
}

type GameAction =
  | 'left'
  | 'right'
  | 'down'
  | 'rotateLeft'
  | 'rotateRight'
  | 'hardDrop'

function createInitialGame(): GameState {
  const first = createRandomPair()

  return {
    board: createEmptyBoard(),
    active: createActivePair(first.pivot, first.satellite),
    next: createRandomPair(),
    score: 0,
    chain: 0,
    bestChain: 0,
    gameOver: false,
  }
}

function settlePair(
  state: GameState,
  pair: ActivePair,
  dropBonus = 0,
): GameState {
  const locked = lockPair(state.board, pair)
  const result = resolveChains(locked.board)
  const active = createActivePair(state.next.pivot, state.next.satellite)
  const gameOver = locked.overflowed || !canPlacePair(result.board, active)

  return {
    ...state,
    board: result.board,
    active,
    next: createRandomPair(),
    score: state.score + result.score + dropBonus,
    chain: result.chainCount,
    bestChain: Math.max(state.bestChain, result.chainCount),
    gameOver,
  }
}

function Block({ color, small = false }: { color: string; small?: boolean }) {
  return (
    <span
      className={`block block--${color}${small ? ' block--small' : ''}`}
      aria-hidden="true"
    />
  )
}

function NextPair({ pair }: { pair: ColorPair }) {
  return (
    <div className="next-pair" aria-label={`次の色は${pair.satellite}と${pair.pivot}`}>
      <Block color={pair.satellite} small />
      <Block color={pair.pivot} small />
    </div>
  )
}

function App() {
  const [game, setGame] = useState<GameState>(createInitialGame)

  const restart = useCallback(() => {
    setGame(createInitialGame())
  }, [])

  const performAction = useCallback((action: GameAction) => {
    setGame((current) => {
      if (current.gameOver) {
        return current
      }

      if (action === 'left' || action === 'right') {
        const moved = movePair(
          current.board,
          current.active,
          action === 'left' ? -1 : 1,
          0,
        )
        return moved ? { ...current, active: moved } : current
      }

      if (action === 'rotateLeft' || action === 'rotateRight') {
        const rotated = rotatePair(
          current.board,
          current.active,
          action === 'rotateLeft' ? -1 : 1,
        )
        return rotated ? { ...current, active: rotated } : current
      }

      if (action === 'hardDrop') {
        const dropped = getHardDropPair(current.board, current.active)
        const distance = dropped.y - current.active.y
        return settlePair(current, dropped, Math.max(0, distance) * 2)
      }

      const moved = movePair(current.board, current.active, 0, 1)
      return moved
        ? { ...current, active: moved, score: current.score + 1 }
        : settlePair(current, current.active)
    })
  }, [])

  useEffect(() => {
    if (game.gameOver) {
      return
    }

    const fallDelay = Math.max(280, 760 - Math.floor(game.score / 500) * 35)
    const timer = window.setInterval(() => performAction('down'), fallDelay)
    return () => window.clearInterval(timer)
  }, [game.gameOver, game.score, performAction])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const actions: Partial<Record<string, GameAction>> = {
        ArrowLeft: 'left',
        ArrowRight: 'right',
        ArrowDown: 'down',
        ArrowUp: 'rotateRight',
        x: 'rotateRight',
        X: 'rotateRight',
        z: 'rotateLeft',
        Z: 'rotateLeft',
        ' ': 'hardDrop',
      }
      const action = actions[event.key]

      if (action) {
        event.preventDefault()
        performAction(action)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [performAction])

  const visibleCells = useMemo(() => {
    const cells = new Map<string, string>()

    game.board.forEach((row, y) => {
      row.forEach((color, x) => {
        if (color) {
          cells.set(`${x}-${y}`, color)
        }
      })
    })

    if (!game.gameOver) {
      getPairCells(game.active).forEach(({ x, y, color }) => {
        if (y >= 0) {
          cells.set(`${x}-${y}`, color)
        }
      })
    }

    return cells
  }, [game.active, game.board, game.gameOver])

  const controls: Array<{
    action: GameAction
    label: string
    symbol: string
    className?: string
  }> = [
    { action: 'left', label: '左', symbol: '←' },
    { action: 'down', label: '下', symbol: '↓' },
    { action: 'right', label: '右', symbol: '→' },
    { action: 'rotateLeft', label: '左回転', symbol: '↶' },
    { action: 'hardDrop', label: '落とす', symbol: '⇊', className: 'control--drop' },
    { action: 'rotateRight', label: '右回転', symbol: '↷' },
  ]

  return (
    <main className="app-shell">
      <header className="title-area">
        <p className="eyebrow">CONNECT. CLEAR. CHAIN.</p>
        <h1>Color Drop <span>Puzzle</span></h1>
      </header>

      <section className="game-layout">
        <aside className="panel stats-panel">
          <div className="stat">
            <span className="stat__label">SCORE</span>
            <strong>{game.score.toLocaleString()}</strong>
          </div>
          <div className="stat-row">
            <div className="stat stat--compact">
              <span className="stat__label">CHAIN</span>
              <strong>{game.chain}</strong>
            </div>
            <div className="stat stat--compact">
              <span className="stat__label">BEST</span>
              <strong>{game.bestChain}</strong>
            </div>
          </div>
          <div className="next-box">
            <span className="stat__label">NEXT</span>
            <NextPair pair={game.next} />
          </div>
          <button className="restart-button" type="button" onClick={restart}>
            リスタート
          </button>
        </aside>

        <div className="board-frame">
          <div
            className="board"
            role="grid"
            aria-label={`${BOARD_WIDTH}列${BOARD_HEIGHT}行のゲーム盤`}
          >
            {Array.from({ length: BOARD_HEIGHT * BOARD_WIDTH }, (_, index) => {
              const x = index % BOARD_WIDTH
              const y = Math.floor(index / BOARD_WIDTH)
              const color = visibleCells.get(`${x}-${y}`)

              return (
                <div className="cell" role="gridcell" key={`${x}-${y}`}>
                  {color && <Block color={color} />}
                </div>
              )
            })}
          </div>

          {game.gameOver && (
            <div className="game-over" role="dialog" aria-modal="true">
              <p>FINAL SCORE</p>
              <strong>{game.score.toLocaleString()}</strong>
              <h2>GAME OVER</h2>
              <button type="button" onClick={restart}>もう一度遊ぶ</button>
            </div>
          )}
        </div>

        <aside className="panel help-panel">
          <span className="stat__label">HOW TO PLAY</span>
          <p>同じ色を上下左右に4つ以上つなげよう。連鎖するほど高得点。</p>
          <dl className="key-list">
            <div><dt>← →</dt><dd>左右移動</dd></div>
            <div><dt>↓</dt><dd>下移動</dd></div>
            <div><dt>↑ / X</dt><dd>右回転</dd></div>
            <div><dt>Z</dt><dd>左回転</dd></div>
            <div><dt>SPACE</dt><dd>落とす</dd></div>
          </dl>
        </aside>
      </section>

      <section className="mobile-controls" aria-label="ゲーム操作">
        {controls.map(({ action, label, symbol, className = '' }) => (
          <button
            className={`control-button ${className}`}
            type="button"
            key={action}
            onPointerDown={(event) => {
              event.preventDefault()
              performAction(action)
            }}
            aria-label={label}
          >
            <span>{symbol}</span>
            <small>{label}</small>
          </button>
        ))}
      </section>
    </main>
  )
}

export default App
