export const BOARD_WIDTH = 6
export const BOARD_HEIGHT = 12

export const BLOCK_COLORS = ['coral', 'gold', 'mint', 'sky', 'violet'] as const

export type BlockColor = (typeof BLOCK_COLORS)[number]
export type Cell = BlockColor | null
export type Board = Cell[][]
export type Orientation = 0 | 1 | 2 | 3

export interface Position {
  x: number
  y: number
}

export interface ColorPair {
  pivot: BlockColor
  satellite: BlockColor
}

export interface ActivePair extends ColorPair {
  x: number
  y: number
  orientation: Orientation
}

export interface PairCell extends Position {
  color: BlockColor
}

export interface ChainStep {
  chain: number
  cleared: number
  points: number
}

export interface ChainResult {
  board: Board
  chainCount: number
  totalCleared: number
  score: number
  steps: ChainStep[]
}
