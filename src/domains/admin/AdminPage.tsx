import { ReactNode, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  alpha, Box, ButtonBase, Container, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Typography,
  useMediaQuery, useTheme,
} from "@mui/material";
import DashboardRounded from "@mui/icons-material/DashboardRounded";
import PeopleAltRounded from "@mui/icons-material/PeopleAltRounded";
import MeetingRoomRounded from "@mui/icons-material/MeetingRoomRounded";
import DnsRounded from "@mui/icons-material/DnsRounded";
import EmojiEmotionsRounded from "@mui/icons-material/EmojiEmotionsRounded";
import SmartToyRounded from "@mui/icons-material/SmartToyRounded";
import MoreHorizRounded from "@mui/icons-material/MoreHorizRounded";

import AdminUsersTab from "./pages/users/AdminUsersTab";
import AdminRoomsTab from "./pages/rooms/AdminRoomsTab";
import AdminServerTab from "./pages/server/AdminServerTab";
import ReactionsAdminTab from "./pages/ReactionsAdminTab";
import BotCommentsAdminTab from "./pages/bot/BotCommentsAdminTab";
import { GlassBackdrop, glassOverlayProps, glassPaperSx, glassScopeSx, glassSurfaceSx } from "./glass/adminGlass";
import AdminDashboardTab from "./dashboard/AdminDashboardTab";

interface AdminSection {
  key: string;
  label: string;
  icon: ReactNode;
  inBottomBar: boolean;   // در نوار پایین موبایل؛ بقیه داخل «بیشتر»
  render: () => ReactNode;
}

const ADMIN_SECTIONS: AdminSection[] = [
  { key: "dashboard", label: "داشبورد", icon: <DashboardRounded />, inBottomBar: true, render: () => <AdminDashboardTab /> },
  { key: "users", label: "کاربران", icon: <PeopleAltRounded />, inBottomBar: true, render: () => <AdminUsersTab /> },
  { key: "rooms", label: "روم‌ها", icon: <MeetingRoomRounded />, inBottomBar: true, render: () => <AdminRoomsTab /> },
  { key: "server", label: "سرور", icon: <DnsRounded />, inBottomBar: true, render: () => <AdminServerTab /> },
  { key: "reactions", label: "واکنش‌ها", icon: <EmojiEmotionsRounded />, inBottomBar: false, render: () => <ReactionsAdminTab /> },
  { key: "bot", label: "کامنت ربات‌ها", icon: <SmartToyRounded />, inBottomBar: false, render: () => <BotCommentsAdminTab /> },
];
const FLOATING_BAR_SPACE = 104;   // فضای خالی پایین صفحه تا زیر نوار شناور نرود

// یک آیتم ناوبری؛ آیتم فعال مثل یک حباب شیشه‌ای کمی بالا می‌آید
function GlassNavItem({ label, icon, active, horizontal, onClick }: { label: string; icon: ReactNode; active: boolean; horizontal?: boolean; onClick: () => void }) {
  return (
    <ButtonBase
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      sx={(theme) => {
        const dark = theme.palette.mode === "dark";
        return {
          flex: horizontal ? "0 0 auto" : 1, minWidth: 0, px: horizontal ? 2 : 0.5, py: 1,
          flexDirection: horizontal ? "row" : "column", gap: horizontal ? 1 : 0.25, borderRadius: "20px",
          fontSize: horizontal ? 13 : 11, fontWeight: active ? 800 : 600, whiteSpace: "nowrap",
          color: active ? theme.palette.primary.main : theme.palette.text.secondary,
          background: active ? alpha(theme.palette.primary.main, dark ? 0.26 : 0.16) : "transparent",
          boxShadow: active ? `inset 0 1px 0 rgba(255,255,255,${dark ? 0.2 : 0.85}), 0 6px 16px ${alpha(theme.palette.primary.main, 0.28)}` : "none",
          transform: !horizontal && active ? "translateY(-3px)" : "none",
          transition: "all .28s cubic-bezier(.3,1.4,.5,1)",
        };
      }}
    >
      {icon}
      <span>{label}</span>
    </ButtonBase>
  );
}

export default function AdminPage() {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  // بخش فعلی در آدرس (?s=users) می‌ماند؛ با رفرش یا برگشت از دیالوگ‌ها گم نمی‌شود
  const [searchParams, setSearchParams] = useSearchParams();
  const [moreOpen, setMoreOpen] = useState(false);

  const activeSection = ADMIN_SECTIONS.find((sectionItem) => sectionItem.key === searchParams.get("s")) ?? ADMIN_SECTIONS[0];
  const goToSection = (sectionKey: string) => setSearchParams({ s: sectionKey }, { replace: true });

  return (
    // isolation: پس‌زمینه‌ی fixed با zIndex منفی داخل همین صفحه می‌ماند و زیر محتوا قرار می‌گیرد
    <Box sx={(currentTheme) => ({ position: "relative", isolation: "isolate", minHeight: "100%", ...glassScopeSx(currentTheme) })}>
      <GlassBackdrop />
      <Container maxWidth="md" sx={{ py: 2, pb: isDesktop ? 3 : `${FLOATING_BAR_SPACE}px` }}>
        <Box sx={{ mb: 1.5, px: 0.5 }}>
          <Typography variant="h6" fontWeight={800}>پنل ادمین</Typography>
          <Typography variant="caption" color="text.secondary">{activeSection.label}</Typography>
        </Box>

        {isDesktop && (
          <Box sx={(currentTheme) => ({ ...glassSurfaceSx(currentTheme), borderRadius: "26px", p: 0.75, mb: 2, display: "flex", gap: 0.5, overflowX: "auto" })}>
            {ADMIN_SECTIONS.map((sectionItem) => (
              <GlassNavItem key={sectionItem.key} horizontal label={sectionItem.label} icon={sectionItem.icon} active={sectionItem.key === activeSection.key} onClick={() => goToSection(sectionItem.key)} />
            ))}
          </Box>
        )}

        {activeSection.render()}
      </Container>

      {!isDesktop && (
        <>
          <Box
            component="nav"
            sx={(currentTheme) => ({
              ...glassSurfaceSx(currentTheme), borderRadius: "30px", p: 0.75, display: "flex", gap: 0.25,
              position: "fixed", insetInline: 12, bottom: "calc(12px + env(safe-area-inset-bottom))", zIndex: currentTheme.zIndex.appBar,
            })}
          >
            {ADMIN_SECTIONS.filter((sectionItem) => sectionItem.inBottomBar).map((sectionItem) => (
              <GlassNavItem key={sectionItem.key} label={sectionItem.label} icon={sectionItem.icon} active={sectionItem.key === activeSection.key} onClick={() => goToSection(sectionItem.key)} />
            ))}
            <GlassNavItem label="بیشتر" icon={<MoreHorizRounded />} active={!activeSection.inBottomBar} onClick={() => setMoreOpen(true)} />
          </Box>

          <Drawer
            anchor="bottom" open={moreOpen} onClose={() => setMoreOpen(false)} {...glassOverlayProps}
            PaperProps={{ sx: (currentTheme: any) => glassPaperSx(currentTheme, { borderRadius: "28px 28px 0 0", pb: "env(safe-area-inset-bottom)" }) }}
          >
            <List>
              {ADMIN_SECTIONS.filter((sectionItem) => !sectionItem.inBottomBar).map((sectionItem) => (
                <ListItemButton key={sectionItem.key} selected={sectionItem.key === activeSection.key} onClick={() => { goToSection(sectionItem.key); setMoreOpen(false); }}>
                  <ListItemIcon>{sectionItem.icon}</ListItemIcon>
                  <ListItemText primary={sectionItem.label} />
                </ListItemButton>
              ))}
            </List>
          </Drawer>
        </>
      )}
    </Box>
  );
}