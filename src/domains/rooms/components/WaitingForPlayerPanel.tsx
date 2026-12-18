import React from "react";
import { Alert, Avatar, Box, CircularProgress, Paper, Stack, Typography } from "@mui/material";
import { motion } from "motion/react";
import type { PublicGameState } from "hooks/useRoomSocket";
import { avatarGradient } from "shared/avatarGradient";
import { CONTAINER_UNITS_SUPPORT_QUERY } from "../constants/roomLayoutConfig";

const CARD_BACK = "/assets/images/cards/minimal/card-back.webp";
const RING = 170;
const RADIUS = 64;
const RING_CARD_WIDTH = 26;
const RING_CARD_HEIGHT = 36;
// حلقه نسبت به ضلع خودش (واحد cqmin) مقیاس می‌گیرد؛ نسبت‌ها از اندازه‌های اصلی بالا می‌آیند
const RADIUS_PERCENT = (RADIUS / RING) * 100;
const RING_CARD_WIDTH_PERCENT = (RING_CARD_WIDTH / RING) * 100;
const RING_CARD_HEIGHT_PERCENT = (RING_CARD_HEIGHT / RING) * 100;
// آواتار وسط حلقه‌ی کارت‌ها: با حلقه کوچک و بزرگ می‌شود ولی سقف دارد تا زیادی درشت نشود
const RING_AVATAR_FLUID_SIZE = "clamp(28px, 22cqmin, 40px)";
const RING_AVATAR_FALLBACK_SIZE = 36;
// وقتی کارتی دور آواتار نیست: آواتار و جعبه‌اش اندازه‌ی ثابت و ظریف دارند
const LONE_AVATAR_SIZE = 44;
const LONE_BOX_SIZE = 76;
// مرورگری که واحد container را نشناسد: حلقه‌ی کوچک با اندازه‌ی ثابت
const FALLBACK_RING_BOX_SIZE = 112;
const FALLBACK_RADIUS = 38;
const FALLBACK_CARD_SIZE = { width: 18, height: 26 };

interface Status { playerId: string; text: string; cardCount: number }

function resolveStatus(gameState: PublicGameState, myId: string): Status | null {
  // کارت سوخته/نمایش کارت دیالوگ خودشون رو دارن
  if (gameState.showcase || gameState.revealPending || gameState.phase === "game_over") return null;
  const findPlayer = (playerId: string) => gameState.players.find((playerItem) => playerItem.id === playerId);
  const playerName = (playerId: string) => findPlayer(playerId)?.name ?? "یک بازیکن";

  if (gameState.selectionPending && gameState.selectionPending.playerId !== myId) {
    const { playerId, mode, cardCount } = gameState.selectionPending;
    return {
      playerId,
      cardCount,
      text: mode === "exchange"
        ? `${playerName(playerId)} در حال انتخاب کارت (سفیر) است`
        : `${playerName(playerId)} در حال انتخاب کارتی برای تعویض است`,
    };
  }
  if (gameState.provePending && gameState.provePending.playerId !== myId) {
    const provingId = gameState.provePending.playerId;
    return { playerId: provingId, cardCount: findPlayer(provingId)?.roleCount ?? 0, text: `${playerName(provingId)} در حال انتخاب کارت برای اثبات ادعا است` };
  }
  if (gameState.phase === "awaiting_action") {
    const turnId = gameState.turnOrder[gameState.currentTurnIndex];
    if (turnId && turnId !== myId) {
      return { playerId: turnId, cardCount: 0, text: `نوبت ${playerName(turnId)} است؛ در حال انتخاب اکشن` };
    }
  }
  return null;
}

const backStyle = {
  backgroundColor: "#d9573f",
  backgroundImage: `url(${CARD_BACK}), radial-gradient(ellipse at center, #a8232b 0 28%, #d9573f 30% 100%)`,
  backgroundSize: "cover",
  borderRadius: "4px",
  border: "1px solid #f3e3c3",
  boxShadow: "0 2px 5px rgba(0,0,0,.5)",
};

// size: اندازه‌ی ثابت (px)؛ fluidSize: اندازه‌ی روان (مثلاً "clamp(28px, 22cqmin, 40px)") که فقط با پشتیبانی از واحد container اعمال می‌شود
function AvatarRing({ src, name, size, fluidSize, color }: { src?: string | null; name: string; size: number; fluidSize?: string; color?: string | null }) {
  return (
    <Box sx={{ p: "3px", borderRadius: "50%", background: color ?? "linear-gradient(135deg,#fff6b0,#e0a52f,#fff6b0)", display: "inline-flex" }}>
      <Avatar src={src || undefined} alt={name} imgProps={{ referrerPolicy: "no-referrer" }} sx={{
        width: size, height: size,
        ...(fluidSize && { [CONTAINER_UNITS_SUPPORT_QUERY]: { width: fluidSize, height: fluidSize } }),
        ...(!src && {
          background: avatarGradient(name), // اگر id ندارید، از name استفاده کنید: avatarGradient(name)
          color: "#fff",
          fontWeight: 700
        }),
      }}>
        {name?.[0]}
      </Avatar>
    </Box>
  );
}

interface Props { gameState: PublicGameState; myUserId: string; animated: boolean }

export default function WaitingForPlayerPanel({ gameState, myUserId, animated }: Props) {
  const me = gameState.players.find((playerItem) => playerItem.id === myUserId);
  const status = resolveStatus(gameState, myUserId);
  const spectating = !!me && !me.isAlive && gameState.phase !== "game_over";

  const target = status ? gameState.players.find((playerItem) => playerItem.id === status.playerId) : undefined;
  const text = status
    ? status.text + (target && !target.connected ? " (آفلاین است؛ اگه برنگرده از بازی حذف می‌شه)" : "")
    : "";

  if (!animated) {
    if (!status && !spectating) return null;
    return (
      <>
        {status && (
          <Alert severity="info" icon={<CircularProgress size={16} />} sx={{ mb: 2 }}>{text}</Alert>
        )}
        {spectating && <Alert severity="warning" sx={{ mb: 2 }}>شما حذف شدید؛ در حال تماشا هستید.</Alert>}
      </>
    );
  }

  // حالت انیمیشنی: کل اسلات اکشن را پر می‌کند (ارتفاعش از بیرون تعیین می‌شود)
  const cardCount = status?.cardCount ?? 0;

  // حلقه‌ی کارت‌ها: با ارتفاع اسلات بزرگ می‌شود (تا سقف RING). بدون کارت: جعبه‌ی کوچک ثابت
  const ringBoxSx = cardCount > 0
    ? ({
        position: "relative",
        flexShrink: 0,
        width: FALLBACK_RING_BOX_SIZE,
        height: FALLBACK_RING_BOX_SIZE,
        [CONTAINER_UNITS_SUPPORT_QUERY]: { width: "auto", height: "100%", maxHeight: RING, aspectRatio: "1 / 1", containerType: "size" },
      } as const)
    : ({
        position: "relative",
        flexShrink: 0,
        width: LONE_BOX_SIZE,
        height: LONE_BOX_SIZE,
      } as const);

  return (
    <Paper
      sx={{
        height: "100%", boxSizing: "border-box", p: 1.5, overflow: "hidden",
        display: "flex", alignItems: "center", justifyContent: "center", gap: 2,
      }}
    >
      {status && target ? (
        <>
          <Box sx={ringBoxSx}>
            {cardCount > 0 ? (
              <>
                <motion.div
                  style={{ position: "absolute", inset: 0 }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                >
                  {Array.from({ length: cardCount }).map((_, cardIndex) => {
                    const angleDegrees = (360 / cardCount) * cardIndex;
                    return (
                      <Box
                        key={cardIndex}
                        sx={{
                          position: "absolute", top: "50%", left: "50%",
                          width: FALLBACK_CARD_SIZE.width, height: FALLBACK_CARD_SIZE.height,
                          transform: `translate(-50%, -50%) rotate(${angleDegrees}deg) translateY(-${FALLBACK_RADIUS}px)`,
                          [CONTAINER_UNITS_SUPPORT_QUERY]: {
                            width: `${RING_CARD_WIDTH_PERCENT}cqmin`,
                            height: `${RING_CARD_HEIGHT_PERCENT}cqmin`,
                            transform: `translate(-50%, -50%) rotate(${angleDegrees}deg) translateY(-${RADIUS_PERCENT}cqmin)`,
                          },
                          ...backStyle,
                        }}
                      />
                    );
                  })}
                </motion.div>
                <Box sx={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}>
                  <AvatarRing src={target.photoUrl} name={target.name} size={RING_AVATAR_FALLBACK_SIZE} fluidSize={RING_AVATAR_FLUID_SIZE} color={target.color} />
                </Box>
              </>
            ) : (
              <Box sx={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}>
                <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 1.4, repeat: Infinity }}>
                  <AvatarRing src={target.photoUrl} name={target.name} size={LONE_AVATAR_SIZE} color={target.color} />
                </motion.div>
              </Box>
            )}
          </Box>
          <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2">{text}</Typography>
            {spectating && (
              <Typography variant="caption" color="text.secondary">شما حذف شدید؛ در حال تماشا هستید.</Typography>
            )}
          </Stack>
        </>
      ) : (
        // چیزی برای نمایش نیست (مثلاً دیالوگ‌ها کار را در دست دارند): اسلات خالی دیده نشود
        <Typography variant="body2" color="text.secondary" textAlign="center">
          {spectating ? "شما حذف شدید؛ در حال تماشا هستید." : "منتظر ادامه‌ی بازی…"}
        </Typography>
      )}
    </Paper>
  );
}