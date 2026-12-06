import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Avatar, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Drawer, InputAdornment,
  LinearProgress, MenuItem, Select, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography,
  useMediaQuery, useTheme,
} from "@mui/material";
import SearchRounded from "@mui/icons-material/SearchRounded";
import EditRounded from "@mui/icons-material/EditRounded";
import DeleteRounded from "@mui/icons-material/DeleteRounded";
import SendRounded from "@mui/icons-material/SendRounded";
import { useSnackbar } from "hooks/useSnackbar";   // ← با مسیر import در AdminPage قدیمی‌ات یکی کن
import { ADMIN_QUERY_PREFIX, useAdminGet, useAdminMutation } from "../../api/adminApi";
import { MonitorUserDetail, MonitorUserRow, MonitorUsersResponse } from "../../api/adminMonitorTypes";
import { GlassPanel, glassOverlayProps, glassPaperSx } from "../../glass/adminGlass";
import {
  AdminConfirmDialog, BluffTurnBars, formatDateTimeFa, formatNumberFa, formatRelativeFa, HourlyBarChart, SectionTitle,
} from "../../widgets/adminWidgets";
import { readServerErrorMessage } from "../adminServerMessage";

const PAGE_SIZE_STEP = 20;
const SORT_OPTIONS = [
  { key: "last_played", label: "آخرین بازی" },
  { key: "hands_7d", label: "۷ روز اخیر" },
  { key: "hands_total", label: "کل دست‌ها" },
  { key: "name", label: "نام" },
];

const displayName = (user: MonitorUserRow) => [user.first_name, user.last_name].filter(Boolean).join(" ") || user.username || `#${user.id}`;

export default function AdminUsersTab() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const snackbar = useSnackbar();
  const queryClient = useQueryClient();
  const { mutate } = useAdminMutation();

  const [searchText, setSearchText] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [sortKey, setSortKey] = useState("last_played");
  const [pageSize, setPageSize] = useState(PAGE_SIZE_STEP);
  const [selectedUser, setSelectedUser] = useState<MonitorUserRow | null>(null);
  const [editUser, setEditUser] = useState<MonitorUserRow | null>(null);
  const [userToDelete, setUserToDelete] = useState<MonitorUserRow | null>(null);

  // جستجو با ۴۰۰ میلی‌ثانیه تأخیر اعمال می‌شود
  useEffect(() => {
    const timeoutId = window.setTimeout(() => { setAppliedSearch(searchText.trim()); setPageSize(PAGE_SIZE_STEP); }, 400);
    return () => window.clearTimeout(timeoutId);
  }, [searchText]);

  const { data, status, isFetching } = useAdminGet<MonitorUsersResponse>(
    `admin/monitor/users?size=${pageSize}&sort=${sortKey}&q=${encodeURIComponent(appliedSearch)}`,
  );
  const { data: detail } = useAdminGet<MonitorUserDetail>(`admin/monitor/users/${selectedUser?.id ?? 0}`, { enabled: !!selectedUser });

  const refreshAll = () => queryClient.invalidateQueries({ queryKey: [ADMIN_QUERY_PREFIX] });
  const onFail = (error: any) => snackbar(readServerErrorMessage(error, "خطا در انجام عملیات"), "error");

  function saveEdit() {
    if (!editUser) return;
    mutate(
      {
        entity: `admin/users/${editUser.id}`, method: "patch",
        data: { first_name: editUser.first_name, last_name: editUser.last_name, role: editUser.role, active_room_id: editUser.active_room_id },
      } as any,
      { onSuccess: () => { snackbar("ذخیره شد", "success"); setEditUser(null); setSelectedUser(null); refreshAll(); }, onError: onFail },
    );
  }
  function sendTestReminder(user: MonitorUserRow) {
    mutate({ entity: `admin/test-reminder/${user.id}`, method: "post" } as any, {
      onSuccess: () => snackbar("پیام ارسال شد", "success"), onError: onFail,
    });
  }
  function confirmDelete() {
    if (!userToDelete) return;
    mutate({ entity: `admin/users/${userToDelete.id}`, method: "delete" } as any, {
      onSuccess: () => { snackbar("کاربر حذف شد", "success"); setSelectedUser(null); refreshAll(); }, onError: onFail,
    });
    setUserToDelete(null);
  }

  return (
    <Box>
      <TextField
        fullWidth size="small" placeholder="جستجو: نام، یوزرنیم یا Telegram ID" value={searchText}
        onChange={(changeEvent) => setSearchText(changeEvent.target.value)}
        InputProps={{ startAdornment: <InputAdornment position="start"><SearchRounded fontSize="small" /></InputAdornment> }}
        sx={{ mb: 1 }}
      />
      <Box sx={{ overflowX: "auto", pb: 0.5, mb: 1 }}>
        <ToggleButtonGroup size="small" exclusive value={sortKey} onChange={(_, nextSort) => nextSort && setSortKey(nextSort)}>
          {SORT_OPTIONS.map((sortOption) => <ToggleButton key={sortOption.key} value={sortOption.key} sx={{ whiteSpace: "nowrap", px: 1.5 }}>{sortOption.label}</ToggleButton>)}
        </ToggleButtonGroup>
      </Box>

      {(status === "loading" || isFetching) && <LinearProgress sx={{ mb: 1 }} />}
      {data && <Typography variant="caption" color="text.secondary" sx={{ px: 0.5 }}>{formatNumberFa(data.total)} کاربر</Typography>}

      <Stack spacing={1} sx={{ mt: 1 }}>
        {data?.rows.map((userRow) => (
          <GlassPanel key={userRow.id} interactive radius={22} onClick={() => setSelectedUser(userRow)} sx={{ p: 1.5 }}>
            <Stack direction="row" spacing={1.25} alignItems="center">
              <Avatar src={userRow.photo_url || undefined}>{userRow.first_name?.[0]}</Avatar>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <Typography fontWeight={700} noWrap>{displayName(userRow)}</Typography>
                  {userRow.role === "admin" && <Chip size="small" color="primary" label="ادمین" sx={{ height: 18, fontSize: 10 }} />}
                </Stack>
                <Typography variant="caption" color="text.secondary" noWrap component="div">
                  آخرین بازی: {formatRelativeFa(userRow.lastPlayedAt)}
                </Typography>
              </Box>
              <Box sx={{ textAlign: "center", minWidth: 44 }}>
                <Typography fontWeight={800}>{formatNumberFa(userRow.hands7d)}</Typography>
                <Typography sx={{ fontSize: 10 }} color="text.secondary">۷ روز</Typography>
              </Box>
              <Box sx={{ textAlign: "center", minWidth: 44 }}>
                <Typography fontWeight={800}>{formatNumberFa(userRow.handsTotal)}</Typography>
                <Typography sx={{ fontSize: 10 }} color="text.secondary">کل</Typography>
              </Box>
            </Stack>
          </GlassPanel>
        ))}
      </Stack>

      {data && data.rows.length < data.total && (
        <Button fullWidth sx={{ mt: 1.5 }} onClick={() => setPageSize((currentSize) => currentSize + PAGE_SIZE_STEP)}>نمایش بیشتر</Button>
      )}

      {/* برگه‌ی جزئیات کاربر */}
      <Drawer
        anchor="bottom" open={!!selectedUser} onClose={() => setSelectedUser(null)} {...glassOverlayProps}
        PaperProps={{
          sx: (currentTheme: any) => glassPaperSx(currentTheme, {
            borderRadius: "28px 28px 0 0", maxHeight: "88dvh", p: 2, pb: "calc(16px + env(safe-area-inset-bottom))",
          }),
        }}
      >
        {selectedUser && (
          <Box>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
              <Avatar src={selectedUser.photo_url || undefined} sx={{ width: 52, height: 52 }}>{selectedUser.first_name?.[0]}</Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="h6" noWrap>{displayName(selectedUser)}</Typography>
                <Typography variant="caption" color="text.secondary" dir="ltr" component="div">
                  id {selectedUser.id} · tg {selectedUser.telegram_id ?? "—"} {selectedUser.username ? `· @${selectedUser.username}` : ""}
                </Typography>
              </Box>
            </Stack>
            <Typography variant="body2" color="text.secondary">
              آخرین بازی: {selectedUser.lastPlayedAt ? `${formatRelativeFa(selectedUser.lastPlayedAt)} (${formatDateTimeFa(selectedUser.lastPlayedAt)})` : "هنوز بازی نکرده"}
              {selectedUser.active_room_id ? ` · روم فعال: ${selectedUser.active_room_id}` : ""}
            </Typography>

            <SectionTitle>بلوف در هر دور</SectionTitle>
            <BluffTurnBars claims={selectedUser.claimsByTurn} bluffs={selectedUser.bluffsByTurn} />

            <SectionTitle>ساعت‌های بازی (۳۰ روز اخیر)</SectionTitle>
            {detail ? (
              <HourlyBarChart values={detail.hoursOfDay} labelOf={(hourIndex) => formatNumberFa(hourIndex)} unitLabel="دست" />
            ) : <LinearProgress />}

            <SectionTitle>آخرین دست‌ها</SectionTitle>
            <Stack spacing={0.5}>
              {detail?.recentHands.length === 0 && <Typography variant="body2" color="text.secondary">دست ثبت‌شده‌ای نیست.</Typography>}
              {detail?.recentHands.map((handItem, handIndex) => (
                <Stack key={handIndex} direction="row" justifyContent="space-between" alignItems="center" sx={{ py: 0.5, borderBottom: 1, borderColor: "divider" }}>
                  <Typography variant="body2">{formatDateTimeFa(handItem.endedAt)}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {formatNumberFa(handItem.durationMinutes, 1)} دقیقه · {formatNumberFa(handItem.turns)} نوبت · بلوف {formatNumberFa(handItem.bluffs)}/{formatNumberFa(handItem.claims)}
                  </Typography>
                  <Chip size="small" color={handItem.won ? "success" : "default"} label={handItem.won ? "برد" : "باخت"} />
                </Stack>
              ))}
            </Stack>

            <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
              <Button fullWidth variant="outlined" startIcon={<EditRounded />} onClick={() => setEditUser(selectedUser)}>ویرایش</Button>
              <Button fullWidth variant="outlined" startIcon={<SendRounded />} onClick={() => sendTestReminder(selectedUser)}>تست پیام</Button>
              <Button fullWidth variant="outlined" color="error" startIcon={<DeleteRounded />} onClick={() => setUserToDelete(selectedUser)}>حذف</Button>
            </Stack>
          </Box>
        )}
      </Drawer>

      {/* ویرایش: روی موبایل تمام‌صفحه */}
      <Dialog
        open={!!editUser} onClose={() => setEditUser(null)} fullScreen={isMobile} fullWidth maxWidth="xs" {...glassOverlayProps}
        PaperProps={{ sx: (currentTheme: any) => glassPaperSx(currentTheme) }}
      >
        <DialogTitle>ویرایش کاربر {editUser?.id}</DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
          <TextField label="نام" value={editUser?.first_name || ""} onChange={(changeEvent) => setEditUser(editUser && { ...editUser, first_name: changeEvent.target.value })} />
          <TextField label="نام خانوادگی" value={editUser?.last_name || ""} onChange={(changeEvent) => setEditUser(editUser && { ...editUser, last_name: changeEvent.target.value })} />
          <Select value={editUser?.role || "player"} onChange={(changeEvent) => setEditUser(editUser && { ...editUser, role: changeEvent.target.value as string })}>
            <MenuItem value="player">player</MenuItem>
            <MenuItem value="admin">admin</MenuItem>
          </Select>
          <TextField
            label="active_room_id (خالی برای پاک کردن)" value={editUser?.active_room_id || ""}
            onChange={(changeEvent) => setEditUser(editUser && { ...editUser, active_room_id: changeEvent.target.value || null })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditUser(null)}>انصراف</Button>
          <Button variant="contained" onClick={saveEdit}>ذخیره</Button>
        </DialogActions>
      </Dialog>

      <AdminConfirmDialog
        open={!!userToDelete} onCancel={() => setUserToDelete(null)} onConfirm={confirmDelete}
        title="حذف کاربر" message={`کاربر «${userToDelete ? displayName(userToDelete) : ""}» حذف شود؟`}
      />
    </Box>
  );
}