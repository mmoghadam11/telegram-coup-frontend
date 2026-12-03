import { useEffect } from 'react'
import { Box, Typography } from '@mui/material'
import { AnimatePresence, motion } from 'motion/react'
import { useTypedText } from 'hooks/useTypedText'


const TURN_TEXT = 'نوبت شماست'
const EXCLAMATION_COUNT = 3
const TYPE_START_DELAY_MS = 450
const TYPE_SPEED_MS = 85
const VISIBLE_DURATION_MS = 3200
const GOLD = '#f5c451'
const GOLD_LIGHT = '#fff3c4'

// موقعیت جرقه‌ها نسبت به ابر (درصد)
const SPARKLES = [
  { left: '6%', top: '18%', delay: 0.2, size: 14 },
  { left: '90%', top: '12%', delay: 0.7, size: 12 },
  { left: '78%', top: '88%', delay: 0.4, size: 16 },
  { left: '14%', top: '84%', delay: 1.0, size: 11 },
  { left: '50%', top: '-4%', delay: 0.55, size: 13 },
]

interface YourTurnBannerProps {
  visible: boolean
  reduce: boolean
  onHidden: () => void   // بعد از چند ثانیه صدا زده می‌شود؛ پدر visible را false کند
}

function BannerContent({ reduce, onHidden }: { reduce: boolean; onHidden: () => void }) {
  const typedText = useTypedText(TURN_TEXT, TYPE_START_DELAY_MS, TYPE_SPEED_MS, !reduce)
  const allChars = Array.from(TURN_TEXT)
  const shownCount = Array.from(typedText).length
  const typingFinished = shownCount >= allChars.length

  useEffect(() => {
    // لرزش کوتاه در تلگرام (اگر موجود باشد)
    const telegramWebApp = (window as unknown as { Telegram?: { WebApp?: { HapticFeedback?: { notificationOccurred: (type: string) => void } } } }).Telegram?.WebApp
    telegramWebApp?.HapticFeedback?.notificationOccurred('success')
    const hideTimeoutId = setTimeout(onHidden, VISIBLE_DURATION_MS)
    return () => clearTimeout(hideTimeoutId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    // لایه‌ی بیرونی فقط وسط‌چین می‌کند تا با transform انیمیشن تداخل نکند
    <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
      <motion.div
        initial={reduce ? false : { opacity: 0, scale: 0.4, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.85, y: -16, transition: { duration: 0.35 } }}
        transition={{ type: 'spring', stiffness: 260, damping: 16 }}
        style={{ position: 'relative', width: 'min(86%, 340px)' }}
      >
        {/* نور طلایی نفس‌کش روی کل ابر؛ filter روی والد تا شکل ابر را دنبال کند */}
        <motion.div
          animate={reduce ? undefined : { filter: [
            'drop-shadow(0 0 8px rgba(245,196,81,.55))',
            'drop-shadow(0 0 22px rgba(245,196,81,.95))',
            'drop-shadow(0 0 8px rgba(245,196,81,.55))',
          ] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          style={{ filter: 'drop-shadow(0 0 12px rgba(245,196,81,.7))' }}
        >
          <svg viewBox="0 0 320 130" width="100%" style={{ display: 'block' }} aria-hidden>
            <defs>
              <linearGradient id="turnCloudFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#2b2140" />
                <stop offset="1" stopColor="#15101f" />
              </linearGradient>
            </defs>
            {/* لایه‌ی اول: شکل ابر با stroke طلایی */}
            <g fill="url(#turnCloudFill)" stroke={GOLD} strokeWidth="2.5">
              <circle cx="62" cy="76" r="34" />
              <circle cx="112" cy="52" r="42" />
              <circle cx="176" cy="44" r="46" />
              <circle cx="238" cy="56" r="40" />
              <circle cx="272" cy="80" r="32" />
              <rect x="62" y="70" width="210" height="44" rx="22" />
            </g>
            {/* لایه‌ی دوم: strokeهای داخلی را می‌پوشاند تا فقط لبه‌ی بیرونی طلایی بماند */}
            <g fill="url(#turnCloudFill)">
              <circle cx="62" cy="76" r="32" />
              <circle cx="112" cy="52" r="40" />
              <circle cx="176" cy="44" r="44" />
              <circle cx="238" cy="56" r="38" />
              <circle cx="272" cy="80" r="30" />
              <rect x="62" y="72" width="210" height="40" rx="20" />
            </g>
          </svg>
        </motion.div>

        {/* متن روی ابر */}
        <Box sx={{ position: 'absolute', left: '12%', right: '12%', top: '30%', height: '46%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Typography
            component="div"
            dir="rtl"
            sx={{ fontWeight: 900, fontSize: { xs: '1.6rem', sm: '2rem' }, whiteSpace: 'nowrap', textShadow: '0 2px 8px rgba(0,0,0,.6)' }}
          >
            {/* متن تایپ‌شده به‌صورت یک رشته؛ جدا کردن حروف فارسی اتصالشان را می‌شکند */}
            <span
              style={{
                background: `linear-gradient(90deg, ${GOLD}, ${GOLD_LIGHT}, ${GOLD})`,
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {typedText}
            </span>
            {/* باقی متن نامرئی؛ جا رزرو می‌شود تا ابر لرزش نکند */}
            <span style={{ visibility: 'hidden' }}>{allChars.slice(shownCount).join('')}</span>
            {/* نشانگر نورانی حین تایپ */}
            {!typingFinished && !reduce && (
              <motion.span
                animate={{ opacity: [1, 0.2, 1] }}
                transition={{ duration: 0.5, repeat: Infinity }}
                style={{ display: 'inline-block', width: 3, height: '1em', marginInlineStart: 2, background: GOLD, boxShadow: `0 0 8px ${GOLD}`, verticalAlign: 'middle' }}
              />
            )}
            {/* علامت‌های تعجب جدا از متن‌اند، پس اتصال حروف نمی‌شکند */}
            {typingFinished && Array.from({ length: EXCLAMATION_COUNT }).map((_, exclamationIndex) => (
              <motion.span
                key={exclamationIndex}
                initial={reduce ? false : { opacity: 0, y: 14, scale: 0.3 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 12, delay: exclamationIndex * 0.1 }}
                style={{ display: 'inline-block', color: GOLD_LIGHT }}
              >
                !
              </motion.span>
            ))}
          </Typography>
        </Box>

        {/* جرقه‌ها */}
        {!reduce && SPARKLES.map((sparkleItem, sparkleIndex) => (
          <motion.span
            key={sparkleIndex}
            aria-hidden
            animate={{ opacity: [0, 1, 0], scale: [0.4, 1.2, 0.4], rotate: [0, 90, 180] }}
            transition={{ duration: 1.4, repeat: Infinity, delay: sparkleItem.delay }}
            style={{ position: 'absolute', left: sparkleItem.left, top: sparkleItem.top, fontSize: sparkleItem.size, color: GOLD_LIGHT, textShadow: `0 0 8px ${GOLD}` }}
          >
            ✦
          </motion.span>
        ))}
      </motion.div>
    </Box>
  )
}

export default function YourTurnBanner({ visible, reduce, onHidden }: YourTurnBannerProps) {
  // با هر بار visible شدن، محتوا دوباره mount می‌شود و تایپ از اول شروع می‌کند
  return <AnimatePresence>{visible && <BannerContent key="your-turn-banner" reduce={reduce} onHidden={onHidden} />}</AnimatePresence>
}