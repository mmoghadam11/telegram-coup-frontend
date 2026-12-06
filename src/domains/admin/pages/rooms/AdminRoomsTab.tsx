import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  alpha, Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, LinearProgress,
  MenuItem, Select, Stack, TextField, Typography, useMediaQuery, useTheme,
} from "@mui/material";
import EditRounded from "@mui/icons-material/EditRounded";
import DeleteRounded from "@mui/icons-material/DeleteRounded";
import { useSnackbar } from "hooks/useSnackbar";   // ← با مسیر import در AdminPage قدیمی‌ات یکی کن
import { ADMIN_QUERY_PREFIX, useAdminGet, useAdminMutation } from "../../api/adminApi";
import { MonitorRoomActivity, MonitorRoomsResponse } from "../../api/adminMonitorTypes";
import { GlassPanel, glassOverlayProps, glassPaperSx } from "../../glass/adminGlass";
import { AdminConfirmDialog, formatHourFa, formatNumberFa, formatRelativeFa, SectionTitle } from "../../widgets/adminWidgets";
import { readServerErrorMessage } from "../adminServerMessage";

const MANAGE_PAGE_STEP = 15;

// ۲۴ خانه‌ی کوچک؛ هر چه دست بیشتر، رنگ پررنگ‌تر
function RoomHeatStrip({ activity, fromMs }: { activity: MonitorRoomActivity; fromMs: number }) {
  const peak = Math.max(1, ...activity.hours);
  return (
    <Box dir="ltr">
      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(24, 1fr)", gap: "2px" }}>
        {activity.hours.map((handCount, hourIndex) => (
          <Box
            key={hourIndex} title={`${formatHourFa(fromMs + hourIndex * 3_600_000)} · ${handCount} دست`}
            sx={(theme) => ({
              height: 18, borderRadius: "4px",
              bgcolor: handCount > 0 ? alpha(theme.palette.primary.main, 0.25 + 0.75 * (handCount / peak)) : theme.palette.action.disabledBackground,
              boxShadow: handCount > 0 ? `0 0 8px ${alpha(theme.palette.primary.main, 0.35 * (handCount / peak))}` : "none",
            })}
          />
        ))}
      </Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", mt: 0.25 }}>
        {[0, 6, 12, 18, 23].map((labelIndex) => (
          <Typography key={labelIndex} sx={{ fontSize: 9 }} color="text.disabled">{formatHourFa(fromMs + labelIndex * 3_600_000)}</Typography>
        ))}
      </Box>
    </Box>
  );
}

export default function AdminRoomsTab() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const snackbar = useSnackbar();
  const queryClient = useQueryClient();
  const { mutate } = useAdminMutation();

  const [manageSize, setManageSize] = useState(MANAGE_PAGE_STEP);
  const [editRoom, setEditRoom] = useState<any>(null);
  const [roomToDelete, setRoomToDelete] = useState<any>(null);

  const { data, status } = useAdminGet<MonitorRoomsResponse>("admin/monitor/rooms", { refetchIntervalMs: 30_000 });
  const { data: manageData } = useAdminGet<{ rooms: any[]; totalElements: number }>(`admin/rooms?page=1&size=${manageSize}`);

  const refreshAll = () => queryClient.invalidateQueries({ queryKey: [ADMIN_QUERY_PREFIX] });
  const onFail = (error: any) => snackbar(readServerErrorMessage(error, "خطا در انجام عملیات"), "error");

  function saveRoom() {
    mutate({ entity: `admin/rooms/${editRoom.id}`, method: "patch", data: { name: editRoom.name, status: editRoom.status } } as any, {
      onSuccess: () => { snackbar("ذخیره شد", "success"); setEditRoom(null); refreshAll(); }, onError: onFail,
    });
  }
  function confirmDelete() {
    if (!roomToDelete) return;
    mutate({ entity: `admin/rooms/${roomToDelete.id}`, method: "delete" } as any, {
      onSuccess: () => { snackbar("روم حذف شد", "success"); refreshAll(); }, onError: onFail,
    });
    setRoomToDelete(null);
  }

  if (status === "loading") return <LinearProgress />;
  if (status === "error" || !data) return <Alert severity="error">بارگذاری روم‌ها ناموفق بود</Alert>;

  return (
    <Box>
      <SectionTitle>در حال بازی ({formatNumberFa(data.live.length)})</SectionTitle>
      {data.live.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ px: 0.5 }}>الان روم فعالی نیست.</Typography>
      ) : (
        <Stack direction="row" flexWrap="wrap" useFlexGap spacing={1}>
          {data.live.map((roomItem) => <Chip key={roomItem.id} color="success" variant="outlined" label={roomItem.name || roomItem.id.slice(0, 8)} />)}
        </Stack>
      )}

      <SectionTitle>فعالیت ۲۴ ساعت گذشته</SectionTitle>
      {data.activity.length === 0 && <Typography variant="body2" color="text.secondary" sx={{ px: 0.5 }}>در ۲۴ ساعت گذشته دستی ثبت نشده.</Typography>}
      <Stack spacing={1}>
        {data.activity.map((activityItem) => (
          <GlassPanel key={activityItem.roomId} sx={{ p: 1.5 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mb: 1 }}>
              <Typography fontWeight={700} noWrap sx={{ minWidth: 0 }}>{activityItem.name || activityItem.roomId.slice(0, 8)}</Typography>
              <Typography variant="caption" color="text.secondary" noWrap>
                {formatNumberFa(activityItem.hands)} دست · {formatNumberFa(activityItem.players)} بازیکن · {formatRelativeFa(activityItem.lastAt)}
              </Typography>
            </Stack>
            <RoomHeatStrip activity={activityItem} fromMs={data.fromMs} />
          </GlassPanel>
        ))}
      </Stack>

      <SectionTitle>مدیریت روم‌ها</SectionTitle>
      <Stack spacing={1}>
        {manageData?.rooms.map((roomItem) => (
          <GlassPanel key={roomItem.id} radius={20} sx={{ p: 1.25, display: "flex", alignItems: "center", gap: 1 }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography fontWeight={600} noWrap>{roomItem.name || "(بدون نام)"}</Typography>
              <Typography variant="caption" color="text.secondary" noWrap component="div" dir="ltr" sx={{ textAlign: "start" }}>{roomItem.id}</Typography>
            </Box>
            <Chip size="small" label={roomItem.status} color={roomItem.status === "playing" ? "success" : "default"} />
            <Button size="small" onClick={() => setEditRoom(roomItem)} aria-label="ویرایش"><EditRounded fontSize="small" /></Button>
            <Button size="small" color="error" onClick={() => setRoomToDelete(roomItem)} aria-label="حذف"><DeleteRounded fontSize="small" /></Button>
          </GlassPanel>
        ))}
      </Stack>
      {manageData && manageData.rooms.length < manageData.totalElements && (
        <Button fullWidth sx={{ mt: 1.5 }} onClick={() => setManageSize((currentSize) => currentSize + MANAGE_PAGE_STEP)}>نمایش بیشتر</Button>
      )}

      <Dialog
        open={!!editRoom} onClose={() => setEditRoom(null)} fullScreen={isMobile} fullWidth maxWidth="xs" {...glassOverlayProps}
        PaperProps={{ sx: (currentTheme: any) => glassPaperSx(currentTheme) }}
      >
        <DialogTitle>ویرایش روم</DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          <TextField label="نام" value={editRoom?.name || ""} onChange={(changeEvent) => setEditRoom({ ...editRoom, name: changeEvent.target.value })} />
          <Select value={editRoom?.status || "waiting"} onChange={(changeEvent) => setEditRoom({ ...editRoom, status: changeEvent.target.value })}>
            <MenuItem value="waiting">waiting</MenuItem>
            <MenuItem value="starting">starting</MenuItem>
            <MenuItem value="playing">playing</MenuItem>
            <MenuItem value="closed">closed</MenuItem>
          </Select>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditRoom(null)}>انصراف</Button>
          <Button variant="contained" onClick={saveRoom}>ذخیره</Button>
        </DialogActions>
      </Dialog>

      <AdminConfirmDialog
        open={!!roomToDelete} onCancel={() => setRoomToDelete(null)} onConfirm={confirmDelete}
        title="حذف روم" message={`روم «${roomToDelete?.name ?? ""}» حذف شود؟`}
      />
    </Box>
  );
}