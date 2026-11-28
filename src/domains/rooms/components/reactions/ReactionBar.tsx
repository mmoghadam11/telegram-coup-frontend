import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useQuery } from '@tanstack/react-query'
import { Box, Button, ClickAwayListener, Fab, FormControlLabel, Paper, Stack, Switch, Typography } from '@mui/material'
import { useAuth } from 'hooks/useAuth'
import type { ReactionPreferences } from 'hooks/useReactionPreferences'
import type { PlayerReactionsResponse } from 'domains/reactions/reactionTypes'

const SEND_COOLDOWN_MS = 2600   // کمی بیشتر از فاصله‌ی ۲٫۵ ثانیه‌ی سرور
const REACTION_Z_INDEX = 9000   // بالاتر از دیالوگ‌های MUI (۱۳۰۰) و overlayهای سفارشی

interface Props {
  onSend: (emojiId: string) => void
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

  function handleSend(emojiId: string) {
    if (coolingDown) return
    onSend(emojiId)
    setCoolingDown(true)
    setOpen(false)
    cooldownTimerRef.current = window.setTimeout(() => setCoolingDown(false), SEND_COOLDOWN_MS)
  }

  // portal: مستقیم در body، تا بالاتر از هر دیالوگی بماند
  return createPortal(
    <ClickAwayListener onClickAway={() => setOpen(false)}>
      <Box sx={{ position: 'fixed', bottom: 16, insetInlineStart: 16, zIndex: REACTION_Z_INDEX }}>
        {open && (
          <Paper elevation={6} sx={{ position: 'absolute', bottom: 56, insetInlineStart: 0, p: 1.5, width: 232, borderRadius: 3 }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 0.5, mb: 1 }}>
              {equippedItems.map((equippedItem) => (
                <Button
                  key={equippedItem.id}
                  onClick={() => handleSend(equippedItem.id)}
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
          </Paper>
        )}
        <Fab size="small" color="primary" onClick={() => setOpen((wasOpen) => !wasOpen)} aria-label="واکنش‌ها" sx={{ opacity: coolingDown ? 0.6 : 1 }}>
          <span style={{ fontSize: 20 }}>💬</span>
        </Fab>
      </Box>
    </ClickAwayListener>,
    document.body,
  )
}