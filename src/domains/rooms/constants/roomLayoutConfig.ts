// همه‌ی عددهای چیدمان صفحه‌ی بازی (Room) اینجاست؛ برای تنظیم ارتفاع‌ها و فاصله‌ها فقط همین فایل را عوض کن

// ───── آستانه‌ی «گوشی کوتاه» (ارتفاع قابل‌استفاده‌ی صفحه؛ داخل تلگرام همان ارتفاع Mini App است) ─────
export const COMPACT_SCREEN_MEDIA = "(max-height: 720px)";
export const TINY_SCREEN_MEDIA = "(max-height: 600px)";
// همان‌ها به شکل کلید داخل sx
export const COMPACT_SCREEN_QUERY = `@media ${COMPACT_SCREEN_MEDIA}` as const;
export const TINY_SCREEN_QUERY = `@media ${TINY_SCREEN_MEDIA}` as const;
// فقط مرورگرهایی که واحدهای container (cqw و cqh و ...) را می‌شناسند
export const CONTAINER_UNITS_SUPPORT_QUERY = "@supports (width: 1cqw)";

// فضای امن پایین (ناچ/نوار iOS)؛ هم از خود مرورگر و هم از متغیری که تلگرام می‌گذارد
export const SAFE_AREA_BOTTOM = "max(env(safe-area-inset-bottom, 0px), var(--tg-safe-area-inset-bottom, 0px))";

// ───── هدر ─────
export const HEADER_TIMER_SIZE = { normal: 40, compact: 32, tiny: 28 };

// ───── میز ─────
export const TABLE_BOTTOM_CLEARANCE_PX = 8;          // فضای خالی زیر میز (جا برای لبه‌ی صندلی خودم)
export const TABLE_FALLBACK_VIEWPORT_PERCENT = 44;   // اگر مرورگر واحد container را نشناسد: عرض میز حداکثر این درصد ارتفاع صفحه

// ───── اسلات اکشن (زیر میز) ─────
// ارتفاعش بین حداقل و حداکثر، متناسب با ارتفاع صفحه است؛ بین همه‌ی فازها ثابت می‌ماند تا میز نپرد
const ACTION_SLOT_MIN_HEIGHT_PX = { normal: 170, compact: 150, tiny: 140 };
const ACTION_SLOT_MAX_HEIGHT_PX = 260;
const ACTION_SLOT_VIEWPORT_PERCENT = 24;
const actionSlotHeight = (minHeightPx: number) =>
  `clamp(${minHeightPx}px, ${ACTION_SLOT_VIEWPORT_PERCENT}dvh, ${ACTION_SLOT_MAX_HEIGHT_PX}px)`;

export const actionSlotHeightSx = {
  height: actionSlotHeight(ACTION_SLOT_MIN_HEIGHT_PX.normal),
  [COMPACT_SCREEN_QUERY]: { height: actionSlotHeight(ACTION_SLOT_MIN_HEIGHT_PX.compact) },
  [TINY_SCREEN_QUERY]: { height: actionSlotHeight(ACTION_SLOT_MIN_HEIGHT_PX.tiny) },
} as const;

// ───── دکمه‌های شناور (کامنت و کارت‌های من) و نوار پایین ─────
export const FLOATING_BUTTON_SIZE = 40;        // اندازه‌ی Fab کوچک MUI
export const FLOATING_BUTTON_EDGE_GAP = 16;    // فاصله از لبه‌ی کناری
export const FLOATING_BUTTON_SPACING = 10;     // فاصله‌ی دو دکمه از هم
const FLOATING_BUTTON_BOTTOM_GAP_PX = { normal: 16, compact: 8, tiny: 4 };

// فاصله‌ی پایین دکمه‌ها تا لبه‌ی صفحه (فاصله‌ی تنظیمی + فضای امن)
const floatingButtonBottom = (gapPx: number) => `calc(${gapPx}px + ${SAFE_AREA_BOTTOM})`;
// ارتفاع کل نوار پایین: نوار دکمه‌ها (۴۰px) + فاصله‌ی پایین‌شان
const bottomStripHeight = (gapPx: number) => `calc(${FLOATING_BUTTON_SIZE + gapPx}px + ${SAFE_AREA_BOTTOM})`;

// جای دکمه‌های شناور: هر دو دکمه از همین استفاده می‌کنند
// display:flex لازم است: Fab به‌صورت inline-flex روی «خط پایه» می‌نشیند و چون داخل یکی ایموجی متنی و داخل
// دیگری تصویر است، خط پایه‌شان فرق دارد و روی بعضی گوشی‌ها (مثل آیفون) چند پیکسل ناهم‌تراز می‌شدند
export const floatingButtonsPositionSx = {
  position: "fixed",
  display: "flex",
  alignItems: "flex-end",
  lineHeight: 0,
  bottom: floatingButtonBottom(FLOATING_BUTTON_BOTTOM_GAP_PX.normal),
  [COMPACT_SCREEN_QUERY]: { bottom: floatingButtonBottom(FLOATING_BUTTON_BOTTOM_GAP_PX.compact) },
  [TINY_SCREEN_QUERY]: { bottom: floatingButtonBottom(FLOATING_BUTTON_BOTTOM_GAP_PX.tiny) },
} as const;

// نوار پایین صفحه: ارتفاعش دقیقاً به اندازه‌ی ناحیه‌ای است که دکمه‌های شناور اشغال می‌کنند.
// padding-bottom (فاصله + فضای امن) باعث می‌شود «ناحیه‌ی محتوا» همان نوار ۴۰pxی دکمه‌ها باشد؛
// پس متن وسطش (کارت در دسته) دقیقاً هم‌تراز مرکز دکمه‌ها می‌افتد
export const bottomStripSx = {
  boxSizing: "border-box",
  height: bottomStripHeight(FLOATING_BUTTON_BOTTOM_GAP_PX.normal),
  pb: floatingButtonBottom(FLOATING_BUTTON_BOTTOM_GAP_PX.normal),
  [COMPACT_SCREEN_QUERY]: {
    height: bottomStripHeight(FLOATING_BUTTON_BOTTOM_GAP_PX.compact),
    pb: floatingButtonBottom(FLOATING_BUTTON_BOTTOM_GAP_PX.compact),
  },
  [TINY_SCREEN_QUERY]: {
    height: bottomStripHeight(FLOATING_BUTTON_BOTTOM_GAP_PX.tiny),
    pb: floatingButtonBottom(FLOATING_BUTTON_BOTTOM_GAP_PX.tiny),
  },
} as const;