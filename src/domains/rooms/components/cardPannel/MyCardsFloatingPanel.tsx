import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Box, ClickAwayListener, Fab, Paper, Typography } from '@mui/material'
import { useAssets } from 'context/AssetPreloadContext'
import { CARD_BACK_PATH, cardImagePath, SkinSelection } from 'shared/cardSkins'
import {
  FLOATING_BUTTON_EDGE_GAP, FLOATING_BUTTON_SIZE, FLOATING_BUTTON_SPACING, floatingButtonsPositionSx,
} from '../../constants/roomLayoutConfig'

const PANEL_Z_INDEX = 9000   // هم‌سطح ReactionBar
// کنار دکمه‌ی کامنت: حاشیه + اندازه‌ی Fab کامنت + فاصله (همه از roomLayoutConfig)
const FAB_OFFSET_START = FLOATING_BUTTON_EDGE_GAP + FLOATING_BUTTON_SIZE + FLOATING_BUTTON_SPACING

interface MyCardsFloatingPanelProps {
  roles?: string[]
  revealed?: boolean[]
  skins?: SkinSelection
  roleLabels: Record<string, string>
}

export default function MyCardsFloatingPanel({ roles, revealed, skins, roleLabels }: MyCardsFloatingPanelProps) {
  const { src } = useAssets()
  const [open, setOpen] = useState(false)
  if (!roles?.length) return null

  return createPortal(
    <ClickAwayListener onClickAway={() => setOpen(false)}>
      <Box sx={{ ...floatingButtonsPositionSx, insetInlineStart: FAB_OFFSET_START, zIndex: PANEL_Z_INDEX }}>
        {open && (
          <Paper elevation={6} sx={{ position: 'absolute', bottom: 56, insetInlineStart: 0, p: 1.5, borderRadius: 3 }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>کارت‌های شما</Typography>
            <Box sx={{ display: 'flex', gap: 1.5 }}>
              {roles.map((role, cardIndex) => {
                const isRevealed = !!revealed?.[cardIndex]
                return (
                  <Box key={cardIndex} sx={{ width: 96, textAlign: 'center' }}>
                    <Box sx={{ position: 'relative', lineHeight: 0 }}>
                      <Box
                        component="img"
                        src={src(cardImagePath(role, skins))}
                        alt={roleLabels[role] || role}
                        sx={{ width: '100%', borderRadius: 1, filter: isRevealed ? 'grayscale(1) brightness(.6)' : 'none' }}
                      />
                      {isRevealed && (
                        // مهر قرمز «حذف شده»
                        <Box
                          sx={{
                            position: 'absolute', top: '50%', left: '50%',
                            transform: 'translate(-50%, -50%) rotate(-18deg)',
                            border: '3px solid #e53935', color: '#e53935', borderRadius: 1,
                            px: 0.75, py: 0.25, fontWeight: 900, fontSize: 13, whiteSpace: 'nowrap',
                            backgroundColor: 'rgba(0,0,0,.35)', lineHeight: 1.4,
                          }}
                        >
                          حذف شده
                        </Box>
                      )}
                    </Box>
                    <Typography variant="caption" sx={{ mt: 0.5, display: 'block', opacity: isRevealed ? 0.6 : 1 }}>
                      {roleLabels[role] || role}
                    </Typography>
                  </Box>
                )
              })}
            </Box>
          </Paper>
        )}
        <Fab
          size="small"
          aria-label="کارت‌های من"
          onClick={() => setOpen((wasOpen) => !wasOpen)}
          // پس‌زمینه‌ی تیره و حاشیه‌ی طلایی، تا پشت کارت روی هر تمی خوانا باشد
          sx={{ backgroundColor: 'rgba(0,0,0,.72)', border: '1.5px solid rgba(255,193,7,.7)', '&:hover': { backgroundColor: 'rgba(0,0,0,.85)' } }}
        >
          <Box
            component="img"
            src={src(CARD_BACK_PATH)}
            alt=""
            sx={{ height: 24, borderRadius: '3px', boxShadow: '0 1px 4px rgba(0,0,0,.6)', transform: 'rotate(-8deg)' }}
          />
        </Fab>
      </Box>
    </ClickAwayListener>,
    document.body,
  )
}