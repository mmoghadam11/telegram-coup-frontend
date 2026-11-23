// رنگ‌های پروفایل تلگرام (بالا → پایین)
const PAIRS: [string, string][] = [
  ['#ff885e', '#ff516a'], ['#ffcd6a', '#ffa85c'], ['#82b1ff', '#665fff'], ['#a0de7e', '#54cb68'],
  ['#53edd6', '#28c9b7'], ['#72d5fd', '#2a9ef1'], ['#e0a2f3', '#d669ed'],
]

// با id ثابت می‌ماند؛ برای id غیرعددی از hash ساده استفاده می‌شود
export function avatarGradient(id: string | number): string {
  let n = Number(id)
  if (!Number.isFinite(n)) { n = 0; for (const ch of String(id)) n = (n * 31 + ch.charCodeAt(0)) >>> 0 }
  const [a, b] = PAIRS[Math.abs(n) % PAIRS.length]
  return `linear-gradient(180deg, ${a}, ${b})`
}