import { createPortal } from 'react-dom'
import { Box, Typography } from '@mui/material'
import { keyframes } from '@mui/material/styles'
import type { ReactionBubble } from 'hooks/useRoomSocket'
import type { ReactionPreferences } from 'hooks/useReactionPreferences'

// بالاتر از دیالوگ‌های MUI (۱۳۰۰) و overlayهای سفارشی
const REACTION_Z_INDEX = 9000

// ظاهر شدن سریع، ماندن، و محو شدن در انتها (مجموعاً ۳٫۶ ثانیه، هم‌زمان با حذف از state)
const bubbleLifeAnimation = keyframes`
  0%   { opacity: 0; transform: translateY(-10px) scale(0.95); }
  8%   { opacity: 1; transform: translateY(0) scale(1); }
  85%  { opacity: 1; }
  100% { opacity: 0; }
`

interface Props {
  reactions: ReactionBubble[]
  myUserId: string
  preferences: ReactionPreferences
}

export default function ReactionLayer({ reactions, myUserId, preferences }: Props) {
  if (!preferences.showBubbles) return null
  const visibleBubbles = reactions.filter((bubbleItem) => !(preferences.hideMature && bubbleItem.mature))
  if (!visibleBubbles.length) return null

  // portal: مستقیم در body، تا stacking contextهای والد جلویش را نگیرند
  return createPortal(
    <Box
      sx={{
        position: 'fixed', top: 8, left: 0, right: 0, zIndex: REACTION_Z_INDEX, pointerEvents: 'none',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.75,
      }}
    >
      {visibleBubbles.map((bubbleItem) => {
        const isMine = String(bubbleItem.playerId) === myUserId
        return (
          <Box
            key={bubbleItem.key}
            sx={{
              display: 'flex', alignItems: 'center', gap: 1, maxWidth: '88vw', px: 1.5, py: 0.75,
              borderRadius: 3, boxShadow: 3, animation: `${bubbleLifeAnimation} 3.6s ease forwards`,
              bgcolor: isMine ? 'primary.main' : 'background.paper',
              color: isMine ? 'primary.contrastText' : 'text.primary',
              border: 1, borderColor: isMine ? 'primary.main' : 'divider',
            }}
          >
            <Typography sx={{ fontSize: 26, lineHeight: 1 }}>{bubbleItem.glyph}</Typography>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="caption" sx={{ opacity: 0.75, display: 'block', lineHeight: 1.2 }}>
                {isMine ? 'شما' : bubbleItem.name}
              </Typography>
              <Typography variant="body2" sx={{ lineHeight: 1.3 }}>{bubbleItem.text}</Typography>
            </Box>
          </Box>
        )
      })}
    </Box>,
    document.body,
  )
}