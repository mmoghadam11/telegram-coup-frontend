import { Box, Typography } from "@mui/material";
import ActionCarousel from "components/cards/ActionCarousel";
import { ACTION_CARD_DATA } from "shared/constants/actionCards";
import { SkinSelection } from "shared/cardSkins";
import ActionButton from "./ActionButton";
import CoupCardItem from "./CoupCardItem";
import { COMPACT_SCREEN_QUERY, TINY_SCREEN_QUERY } from "../constants/roomLayoutConfig";

// این‌ها در کاروسل نمی‌آیند؛ اکشن‌های رایگان و کودتا جداگانه چیده می‌شوند
const EXCLUDED_FROM_CAROUSEL = ["income", "foreign_aid", "coup", "coup1"];
const FORCED_COUP_COINS = 10;          // با این تعداد سکه یا بیشتر فقط کودتا مجاز است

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

  // سه دکمه زیر هم (کودتای ۷ تا ۹ سکه) روی گوشی کوتاه کمی فشرده‌تر می‌شوند تا در اسلات جا شوند
  const denseButtonSx = canCoup
    ? {
        flex: 1,
        [COMPACT_SCREEN_QUERY]: { minHeight: 34, "& img": { height: 28 } },
        [TINY_SCREEN_QUERY]: { minHeight: 30, "& img": { height: 24 } },
      }
    : { flex: 1 };

  return (
    // قاب پنل کل اسلات را پر می‌کند؛ ارتفاعش از بیرون (اسلات اکشن در Room) تعیین می‌شود
    <Box
      sx={{
        height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", overflow: "hidden",
        p: 0.75, borderRadius: 3, background: "rgba(0,0,0,.28)", border: "1px solid rgba(255,255,255,.1)",
      }}
    >
      {mustCoup ? (
        <>
          <SectionCaption gold>با این سکه‌ها باید کودتا کنی</SectionCaption>
          {/* کارت کودتا کل فضای باقی‌مانده را پر می‌کند (به‌جای نسبت ثابت) */}
          <CoupCardItem onClick={() => onSelect("coup")} sx={{ flex: 1, aspectRatio: "auto" }} />
        </>
      ) : (
        // دو ستون: چپ کاروسل کارت‌ها (۷/۱۲)، راست اکشن‌های بدون کارت (۵/۱۲).
        // ارتفاع هر دو ستون همان ارتفاع اسلات است؛ کارت‌های کاروسل از روی همین ارتفاع اندازه می‌گیرند
        <Box
          sx={{
            flex: 1, minHeight: 0, display: "grid", gap: 1,
            gridTemplateColumns: carouselActions.length ? "7fr 5fr" : "1fr",
            gridTemplateRows: "minmax(0, 1fr)",
          }}
        >
          {carouselActions.length > 0 && (
            // minWidth: 0 لازم است تا کاروسل (embla) ستون grid را از عرض خودش بیرون نکشد
            <Box sx={{ minWidth: 0, minHeight: 0, display: "flex", flexDirection: "column" }}>
              <SectionCaption>با ادعای کارت</SectionCaption>
              <Box sx={{ flex: 1, minHeight: 0 }}>
                <ActionCarousel actions={carouselActions} onSelect={onSelect} skins={skins} fillHeight />
              </Box>
            </Box>
          )}
          <Box sx={{ minWidth: 0, minHeight: 0, display: "flex", flexDirection: "column" }}>
            <SectionCaption>بدون کارت</SectionCaption>
            <Box
              sx={{
                flex: 1, minHeight: 0, display: "flex", flexDirection: "column", gap: 1,
                [COMPACT_SCREEN_QUERY]: { gap: 0.75 },
              }}
            >
              <ActionButton action="income" onClick={onSelect} compact={canCoup} sx={denseButtonSx} />
              <ActionButton action="foreign_aid" onClick={onSelect} compact={canCoup} sx={denseButtonSx} />
              {/* ۷ تا ۹ سکه: کودتای طلایی، سومین آیتم همین ستون */}
              {canCoup && (
                <CoupCardItem
                  variant="compact"
                  onClick={() => onSelect("coup")}
                  sx={{ [COMPACT_SCREEN_QUERY]: { minHeight: 34 }, [TINY_SCREEN_QUERY]: { minHeight: 30 } }}
                />
              )}
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
}