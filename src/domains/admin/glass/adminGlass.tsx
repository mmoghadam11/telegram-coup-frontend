import { ReactNode } from "react";
import { alpha, Box, BoxProps, GlobalStyles, SxProps, Theme } from "@mui/material";

const isDarkMode = (theme: Theme) => theme.palette.mode === "dark";
const BLUR_STRENGTH = "blur(22px) saturate(180%)";

// ───────── سطح شیشه‌ای پایه؛ tintColor برای شیشه‌ی رنگی ─────────
export function glassSurfaceSx(theme: Theme, tintColor?: string) {
  const dark = isDarkMode(theme);
  const topSheen = dark ? "rgba(255,255,255,.14)" : "rgba(255,255,255,.55)";   // هایلایت نوری بالای شیشه
  const baseStart = tintColor ? alpha(tintColor, dark ? 0.28 : 0.3) : dark ? "rgba(255,255,255,.10)" : "rgba(255,255,255,.58)";
  const baseEnd = tintColor ? alpha(tintColor, dark ? 0.06 : 0.08) : dark ? "rgba(255,255,255,.03)" : "rgba(255,255,255,.26)";
  return {
    position: "relative",
    color: theme.palette.text.primary,
    background: `linear-gradient(180deg, ${topSheen}, transparent 42%), linear-gradient(135deg, ${baseStart}, ${baseEnd})`,
    backdropFilter: BLUR_STRENGTH,
    WebkitBackdropFilter: BLUR_STRENGTH,
    border: `1px solid ${dark ? "rgba(255,255,255,.16)" : "rgba(255,255,255,.75)"}`,
    boxShadow: dark
      ? "0 8px 32px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.18), inset 0 -1px 0 rgba(255,255,255,.04)"
      : "0 8px 32px rgba(31,38,135,.14), inset 0 1px 0 rgba(255,255,255,.9), inset 0 -1px 0 rgba(255,255,255,.3)",
    // مرورگر بدون backdrop-filter یا کاربر با «کاهش شفافیت»: رنگ ساده
    "@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))": {
      background: theme.palette.background.paper,
    },
    "@media (prefers-reduced-transparency: reduce)": {
      background: theme.palette.background.paper, backdropFilter: "none", WebkitBackdropFilter: "none",
    },
  } as const;
}

// کاغذ دیالوگ و برگه‌ی پایین: شیشه‌ی غلیظ‌تر تا متن خوانا بماند
export function glassPaperSx(theme: Theme, extra: Record<string, unknown> = {}) {
  const dark = isDarkMode(theme);
  return {
    ...glassSurfaceSx(theme),
    background: dark
      ? "linear-gradient(180deg, rgba(255,255,255,.12), transparent 40%), rgba(22,26,46,.74)"
      : "linear-gradient(180deg, rgba(255,255,255,.7), transparent 40%), rgba(255,255,255,.76)",
    backdropFilter: "blur(30px) saturate(190%)",
    WebkitBackdropFilter: "blur(30px) saturate(190%)",
    ...extra,
  };
}

// تیره‌ی محو و بلورِ پشت دیالوگ/برگه
export const glassOverlayProps = {
  BackdropProps: { sx: { backdropFilter: "blur(8px)", WebkitBackdropFilter: "blur(8px)", backgroundColor: "rgba(10,14,30,.35)" } },
} as const;

// ───────── کامپوننت پنل شیشه‌ای ─────────
interface GlassPanelProps extends Omit<BoxProps, "sx"> {
  children?: ReactNode;
  tint?: string;          // رنگ شیشه (مثلاً theme.palette.primary.main)
  radius?: number;
  interactive?: boolean;  // لمس: کمی فرو می‌رود
  sx?: SxProps<Theme>;
}

export function GlassPanel({ children, tint, radius = 24, interactive, sx, ...rest }: GlassPanelProps) {
  return (
    <Box
      {...rest}
      sx={[
        (theme) => ({
          ...glassSurfaceSx(theme, tint),
          borderRadius: `${radius}px`,
          ...(interactive && {
            cursor: "pointer",
            transition: "transform .18s ease",
            "&:active": { transform: "scale(.985)" },
          }),
        }),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {children}
    </Box>
  );
}

// ───────── پس‌زمینه: گرادیان + سه لکه‌ی نور آرام (شیشه باید چیزی برای شکستن داشته باشد) ─────────
export function GlassBackdrop() {
  const orbStyle = (color: string, size: number, top: string, insetInlineStart: string, animationName: string, seconds: number) => ({
    position: "absolute", top, insetInlineStart, width: size, height: size, borderRadius: "50%",
    background: `radial-gradient(circle at 35% 35%, ${color}, transparent 68%)`,
    animation: `${animationName} ${seconds}s ease-in-out infinite alternate`,
    "@media (prefers-reduced-motion: reduce)": { animation: "none" },
  } as const);

  return (
    <>
      <GlobalStyles
        styles={{
          "@keyframes adminOrbA": { from: { transform: "translate(0,0) scale(1)" }, to: { transform: "translate(40px,60px) scale(1.15)" } },
          "@keyframes adminOrbB": { from: { transform: "translate(0,0) scale(1.1)" }, to: { transform: "translate(-50px,-40px) scale(.95)" } },
          "@keyframes adminOrbC": { from: { transform: "translate(0,0)" }, to: { transform: "translate(30px,-60px) scale(1.2)" } },
        }}
      />
      <Box
        aria-hidden
        sx={(theme) => ({
          position: "fixed", inset: 0, zIndex: -1, pointerEvents: "none", overflow: "hidden",
          background: isDarkMode(theme)
            ? "linear-gradient(160deg,#0b1020,#111a3a 55%,#1a0f2e)"
            : "linear-gradient(160deg,#e8efff,#f4e9ff 55%,#e6fbf5)",
        })}
      >
        <Box sx={(theme) => orbStyle(alpha(theme.palette.primary.main, isDarkMode(theme) ? 0.55 : 0.45), 380, "-6%", "-12%", "adminOrbA", 18)} />
        <Box sx={(theme) => orbStyle(alpha(theme.palette.secondary.main, isDarkMode(theme) ? 0.45 : 0.4), 340, "38%", "55%", "adminOrbB", 22)} />
        <Box sx={(theme) => orbStyle(alpha(theme.palette.info.main, isDarkMode(theme) ? 0.4 : 0.38), 300, "72%", "-8%", "adminOrbC", 26)} />
      </Box>
    </>
  );
}

// ───────── روی ریشه‌ی صفحه‌ی ادمین: کامپوننت‌های MUI داخلش (Paper، ورودی‌ها، ToggleButton) هم شیشه‌ای می‌شوند ─────────
// تب‌های واکنش‌ها و کامنت ربات بدون تغییر کد، همین ظاهر را می‌گیرند. Alert عمداً مستثنی است تا رنگ هشدارش نماند
export function glassScopeSx(theme: Theme) {
  const dark = isDarkMode(theme);
  const edge = dark ? "rgba(255,255,255,.18)" : "rgba(255,255,255,.8)";
  return {
    "& .MuiPaper-root.MuiPaper-elevation:not(.MuiAlert-root)": { ...glassSurfaceSx(theme), borderRadius: "22px" },
    "& .MuiOutlinedInput-root": {
      borderRadius: "14px", backgroundColor: dark ? "rgba(255,255,255,.06)" : "rgba(255,255,255,.45)",
      backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)",
    },
    "& .MuiOutlinedInput-notchedOutline": { borderColor: edge },
    "& .MuiToggleButton-root": {
      textTransform: "none", borderColor: edge, backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)",
      "&.Mui-selected": { backgroundColor: alpha(theme.palette.primary.main, dark ? 0.35 : 0.22), color: theme.palette.primary.main },
    },
  } as const;
}