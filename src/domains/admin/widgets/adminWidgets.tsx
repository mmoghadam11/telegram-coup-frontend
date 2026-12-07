import { ReactNode } from "react";
import { alpha, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography, useTheme } from "@mui/material";
import { BarChart } from "@mui/x-charts/BarChart";
import { GlassPanel, glassOverlayProps, glassPaperSx } from "../glass/adminGlass";

export const formatNumberFa = (value: number | null | undefined, fractionDigits = 0) =>
    value == null || Number.isNaN(value) ? "—" : value.toLocaleString("fa-IR", { maximumFractionDigits: fractionDigits });

export function formatRelativeFa(timestampMs: number | null | undefined): string {
    if (!timestampMs) return "هنوز بازی نکرده";
    const diffSeconds = Math.round((timestampMs - Date.now()) / 1000);
    const units: [Intl.RelativeTimeFormatUnit, number][] = [["day", 86400], ["hour", 3600], ["minute", 60]];
    const formatter = new Intl.RelativeTimeFormat("fa", { numeric: "auto" });
    for (const [unit, unitSeconds] of units) {
        if (Math.abs(diffSeconds) >= unitSeconds) return formatter.format(Math.round(diffSeconds / unitSeconds), unit);
    }
    return "همین الان";
}

export const formatDateTimeFa = (timestampMs: number) =>
    new Date(timestampMs).toLocaleString("fa-IR", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Tehran" });

export const formatHourFa = (timestampMs: number) =>
    new Date(timestampMs).toLocaleTimeString("fa-IR", { hour: "2-digit", hour12: false, timeZone: "Asia/Tehran" });

type Tone = "primary" | "secondary" | "success" | "warning" | "info" | "error";

// کارت عدد کلیدی: شیشه با یک هاله‌ی رنگی در گوشه
export function KpiCard({ label, value, hint, icon, tone = "primary" }: { label: string; value: ReactNode; hint?: string; icon?: ReactNode; tone?: Tone }) {
    return (
        <GlassPanel radius={22} sx={(theme) => ({ p: 1.5, minWidth: 0, overflow: "hidden", "--tone": theme.palette[tone].main })}>
            <Box
                aria-hidden
                sx={{
                    position: "absolute", insetInlineEnd: -18, top: -18, width: 84, height: 84, borderRadius: "50%",
                    background: "radial-gradient(circle, var(--tone), transparent 70%)", opacity: 0.35, pointerEvents: "none",
                }}
            />
            <Box sx={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.5, color: "var(--tone)" }}>
                <Typography variant="caption" color="text.secondary" noWrap>{label}</Typography>
                {icon}
            </Box>
            <Typography sx={{ position: "relative", fontSize: 26, fontWeight: 800, lineHeight: 1.2 }}>{value}</Typography>
            {hint && <Typography variant="caption" color="text.secondary" noWrap sx={{ position: "relative", display: "block" }}>{hint}</Typography>}
        </GlassPanel>
    );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
    return (
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mt: 2.5, mb: 1, px: 0.5 }}>
            <Typography variant="subtitle2" fontWeight={800}>{children}</Typography>
            {action}
        </Box>
    );
}

// دیالوگ تأیید شیشه‌ای؛ جایگزین window.confirm
export function AdminConfirmDialog({ open, title, message, confirmLabel = "حذف", onCancel, onConfirm }: {
    open: boolean; title: string; message: string; confirmLabel?: string; onCancel: () => void; onConfirm: () => void;
}) {
    return (
        <Dialog open={open} onClose={onCancel} fullWidth maxWidth="xs" {...glassOverlayProps} PaperProps={{ sx: (theme: any) => glassPaperSx(theme, { borderRadius: "24px" }) }}>
            <DialogTitle>{title}</DialogTitle>
            <DialogContent><Typography>{message}</Typography></DialogContent>
            <DialogActions>
                <Button onClick={onCancel}>انصراف</Button>
                <Button color="error" variant="contained" onClick={onConfirm}>{confirmLabel}</Button>
            </DialogActions>
        </Dialog>
    );
}

// ───────── نمودار میله‌ای ۲۴ ساعته (با @mui/x-charts) ─────────
// امضای props همان قبلی است (values / labelOf / unitLabel)، پس تب داشبورد و جزئیات کاربر تغییری نمی‌خواهند
const HOURLY_CHART_HEIGHT = 170;
const HOURS_PER_DAY = 24;
const HOUR_LABEL_STEP = 6;   // روی محور هر ۶ ساعت یک برچسب

export function HourlyBarChart({ values, labelOf, unitLabel }: { values: number[]; labelOf: (index: number) => string; unitLabel: string }) {
    const theme = useTheme();
    const gradientId = "hourlyBarGradient";
    const peakValue = Math.max(0, ...values);
    const peakIndex = values.indexOf(peakValue);
    const hourIndexes = Array.from({ length: HOURS_PER_DAY }, (_, hourIndex) => hourIndex);
    const caption = peakValue > 0
        ? `اوج: ساعت ${labelOf(peakIndex)} · ${formatNumberFa(peakValue)} ${unitLabel}`
        : "در این بازه داده‌ای نیست";

    return (
        <Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block", minHeight: 22 }}>{caption}</Typography>
            {/* dir="ltr": زمان چپ‌به‌راست می‌ماند حتی داخل صفحه‌ی راست‌به‌چپ */}
            <Box dir="ltr" sx={{ width: "100%" }}>
                <svg width={0} height={0} style={{ position: "absolute" }} aria-hidden>
                    <defs>
                        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={theme.palette.primary.light} />
                            <stop offset="100%" stopColor={theme.palette.primary.main} />
                        </linearGradient>
                    </defs>
                </svg>
                <BarChart
                    borderRadius={6}
                    height={HOURLY_CHART_HEIGHT}
                    margin={{ top: 10, bottom: 24, left: 8, right: 8 }}
                    xAxis={[{
                        scaleType: "band",
                        data: hourIndexes,
                        valueFormatter: (hourIndex: number) => labelOf(hourIndex),
                        tickLabelInterval: (_hourIndex: number, position: number) => position % HOUR_LABEL_STEP === 0 || position === HOURS_PER_DAY - 1,
                    }]}
                    series={[{
                        data: values,
                        label: unitLabel,
                        color: theme.palette.primary.main,
                        valueFormatter: (value: number | null) => formatNumberFa(value),
                    }]}
                    leftAxis={null}
                    bottomAxis={{ disableTicks: true }}
                    grid={{ horizontal: true }}
                    slotProps={{ legend: { hidden: true } }}
                    sx={{
                        // خطوط راهنما و محور کم‌رنگ تا روی شیشه شلوغ نشود
                        "& .MuiChartsGrid-line": { stroke: alpha(theme.palette.text.primary, 0.1) },
                        "& .MuiChartsAxis-line": { stroke: alpha(theme.palette.text.primary, 0.25) },
                        "& .MuiChartsAxis-tickLabel": { fill: theme.palette.text.secondary, fontSize: 10 },
                        "& .MuiBarElement-root": { fill: `url(#${gradientId})` },
                    }}
                />
            </Box>
        </Box>
    );
}

// نرخ بلوف در هر «دور»: ارتفاع میله = بلوف ÷ ادعا؛ زیرش «بلوف/ادعا»
// (عمداً با Box می‌ماند: فقط ۵ ستون است و کنار هر ستون متن سفارشی دارد)
export function BluffTurnBars({ claims, bluffs, compact }: { claims: number[]; bluffs: number[]; compact?: boolean }) {
    const barHeight = compact ? 30 : 64;
    return (
        <Box sx={{ display: "grid", gridTemplateColumns: `repeat(${claims.length}, 1fr)`, gap: compact ? 0.5 : 1 }}>
            {claims.map((claimCount, index) => {
                const bluffCount = bluffs[index] ?? 0;
                const rate = claimCount > 0 ? bluffCount / claimCount : 0;
                return (
                    <Box key={index} sx={{ textAlign: "center" }}>
                        <Box sx={{ height: barHeight, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
                            <Box
                                sx={(theme) => ({
                                    width: "70%", borderRadius: "6px 6px 2px 2px",
                                    height: claimCount > 0 ? `${Math.max(rate * 100, 6)}%` : "3%",
                                    background: claimCount > 0
                                        ? `linear-gradient(180deg, ${theme.palette.warning.light}, ${theme.palette.warning.main})`
                                        : theme.palette.action.disabledBackground,
                                    boxShadow: claimCount > 0 ? `0 0 10px ${alpha(theme.palette.warning.main, 0.45)}` : "none",
                                })}
                            />
                        </Box>
                        <Typography sx={{ fontSize: compact ? 9 : 11, fontWeight: 700 }}>{claimCount > 0 ? `${formatNumberFa(rate * 100)}٪` : "—"}</Typography>
                        {!compact && <Typography sx={{ fontSize: 10 }} color="text.secondary">{formatNumberFa(bluffCount)}/{formatNumberFa(claimCount)}</Typography>}
                        <Typography sx={{ fontSize: 10 }} color="text.disabled">
                            {compact ? formatNumberFa(index + 1) : `دور ${formatNumberFa(index + 1)}`}{index === claims.length - 1 ? "+" : ""}
                        </Typography>
                    </Box>
                );
            })}
        </Box>
    );
}