import { useState } from 'react'

const STORAGE_KEY = 'coup.reactionPreferences'

export interface ReactionPreferences {
  showBubbles: boolean   // حباب واکنش دیگران را ببینم؟
  hideMature: boolean    // واکنش‌های «تند» را پنهان کن
}

const DEFAULT_PREFERENCES: ReactionPreferences = { showBubbles: true, hideMature: false }

function readPreferences(): ReactionPreferences {
  try {
    const storedText = localStorage.getItem(STORAGE_KEY)
    return storedText ? { ...DEFAULT_PREFERENCES, ...JSON.parse(storedText) } : DEFAULT_PREFERENCES
  } catch {
    return DEFAULT_PREFERENCES
  }
}

export function useReactionPreferences() {
  const [preferences, setPreferences] = useState<ReactionPreferences>(readPreferences)

  function updatePreferences(changes: Partial<ReactionPreferences>) {
    setPreferences((previousPreferences) => {
      const nextPreferences = { ...previousPreferences, ...changes }
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(nextPreferences)) } catch { /* بدون ذخیره هم کار می‌کند */ }
      return nextPreferences
    })
  }

  return { preferences, updatePreferences }
}