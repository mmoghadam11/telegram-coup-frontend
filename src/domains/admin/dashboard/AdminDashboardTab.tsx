import { useState } from "react";
import { Alert, Box, Button, Chip, LinearProgress, Stack, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import RefreshRounded from "@mui/icons-material/RefreshRounded";
import SportsEsportsRounded from "@mui/icons-material/SportsEsportsRounded";
import GroupsRounded from "@mui/icons-material/GroupsRounded";
import LoginRounded from "@mui/icons-material/LoginRounded";
import StyleRounded from "@mui/icons-material/StyleRounded";
import TimerRounded from "@mui/icons-material/TimerRounded";
import MeetingRoomRounded from "@mui/icons-material/MeetingRoomRounded";

import { formatHourFa, formatNumberFa, HourlyBarChart, KpiCard, SectionTitle } from "../widgets/adminWidgets";
import { GlassPanel } from "../glass/adminGlass";
import { MonitorOverview } from "../api/adminMonitorTypes";
import { useAdminGet } from "../api/adminApi";

type HourlyMetric = "hands" | "players" | "rooms";
const METRIC_UNITS: Record<HourlyMetric, string> = { hands: "دست", players: "بازیکن", rooms: "روم" };

export default function AdminDashboardTab() {
  const [metric, setMetric] = useState<HourlyMetric>("hands");
  // هر ۳۰ ثانیه خودکار تازه می‌شود
  const { data, status, refetch, isFetching } = useAdminGet<MonitorOverview>("admin/monitor/overview", { refetchIntervalMs: 30_000 });

  if (status === "loading") return <LinearProgress />;
  if (status === "error" || !data) {
    return <Alert severity="error" action={<Button onClick={() => refetch()}>تلاش دوباره</Button>}>بارگذاری داشبورد ناموفق بود</Alert>;
  }

  const hourlyValues = Array.from({ length: 24 }, (_, hourIndex) => data.hourly[hourIndex]?.[metric] ?? 0);
  const labelOfHour = (hourIndex: number) => formatHourFa(data.fromMs + hourIndex * 3_600_000);

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
        <Chip size="small" color="success" variant="outlined" label={`${formatNumberFa(data.liveRoomCount)} روم در حال بازی`} />
        <Button size="small" startIcon={<RefreshRounded />} onClick={() => refetch()} disabled={isFetching}>تازه‌سازی</Button>
      </Stack>

      <Box sx={{ display: "grid", gap: 1.25, gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(3, 1fr)" } }}>
        <KpiCard label="روم‌های در حال بازی" value={formatNumberFa(data.liveRoomCount)} icon={<MeetingRoomRounded fontSize="small" />} tone="success" hint="همین الان" />
        <KpiCard label="ورود امروز" value={formatNumberFa(data.today.visitors)} icon={<LoginRounded fontSize="small" />} tone="info" hint="کاربر یکتا" />
        <KpiCard label="بازیکن امروز" value={formatNumberFa(data.today.players)} icon={<GroupsRounded fontSize="small" />} tone="primary" hint="حداقل یک دست" />
        <KpiCard label="دست‌های امروز" value={formatNumberFa(data.today.hands)} icon={<SportsEsportsRounded fontSize="small" />} tone="secondary" />
        <KpiCard label="میانگین مدت دست" value={data.today.avgHandMinutes == null ? "—" : `${formatNumberFa(data.today.avgHandMinutes, 1)} دقیقه`} icon={<TimerRounded fontSize="small" />} tone="warning" />
        <KpiCard label="میانگین نوبت در دست" value={formatNumberFa(data.today.avgTurns, 1)} icon={<StyleRounded fontSize="small" />} tone="error" hint="برای هر بازیکن" />
      </Box>

      <SectionTitle
        action={
          <ToggleButtonGroup size="small" exclusive value={metric} onChange={(_, nextMetric) => nextMetric && setMetric(nextMetric)}>
            <ToggleButton value="hands">دست</ToggleButton>
            <ToggleButton value="players">بازیکن</ToggleButton>
            <ToggleButton value="rooms">روم</ToggleButton>
          </ToggleButtonGroup>
        }
      >
        فعالیت ۲۴ ساعت گذشته
      </SectionTitle>
      <GlassPanel sx={{ p: 1.5 }}>
        <HourlyBarChart values={hourlyValues} labelOf={labelOfHour} unitLabel={METRIC_UNITS[metric]} />
      </GlassPanel>

      <SectionTitle>روم‌های زنده</SectionTitle>
      {data.liveRooms.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ px: 0.5 }}>الان روم فعالی نیست.</Typography>
      ) : (
        <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1}>
          {data.liveRooms.map((roomItem) => <Chip key={roomItem.id} label={roomItem.name || roomItem.id.slice(0, 8)} />)}
        </Stack>
      )}
    </Box>
  );
}