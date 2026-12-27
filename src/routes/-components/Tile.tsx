import type { Piece } from '#/lib/shared.ts'
import { Box, Text } from '@mantine/core'
import { SmileyIcon } from '@phosphor-icons/react'

// Deeper, more saturated inks than the CSS named colors, closer to the
// printed tiles.
const DISPLAY_COLOR: Record<
  Extract<Piece, { type: 'standard' }>['color'],
  string
> = {
  blue: '#1f4fc4',
  red: '#d6262b',
  orange: '#f08a12',
  black: '#1c1c1c',
}

const Tile = ({ piece }: { piece: Piece }) => {
  const inside =
    piece.type === 'standard' ? (
      <Text
        style={{
          color: DISPLAY_COLOR[piece.color],
          fontSize: 40,
          fontWeight: 900,
          lineHeight: 1,
        }}
      >
        {piece.number}
      </Text>
    ) : (
      <SmileyIcon size={44} weight="bold" color={DISPLAY_COLOR.black} />
    )

  return (
    <Box
      style={{
        width: 64,
        height: 88,
        borderRadius: 8,
        background: '#f3eedf',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '8px 0 10px',
        userSelect: 'none',
      }}
    >
      {inside}
      <Box
        style={{
          width: 20,
          height: 20,
          borderRadius: '50%',
          background: '#eee8d6',
          boxShadow:
            'inset 0 2px 3px rgba(0, 0, 0, 0.12), 0 1px 0 rgba(255, 255, 255, 0.8)',
        }}
      />
    </Box>
  )
}

export default Tile
