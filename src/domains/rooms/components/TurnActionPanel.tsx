import { Box, Stack, Typography } from "@mui/material";
import ActionCarousel from "components/cards/ActionCarousel";
import { ACTION_CARD_DATA } from "shared/constants/actionCards";
import { SkinSelection } from "shared/cardSkins";
import ActionButton from "./ActionButton";
import CoupCardItem from "./CoupCardItem";

// این‌ها در کاروسل نمی‌آیند؛ اکشن‌های رایگان و کودتا جداگانه چیده می‌شوند
const EXCLUDED_FROM_CAROUSEL = ["income", "foreign_aid", "coup", "coup1"];
const FORCED_COUP_COINS = 10;          // با این تعداد سکه یا بیشتر فقط کودتا مجاز است
const FORCED_COUP_ASPECT_RATIO = "21/9"; // کوتاه‌تر از ۱۶/۹ تا ارتفاعش نزدیک ردیف عادی بماند

interface TurnActionPanelProps {
  coins: number;
  skins?: SkinSelection;
  onSelect: (action: string) => void;
}

function SectionCaption({ children, gold }: { children: string; gold?: boolean }) {
  return (
    <Typography sx={{ fontSize: 11, fontWeight: 800, px: 0.25, mb: 0.5, color: gold ? "#f5c451" : "#fff" }}>
      {children}
    </Typography>
  );
}

export default function TurnActionPanel({ coins, skins, onSelect }: TurnActionPanelProps) {
  const coupCost = ACTION_CARD_DATA.coup1.cost;
  const mustCoup = coins >= FORCED_COUP_COINS;
  const canCoup = coins >= coupCost;

  // کارت‌هایی که با ادعا انجام می‌شوند و سکه‌ی کافی برایشان داریم
  const carouselActions = Object.keys(ACTION_CARD_DATA)
    .filter((actionKey) => !EXCLUDED_FROM_CAROUSEL.includes(actionKey) && coins >= ACTION_CARD_DATA[actionKey].cost)
    .map((actionKey) => ({ action: actionKey, ...ACTION_CARD_DATA[actionKey] }));

  return (
    <Box sx={{ p: 0.75, borderRadius: 3, background: "rgba(0,0,0,.28)", border: "1px solid rgba(255,255,255,.1)" }}>
      {mustCoup ? (
        <>
          <SectionCaption gold>با این سکه‌ها باید کودتا کنی</SectionCaption>
          <CoupCardItem aspectRatio={FORCED_COUP_ASPECT_RATIO} onClick={() => onSelect("coup")} />
        </>
      ) : (
        // دو ستون: چپ کاروسل کارت‌ها (۷/۱۲)، راست اکشن‌های بدون کارت (۵/۱۲).
        // ارتفاع ردیف را کارت‌ها تعیین می‌کنند؛ ستون راست همان ارتفاع را بین دکمه‌ها تقسیم می‌کند
        <Box sx={{ display: "grid", gap: 1, gridTemplateColumns: carouselActions.length ? "7fr 5fr" : "1fr" }}>
          {carouselActions.length > 0 && (
            // minWidth: 0 لازم است تا کاروسل (embla) ستون grid را از عرض خودش بیرون نکشد
            <Box sx={{ minWidth: 0 }}>
              <SectionCaption>با ادعای کارت</SectionCaption>
              <ActionCarousel actions={carouselActions} onSelect={onSelect} skins={skins} />
            </Box>
          )}
          <Box sx={{ minWidth: 0, display: "flex", flexDirection: "column" }}>
            <SectionCaption>بدون کارت</SectionCaption>
            <Stack spacing={1} sx={{ flex: 1 }}>
              <ActionButton action="income" onClick={onSelect} compact={canCoup} sx={{ flex: 1 }} />
              <ActionButton action="foreign_aid" onClick={onSelect} compact={canCoup} sx={{ flex: 1 }} />
              {/* ۷ تا ۹ سکه: کودتای طلایی، سومین آیتم همین ستون */}
              {canCoup && <CoupCardItem variant="compact" onClick={() => onSelect("coup")} />}
            </Stack>
          </Box>
        </Box>
      )}
    </Box>
  );
}