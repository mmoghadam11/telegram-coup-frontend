import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useQuery } from '@tanstack/react-query'
import { Box, Button, ClickAwayListener, Fab, FormControlLabel, IconButton, Paper, Stack, Switch, Typography } from '@mui/material'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import { useAuth } from 'hooks/useAuth'
import type { ReactionPreferences } from 'hooks/useReactionPreferences'
import type { PlayerReactionsResponse } from 'domains/reactions/reactionTypes'
import { FLOATING_BUTTON_EDGE_GAP, floatingButtonsPositionSx } from '../../constants/roomLayoutConfig'

const SEND_COOLDOWN_MS = 2600   // کمی بیشتر از فاصله‌ی ۲٫۵ ثانیه‌ی سرور
const REACTION_Z_INDEX = 9000   // بالاتر از دیالوگ‌های MUI (۱۳۰۰) و overlayهای سفارشی

interface Props {
  onSend: (emojiId: string, commentIndex: number) => void
  preferences: ReactionPreferences
  onPreferencesChange: (changes: Partial<ReactionPreferences>) => void
}

export default function ReactionBar({ onSend, preferences, onPreferencesChange }: Props) {
  const Auth = useAuth()
  const { data } = useQuery<any, any, PlayerReactionsResponse>({
    queryKey: [`reactions`],
    queryFn: Auth?.getRequest,
    select: (res: any) => res?.data ?? res,   // سرور بدنه را بدون پوشش data می‌فرستد
  } as any)

  const [open, setOpen] = useState(false)
  const [pickedEmojiId, setPickedEmojiId] = useState<string | null>(null)   // null = مرحله‌ی انتخاب ایموجی
  const [coolingDown, setCoolingDown] = useState(false)
  const cooldownTimerRef = useRef<number>()
  useEffect(() => () => window.clearTimeout(cooldownTimerRef.current), [])

  if (!data) return null
  const catalogById = new Map(data.catalog.map((catalogItem) => [catalogItem.id, catalogItem]))
  const equippedItems = data.selection.flatMap((selectedId) => {
    const catalogItem = catalogById.get(selectedId)
    return catalogItem ? [catalogItem] : []
  })
  if (!equippedItems.length) return null

  const pickedItem = pickedEmojiId ? catalogById.get(pickedEmojiId) : undefined

  function closePopup() {
    setOpen(false)
    setPickedEmojiId(null)
  }

  function handleSendComment(emojiId: string, commentIndex: number) {
    if (coolingDown) return
    onSend(emojiId, commentIndex)
    setCoolingDown(true)
    closePopup()
    cooldownTimerRef.current = window.setTimeout(() => setCoolingDown(false), SEND_COOLDOWN_MS)
  }

  // portal: مستقیم در body، تا بالاتر از هر دیالوگی بماند
  return createPortal(
    <ClickAwayListener onClickAway={closePopup}>
      {/* جای دکمه از roomLayoutConfig می‌آید (هماهنگ با نوار پایین صفحه‌ی بازی) */}
      <Box sx={{ ...floatingButtonsPositionSx, insetInlineStart: FLOATING_BUTTON_EDGE_GAP, zIndex: REACTION_Z_INDEX }}>
        {open && (
          <Paper elevation={6} sx={{ position: 'absolute', bottom: 56, insetInlineStart: 0, p: 1.5, width: 256, borderRadius: 3 }}>
            {!pickedItem ? (
              <>
                {/* مرحله‌ی ۱: انتخاب ایموجی */}
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 0.5, mb: 1 }}>
                  {equippedItems.map((equippedItem) => (
                    <Button
                      key={equippedItem.id}
                      onClick={() => setPickedEmojiId(equippedItem.id)}
                      disabled={coolingDown}
                      aria-label={equippedItem.label}
                      sx={{ flexDirection: 'column', minWidth: 0, py: 0.75 }}
                    >
                      <Typography sx={{ fontSize: 26, lineHeight: 1.1 }}>{equippedItem.glyph}</Typography>
                      <Typography variant="caption" noWrap>{equippedItem.label}</Typography>
                    </Button>
                  ))}
                </Box>
                <Stack>
                  <FormControlLabel
                    control={<Switch size="small" checked={preferences.showBubbles} onChange={(changeEvent) => onPreferencesChange({ showBubbles: changeEvent.target.checked })} />}
                    label={<Typography variant="caption">نمایش واکنش دیگران</Typography>}
                  />
                  <FormControlLabel
                    control={<Switch size="small" checked={preferences.hideMature} onChange={(changeEvent) => onPreferencesChange({ hideMature: changeEvent.target.checked })} />}
                    label={<Typography variant="caption">پنهان کردن واکنش‌های تند</Typography>}
                  />
                </Stack>
              </>
            ) : (
              <>
                {/* مرحله‌ی ۲: انتخاب جمله‌ی این ایموجی */}
                <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 1 }}>
                  <IconButton size="small" onClick={() => setPickedEmojiId(null)} aria-label="برگشت">
                    <ArrowForwardIcon fontSize="small" />
                  </IconButton>
                  <Typography sx={{ fontSize: 22, lineHeight: 1 }}>{pickedItem.glyph}</Typography>
                  <Typography variant="subtitle2">{pickedItem.label}</Typography>
                </Stack>
                <Stack spacing={0.5} sx={{ maxHeight: 220, overflowY: 'auto' }}>
                  {pickedItem.comments.map((commentItem, commentIndex) => (
                    <Button
                      key={`${commentItem}-${commentIndex}`}
                      onClick={() => handleSendComment(pickedItem.id, commentIndex)}
                      disabled={coolingDown}
                      variant="outlined"
                      size="small"
                      sx={{ justifyContent: 'flex-start', textAlign: 'start' }}
                    >
                      {commentItem}
                    </Button>
                  ))}
                </Stack>
              </>
            )}
          </Paper>
        )}
        <Fab
          size="small" color="primary" aria-label="واکنش‌ها" sx={{ opacity: coolingDown ? 0.6 : 1 }}
          onClick={() => { if (open) closePopup(); else setOpen(true) }}
        >
          <span style={{ fontSize: 20 }}>💬</span>
        </Fab>
      </Box>
    </ClickAwayListener>,
    document.body,
  )
}