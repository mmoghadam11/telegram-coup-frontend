import { Box } from '@mui/material'
import { motion } from 'motion/react'
import { useAssets } from 'context/AssetPreloadContext'
import { cardImagePath, SkinSelection } from 'shared/cardSkins'

interface HandIntroOverlayProps {
  visible: boolean
  roles?: string[]          // privateState.yourRoles
  skins?: SkinSelection
  reduce: boolean
}

const CARD_DELAY_STEP_S = 0.35   // فاصله‌ی ورود کارت دوم از اول
const INTRO_DURATION_S = 2.6     // طول کل انیمیشن هر کارت (Room بعد از ~۳ ثانیه visible را false می‌کند)

export default function HandIntroOverlay({ visible, roles, skins, reduce }: HandIntroOverlayProps) {
  const { src } = useAssets()
  if (!visible || !roles?.length) return null

  return (
    <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5, pointerEvents: 'none' }}>
      {roles.map((role, cardIndex) => (
        <motion.img
          key={cardIndex}
          src={src(cardImagePath(role, skins))}
          alt={role}
          initial={reduce ? false : { opacity: 0, y: 26, scale: 0.85 }}
          animate={reduce ? { opacity: 1 } : { opacity: [0, 1, 1, 0], y: [26, 0, 0, -10], scale: [0.85, 1, 1, 0.95] }}
          transition={{ duration: INTRO_DURATION_S, times: [0, 0.2, 0.8, 1], delay: cardIndex * CARD_DELAY_STEP_S, ease: 'easeOut' }}
          style={{ width: 'clamp(64px, 20%, 96px)', borderRadius: 8, boxShadow: '0 8px 22px rgba(0,0,0,.6)', border: '1px solid rgba(255,255,255,.5)' }}
        />
      ))}
    </Box>
  )
}