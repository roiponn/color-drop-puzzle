import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  type ActivePair,
  type BlockColor,
  type Board,
  type ChainResult,
  type Orientation,
  type PairCell,
  type Position,
} from './types'

const ORIENTATION_OFFSET: Record<Orientation, Position> = {
  0: { x: 0, y: -1 },
  1: { x: 1, y: 0 },
  2: { x: 0, y: 1 },
  3: { x: -1, y: 0 },
}

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_HEIGHT }, () =>
    Array.from({ length: BOARD_WIDTH }, () => null),
  )
}

export function createActivePair(
  pivot: BlockColor,
  satellite: BlockColor,
): ActivePair {
  return {
    pivot,
    satellite,
    x: Math.floor(BOARD_WIDTH / 2) - 1,
    y: 0,
    orientation: 0,
  }
}

export function getPairCells(pair: ActivePair): [PairCell, PairCell] {
  const offset = ORIENTATION_OFFSET[pair.orientation]

  return [
    { x: pair.x, y: pair.y, color: pair.pivot },
    {
      x: pair.x + offset.x,
      y: pair.y + offset.y,
      color: pair.satellite,
    },
  ]
}

export function canPlacePair(board: Board, pair: ActivePair): boolean {
  return getPairCells(pair).every(({ x, y }) => {
    if (x < 0 || x >= BOARD_WIDTH || y >= BOARD_HEIGHT) {
      return false
    }

    return y < 0 || board[y][x] === null
  })
}

export function movePair(
  board: Board,
  pair: ActivePair,
  dx: number,
  dy: number,
): ActivePair | null {
  const moved = { ...pair, x: pair.x + dx, y: pair.y + dy }
  return canPlacePair(board, moved) ? moved : null
}

export function rotatePair(
  board: Board,
  pair: ActivePair,
  direction: -1 | 1,
): ActivePair | null {
  const orientation = ((pair.orientation + direction + 4) % 4) as Orientation
  const kicks: Position[] = [
    { x: 0, y: 0 },
    { x: -1, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: -1 },
  ]

  for (const kick of kicks) {
    const rotated = {
      ...pair,
      x: pair.x + kick.x,
      y: pair.y + kick.y,
      orientation,
    }

    if (canPlacePair(board, rotated)) {
      return rotated
    }
  }

  return null
}

export function getHardDropPair(board: Board, pair: ActivePair): ActivePair {
  let dropped = pair

  while (true) {
    const next = movePair(board, dropped, 0, 1)
    if (!next) {
      return dropped
    }
    dropped = next
  }
}

export function lockPair(
  board: Board,
  pair: ActivePair,
): { board: Board; overflowed: boolean } {
  const nextBoard = board.map((row) => [...row])
  let overflowed = false

  for (const { x, y, color } of getPairCells(pair)) {
    if (y < 0) {
      overflowed = true
    } else {
      nextBoard[y][x] = color
    }
  }

  return { board: nextBoard, overflowed }
}

export function applyGravity(board: Board): Board {
  const nextBoard = createEmptyBoard()

  for (let x = 0; x < BOARD_WIDTH; x += 1) {
    let targetY = BOARD_HEIGHT - 1

    for (let y = BOARD_HEIGHT - 1; y >= 0; y -= 1) {
      const color = board[y][x]
      if (color !== null) {
        nextBoard[targetY][x] = color
        targetY -= 1
      }
    }
  }

  return nextBoard
}

export function findConnectedGroups(board: Board): Position[][] {
  const visited = Array.from({ length: BOARD_HEIGHT }, () =>
    Array.from({ length: BOARD_WIDTH }, () => false),
  )
  const groups: Position[][] = []
  const directions: Position[] = [
    { x: 1, y: 0 },
    { x: -1, y: 0 },
    { x: 0, y: 1 },
    { x: 0, y: -1 },
  ]

  for (let y = 0; y < BOARD_HEIGHT; y += 1) {
    for (let x = 0; x < BOARD_WIDTH; x += 1) {
      const color = board[y][x]
      if (color === null || visited[y][x]) {
        continue
      }

      const group: Position[] = []
      const queue: Position[] = [{ x, y }]
      visited[y][x] = true

      for (let index = 0; index < queue.length; index += 1) {
        const current = queue[index]
        group.push(current)

        for (const direction of directions) {
          const nextX = current.x + direction.x
          const nextY = current.y + direction.y

          if (
            nextX < 0 ||
            nextX >= BOARD_WIDTH ||
            nextY < 0 ||
            nextY >= BOARD_HEIGHT ||
            visited[nextY][nextX] ||
            board[nextY][nextX] !== color
          ) {
            continue
          }

          visited[nextY][nextX] = true
          queue.push({ x: nextX, y: nextY })
        }
      }

      if (group.length >= 4) {
        groups.push(group)
      }
    }
  }

  return groups
}

export function clearGroups(board: Board, groups: Position[][]): Board {
  const nextBoard = board.map((row) => [...row])

  for (const group of groups) {
    for (const { x, y } of group) {
      nextBoard[y][x] = null
    }
  }

  return nextBoard
}

export function resolveChains(board: Board): ChainResult {
  let resolvedBoard = board.map((row) => [...row])
  let chainCount = 0
  let totalCleared = 0
  let score = 0
  const steps: ChainResult['steps'] = []

  while (true) {
    const groups = findConnectedGroups(resolvedBoard)
    if (groups.length === 0) {
      break
    }

    chainCount += 1
    const cleared = groups.reduce((total, group) => total + group.length, 0)
    const chainMultiplier = (chainCount * (chainCount + 1)) / 2
    const colorBonus = Math.max(1, groups.length)
    const points = cleared * 10 * chainMultiplier * colorBonus

    totalCleared += cleared
    score += points
    steps.push({ chain: chainCount, cleared, points })
    resolvedBoard = applyGravity(clearGroups(resolvedBoard, groups))
  }

  return {
    board: resolvedBoard,
    chainCount,
    totalCleared,
    score,
    steps,
  }
}
