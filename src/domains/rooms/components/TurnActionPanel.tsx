import { Box, Typography } from "@mui/material";
import { motion, useReducedMotion } from "motion/react";
import { useAssets } from "context/AssetPreloadContext";
import { cardImagePath, SkinSelection } from "shared/cardSkins";
import { ACTION_CARD_DATA, ACTION_ROLE } from "shared/constants/actionCards";

const FREE_ACTIONS = ["income", "foreign_aid"];
const FREE_ACTION_GAIN: Record<string, string> = { income: "+۱ سکه", foreign_aid: "+۲ سکه" };
// این‌ها در نوار «ادعای کارت» نمی‌آیند؛ اکشن‌های رایگان و کودتا جداگانه چیده می‌شوند
const EXCLUDED_FROM_CLAIM_STRIP = ["income", "foreign_aid", "coup", "coup1"];
const COUP_ACTION = "coup";            // اکشنی که به Room فرستاده می‌شود
const COUP_DATA_KEY = "coup1";         // کلید داده‌ی کارت کودتا در ACTION_CARD_DATA
const FORCED_COUP_COINS = 10;          // با این تعداد سکه یا بیشتر، فقط کودتا مجاز است
const GOLD_DARK = "#8a5a0b";
const GOLD_MAIN = "#f5c451";
const GOLD_LIGHT = "#fff1a8";

interface TurnActionPanelProps {
  coins: number;
  skins?: SkinSelection;
  onSelect: (action: string) => void;
}

// ───── کاشی اکشن‌های همراه با ادعای کارت ─────
function ClaimTile({ action, coins, skins, onSelect, tileIndex, reduce }: {
  action: string; coins: number; skins?: SkinSelection; onSelect: (action: string) => void; tileIndex: number; reduce: boolean;
}) {
  const { src } = useAssets();
  const data = ACTION_CARD_DATA[action];
  const role = ACTION_ROLE[action];
  const affordable = coins >= data.cost;
  const missingCoins = data.cost - coins;

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: reduce ? 0 : tileIndex * 0.06, duration: 0.3 }}
      whileTap={affordable ? { scale: 0.96 } : undefined}
      onClick={() => affordable && onSelect(action)}
      style={{ flex: "0 0 auto", scrollSnapAlign: "start" }}
    >
      <Box
        sx={{
          position: "relative", overflow: "hidden", borderRadius: 2,
          width: "clamp(104px, 31vw, 128px)", height: 108,
          cursor: affordable ? "pointer" : "default",
          border: "1px solid rgba(255,255,255,.18)",
          boxShadow: affordable ? "0 4px 12px rgba(0,0,0,.4)" : "none",
          filter: affordable ? "none" : "grayscale(.85) brightness(.7)",
        }}
      >
        <Box
          component="img"
          src={src(role ? cardImagePath(role, skins) : data.image)}
          alt={data.title}
          sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }}
        />
        {/* گرادیان پایین برای خوانایی متن */}
        <Box sx={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,.88) 0%, rgba(0,0,0,.45) 45%, rgba(0,0,0,0) 70%)" }} />
        {data.cost > 0 && (
          <Box sx={{ position: "absolute", top: 5, insetInlineStart: 5, px: 0.75, borderRadius: 10, fontSize: 10, fontWeight: 800, bgcolor: GOLD_MAIN, color: "#2a1c00", lineHeight: 1.7 }}>
            {data.cost} سکه
          </Box>
        )}
        <Box sx={{ position: "absolute", bottom: 0, insetInline: 0, p: 0.75, color: "#fff" }}>
          <Typography sx={{ fontSize: 11, fontWeight: 800, lineHeight: 1.2, textShadow: "0 1px 3px rgba(0,0,0,.9)" }}>
            {data.title}
          </Typography>
          <Typography sx={{ fontSize: 9, lineHeight: 1.25, mt: 0.2, opacity: 0.8, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
            {affordable ? data.description : `نیاز به ${missingCoins} سکه‌ی دیگر`}
          </Typography>
        </Box>
      </Box>
    </motion.div>
  );
}

// ───── دکمه‌ی اکشن‌های رایگان (درآمد و کمک خارجی) ─────
function FreeActionButton({ action, onSelect }: { action: string; onSelect: (action: string) => void }) {
  const { src } = useAssets();
  const data = ACTION_CARD_DATA[action];
  return (
    <motion.div whileTap={{ scale: 0.96 }} onClick={() => onSelect(action)} style={{ cursor: "pointer" }}>
      <Box
        sx={{
          height: 60, px: 0.75, display: "flex", alignItems: "center", gap: 0.75, borderRadius: 2,
          background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.16)",
          "&:hover": { background: "rgba(255,255,255,.14)" },
        }}
      >
        <Box component="img" src={src(data.image)} alt={data.title} sx={{ width: 30, height: 42, objectFit: "cover", borderRadius: 0.7, flexShrink: 0 }} />
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#fff", lineHeight: 1.2 }}>{data.title}</Typography>
          <Typography sx={{ fontSize: 10, fontWeight: 700, color: "#7ee08a", mt: 0.2 }}>{FREE_ACTION_GAIN[action]}</Typography>
        </Box>
      </Box>
    </motion.div>
  );
}

// ───── کودتای طلایی؛ compact کنار بقیه (۷ تا ۹ سکه) یا تمام‌عرض و اجباری (۱۰ سکه به بالا) ─────
function CoupButton({ forced, onSelect, reduce }: { forced: boolean; onSelect: (action: string) => void; reduce: boolean }) {
  const data = ACTION_CARD_DATA[COUP_DATA_KEY];
  return (
    <motion.div whileTap={{ scale: 0.96 }} onClick={() => onSelect(COUP_ACTION)} style={{ cursor: "pointer" }}>
      <Box
        sx={{
          position: "relative", overflow: "hidden", height: forced ? 68 : 60, borderRadius: 2,
          px: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 1,
          background: `linear-gradient(135deg, ${GOLD_LIGHT} 0%, ${GOLD_MAIN} 45%, ${GOLD_DARK} 100%)`,
          border: "1.5px solid #fff3c4",
          boxShadow: "0 0 14px rgba(245,196,81,.65), inset 0 1px 0 rgba(255,255,255,.6)",
          color: "#2a1c00",
        }}
      >
        {/* براق: نواری اریب که هر چند ثانیه یک‌بار می‌گذرد */}
        {!reduce && (
          <Box
            aria-hidden
            sx={{
              position: "absolute", top: 0, bottom: 0, width: "35%",
              background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.65), rgba(255,255,255,0))",
              animation: "coupShine 3.4s ease-in-out infinite",
              "@keyframes coupShine": {
                "0%": { transform: "translateX(-150%) skewX(-20deg)" },
                "60%, 100%": { transform: "translateX(400%) skewX(-20deg)" },
              },
            }}
          />
        )}
        <Typography sx={{ fontSize: forced ? 26 : 20, lineHeight: 1, position: "relative" }}>👑</Typography>
        <Box sx={{ position: "relative", textAlign: forced ? "start" : "center" }}>
          <Typography sx={{ fontSize: forced ? 15 : 12, fontWeight: 900, lineHeight: 1.2 }}>{data.title}</Typography>
          <Typography sx={{ fontSize: 10, fontWeight: 700, lineHeight: 1.3, opacity: 0.85 }}>
            {forced ? "با این سکه‌ها باید کودتا کنی" : `${data.cost} سکه`}
          </Typography>
        </Box>
      </Box>
    </motion.div>
  );
}

export default function TurnActionPanel({ coins, skins, onSelect }: TurnActionPanelProps) {
  const reduce = useReducedMotion() ?? false;
  const coupCost = ACTION_CARD_DATA[COUP_DATA_KEY].cost;
  const mustCoup = coins >= FORCED_COUP_COINS;
  const canCoup = coins >= coupCost;
  const claimActions = Object.keys(ACTION_CARD_DATA).filter((actionKey) => !EXCLUDED_FROM_CLAIM_STRIP.includes(actionKey));

  return (
    <Box sx={{ p: 1, borderRadius: 3, background: "rgba(0,0,0,.28)", border: "1px solid rgba(255,255,255,.1)" }}>
      {mustCoup ? (
        <CoupButton forced onSelect={onSelect} reduce={reduce} />
      ) : (
        <>
          {/* بخش ۱: اکشن‌هایی که ادعای کارت دارند */}
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", px: 0.25, mb: 0.5 }}>
            <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#fff" }}>با ادعای کارت</Typography>
            <Typography sx={{ fontSize: 9, color: "rgba(255,255,255,.55)" }}>ممکنه چالش بشه · بکش برای دیدن بقیه</Typography>
          </Box>
          <Box
            sx={{
              display: "flex", gap: 1, overflowX: "auto", pb: 0.75,
              scrollSnapType: "x mandatory", scrollbarWidth: "none", "&::-webkit-scrollbar": { display: "none" },
            }}
          >
            {claimActions.map((actionKey, tileIndex) => (
              <ClaimTile key={actionKey} action={actionKey} coins={coins} skins={skins} onSelect={onSelect} tileIndex={tileIndex} reduce={reduce} />
            ))}
          </Box>

          {/* بخش ۲: بدون کارت (+ کودتا کنارشان از ۷ سکه) */}
          <Typography sx={{ fontSize: 11, fontWeight: 800, color: "#fff", px: 0.25, mb: 0.5 }}>بدون کارت</Typography>
          <Box sx={{ display: "grid", gap: 1, gridTemplateColumns: canCoup ? "1fr 1fr 1.25fr" : "1fr 1fr" }}>
            {FREE_ACTIONS.map((actionKey) => (
              <FreeActionButton key={actionKey} action={actionKey} onSelect={onSelect} />
            ))}
            {canCoup && <CoupButton forced={false} onSelect={onSelect} reduce={reduce} />}
          </Box>
        </>
      )}
    </Box>
  );
}