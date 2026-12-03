import { Box, Typography } from '@mui/material'
import { AnimatePresence, motion } from 'motion/react'
import { useAssets } from 'context/AssetPreloadContext'
import { cardImagePath, SkinSelection } from 'shared/cardSkins'

interface HandIntroOverlayProps {
  visible: boolean
  roles?: string[]                      // privateState.yourRoles
  roleLabels: Record<string, string>    // نام فارسی نقش‌ها
  skins?: SkinSelection
  reduce: boolean
}

const FIRST_CARD_DELAY_S = 0.2
const CARD_DELAY_STEP_S = 0.9     // فاصله‌ی ظاهر شدن هر کارت از قبلی (با HAND_INTRO_CARD_SOUND_DELAYS_MS در Room هماهنگ است)
const GOLD = '#f5c451'
const GOLD_LIGHT = '#fff3c4'

export default function HandIntroOverlay({ visible, roles, roleLabels, skins, reduce }: HandIntroOverlayProps) {
  const { src } = useAssets()

  return (
    <AnimatePresence>
      {visible && !!roles?.length && (
        <motion.div
          key="hand-intro"
          exit={{ opacity: 0, y: -12, transition: { duration: 0.5 } }}
          style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, pointerEvents: 'none' }}
        >
          {roles.map((role, cardIndex) => {
            const cardDelay = FIRST_CARD_DELAY_S + cardIndex * CARD_DELAY_STEP_S
            return (
              <Box key={cardIndex} sx={{ width: 'clamp(70px, 22%, 104px)', textAlign: 'center' }}>
                <motion.img
                  src={src(cardImagePath(role, skins))}
                  alt={roleLabels[role] || role}
                  initial={reduce ? false : { opacity: 0, scale: 0.4, y: 30, rotate: cardIndex % 2 ? 8 : -8 }}
                  animate={{ opacity: 1, scale: 1, y: 0, rotate: cardIndex % 2 ? 3 : -3 }}
                  transition={{ type: 'spring', stiffness: 240, damping: 15, delay: reduce ? 0 : cardDelay }}
                  style={{
                    width: '100%', borderRadius: 8, display: 'block',
                    border: `1.5px solid ${GOLD}`,
                    boxShadow: `0 0 18px rgba(245,196,81,.75), 0 8px 22px rgba(0,0,0,.6)`,
                  }}
                />
                {/* اسم نقش، کمی بعد از خود کارت */}
                <motion.div
                  initial={reduce ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: reduce ? 0 : cardDelay + 0.35, duration: 0.4 }}
                >
                  <Typography
                    sx={{
                      mt: 0.75, fontWeight: 900, fontSize: 13, lineHeight: 1.3,
                      color: GOLD_LIGHT, textShadow: `0 0 8px ${GOLD}, 0 2px 4px rgba(0,0,0,.8)`,
                    }}
                  >
                    {roleLabels[role] || role}
                  </Typography>
                </motion.div>
              </Box>
            )
          })}
        </motion.div>
      )}
    </AnimatePresence>
  )
}