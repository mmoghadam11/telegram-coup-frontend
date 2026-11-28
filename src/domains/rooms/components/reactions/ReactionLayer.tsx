import { createPortal } from 'react-dom'
import { Box, Paper, Typography } from '@mui/material'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { ReactionBubble } from 'hooks/useRoomSocket'
import type { ReactionPreferences } from 'hooks/useReactionPreferences'

// بالاتر از دیالوگ‌های MUI (۱۳۰۰) و overlayهای سفارشی
const REACTION_Z_INDEX = 9000
// فاصله‌ی حباب‌ها از بالای صفحه؛ اگر هنوز بالا یا پایین است فقط همین را عوض کن
const REACTION_TOP = '30%'
// وقتی سرور رنگی نفرستاده باشد
const FALLBACK_COLOR = '#9AA0A6'

interface Props {
  reactions: ReactionBubble[]
  myUserId: string
  preferences: ReactionPreferences
}

export default function ReactionLayer({ reactions, myUserId, preferences }: Props) {
  const shouldReduceMotion = useReducedMotion()
  const visibleBubbles = preferences.showBubbles
    ? reactions.filter((bubbleItem) => !(preferences.hideMature && bubbleItem.mature))
    : []

  // portal: مستقیم در body، تا stacking contextهای والد جلویش را نگیرند
  return createPortal(
    <Box
      sx={{
        position: 'fixed', top: REACTION_TOP, left: 0, right: 0, zIndex: REACTION_Z_INDEX, pointerEvents: 'none',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.75,
      }}
    >
      <AnimatePresence>
        {visibleBubbles.map((bubbleItem) => {
          const isMine = String(bubbleItem.playerId) === myUserId
          const bubbleColor = bubbleItem.color ?? FALLBACK_COLOR
          return (
            <motion.div
              key={bubbleItem.key}
              layout
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: shouldReduceMotion ? 0 : -10 }}
              transition={{ duration: 0.3 }}
              style={{ maxWidth: '88vw' }}
            >
              <Paper
                elevation={6}
                sx={{
                  px: 1.25, py: 0.5, borderRadius: 3, display: 'flex', alignItems: 'center', gap: 0.75,
                  boxShadow: `1px 1px 7px ${bubbleColor}`,
                }}
              >
                <Typography sx={{ fontSize: 22, lineHeight: 1 }}>{bubbleItem.glyph}</Typography>
                <Typography variant="body2">
                  <b style={{ color: bubbleColor }}>{isMine ? 'شما' : bubbleItem.name}:</b> {bubbleItem.text}
                </Typography>
              </Paper>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </Box>,
    document.body,
  )
}