import { Box } from '@mui/material'
import { useReducedMotion } from 'motion/react'
import { ReactNode } from 'react'

interface TurnAvatarRingProps {
  active: boolean       // نوبت این بازیکن است؟
  color?: string | null // رنگ خود بازیکن؛ نبود، طلایی
  children: ReactNode   // خود آواتار (با هر اندازه‌ای)
}

const RING_THICKNESS = 2.5
const RING_OUTSET = 4   // فاصله‌ی حلقه از لبه‌ی آواتار

export default function TurnAvatarRing({ active, color, children }: TurnAvatarRingProps) {
  const reduce = useReducedMotion()
  const ringColor = color || '#ffc107'
  return (
    <Box sx={{ position: 'relative', display: 'inline-flex', lineHeight: 0 }}>
      {active && (
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            inset: -RING_OUTSET,
            borderRadius: '50%',
            // قوسی که کم‌کم محو می‌شود؛ با چرخش حس «دنبال‌کردن» می‌دهد
            background: `conic-gradient(from 0deg, transparent 0%, ${ringColor} 80%, #fff 100%)`,
            // وسط دایره را خالی می‌کند تا فقط حلقه بماند
            WebkitMask: `radial-gradient(farthest-side, transparent calc(100% - ${RING_THICKNESS}px), #000 calc(100% - ${RING_THICKNESS - 0.5}px))`,
            mask: `radial-gradient(farthest-side, transparent calc(100% - ${RING_THICKNESS}px), #000 calc(100% - ${RING_THICKNESS - 0.5}px))`,
            filter: `drop-shadow(0 0 5px ${ringColor})`,
            animation: reduce ? 'none' : 'turnRingSpin 1.5s linear infinite',
            '@keyframes turnRingSpin': { to: { transform: 'rotate(360deg)' } },
            pointerEvents: 'none',
          }}
        />
      )}
      {children}
    </Box>
  )
}