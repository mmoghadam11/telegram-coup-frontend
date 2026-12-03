import { useEffect, useState } from 'react'

// تایپ حرف‌به‌حرف؛ Array.from به‌جای slice روی رشته تا حروف چندبایتی نشکنن
export function useTypedText(text: string, startDelayMs: number, speedMs: number, enabled: boolean) {
  const [shownCount, setShownCount] = useState(enabled ? 0 : Array.from(text).length)

  useEffect(() => {
    const allChars = Array.from(text)
    if (!enabled) { setShownCount(allChars.length); return }
    setShownCount(0)
    let typedSoFar = 0
    let intervalId: ReturnType<typeof setInterval> | undefined
    const startTimeoutId = setTimeout(() => {
      intervalId = setInterval(() => {
        typedSoFar += 1
        setShownCount(typedSoFar)
        if (typedSoFar >= allChars.length && intervalId) clearInterval(intervalId)
      }, speedMs)
    }, startDelayMs)
    return () => { clearTimeout(startTimeoutId); if (intervalId) clearInterval(intervalId) }
  }, [text, startDelayMs, speedMs, enabled])

  return Array.from(text).slice(0, shownCount).join('')
}