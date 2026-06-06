import { BLOCK_COLORS, type BlockColor, type ColorPair } from './types'

export function randomColor(): BlockColor {
  return BLOCK_COLORS[Math.floor(Math.random() * BLOCK_COLORS.length)]
}

export function createRandomPair(): ColorPair {
  return {
    pivot: randomColor(),
    satellite: randomColor(),
  }
}
