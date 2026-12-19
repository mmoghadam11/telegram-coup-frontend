import React from "react";
import { Avatar, Box, Stack, SxProps, Theme, Typography } from "@mui/material";
import CoinStack from "./CoinStack";
import { useAssets } from "context/AssetPreloadContext";
import { CARD_BACK_PATH, cardImagePath, SkinSelection } from "shared/cardSkins";
import { avatarGradient } from "shared/avatarGradient";
import TurnAvatarRing from "./turnBanner/TurnAvatarRing";
import { CONTAINER_UNITS_SUPPORT_QUERY } from "../../constants/roomLayoutConfig";
 // مسیر را با ساختار پروژه‌ات هماهنگ کن

// const ROLE_IMAGES: Record<string, string> = {
//   duke: "/assets/images/cards/minimal/duke.webp",
//   captain: "/assets/images/cards/minimal/captain.webp",
//   ambassador: "/assets/images/cards/minimal/ambassador.webp",
//   princess: "/assets/images/cards/minimal/princess.webp",
//   assassin: "/assets/images/cards/minimal/assassin.webp",
//   contessa: "/assets/images/cards/minimal/contessa.webp",
// };

export interface GameTablePlayer {
  id: string;
  name: string;
  connected: boolean;
  coins: number;
  roleCount: number;
  revealedRoles: string[];
  isAlive: boolean;
  photo_url?: string | null;
  skins?: SkinSelection;
  color?: string | null;
}

interface PlayerSeatProps {
  player: GameTablePlayer;
  isMe: boolean;
  isCurrentTurn: boolean;
}

const AVATAR_SIZE = { xs: 28, sm: 34 };

// اندازه‌های روان: صندلی با عرض میز کوچک و بزرگ می‌شود (cqw = یک‌صدم عرض GameTable).
// حد پایین و بالا جلوی خیلی کوچک یا خیلی بزرگ شدن را می‌گیرد؛ مرورگر بی‌پشتیبانی همان px قدیمی را نگه می‌دارد
const FLUID_SEAT_WIDTH = "clamp(72px, 28.5cqw, 118px)";
const FLUID_AVATAR_SIZE = "clamp(22px, 8cqw, 34px)";
const FLUID_AVATAR_FONT = "clamp(11px, 4cqw, 17px)";
const FLUID_SKULL_FONT = "clamp(10px, 3.7cqw, 16px)";
const FLUID_CARD_WIDTH = "clamp(17px, 6.9cqw, 30px)";
const FLUID_NAME_FONT = "clamp(8px, 2.6cqw, 11px)";

// ظاهر کارت کوچک کنار هر بازیکن (کارت رو‌شده یا پشت کارت)؛ overlapIndex: ترتیب کارت در ردیف، برای هم‌پوشانی
export const cardThumbSx = (overlapIndex: number, fixedWidth?: number): SxProps<Theme> => ({
  width: fixedWidth ?? { xs: 24, sm: 30 },
  objectFit: "cover",
  borderRadius: "4px",
  border: "1px solid rgba(255,255,255,.5)",
  boxShadow: "0 2px 5px rgba(0,0,0,.5)",
  ml: overlapIndex === 0 ? 0 : -0.8,
  zIndex: overlapIndex,
  ...(fixedWidth === undefined && { [CONTAINER_UNITS_SUPPORT_QUERY]: { width: FLUID_CARD_WIDTH } }),
});

function AvatarBubble({
  player,
  isMe,
  isCurrentTurn,
}: {
  player: GameTablePlayer;
  isMe: boolean;
  isCurrentTurn: boolean;
}) {
  const avatarLetter = player.name?.charAt(0) || "?";
  return (
    <Box sx={{ position: "relative", lineHeight: 0, flexShrink: 0, zIndex: 2 }}>
      {/* نوبت این بازیکن: حلقه‌ای با رنگ خودش دور آواتار می‌چرخد */}
      <TurnAvatarRing active={isCurrentTurn} color={player.color}>
        <Box
          sx={{
            borderRadius: "50%",
            p: "3px",
            background: player.color
              ? player.color
              : isCurrentTurn
                ? "linear-gradient(135deg, #fff6b0, #e0a52f, #fff6b0)"
                : isMe
                  ? "linear-gradient(135deg, #ffe9a3, #b98524)"
                  : "rgba(255,255,255,.22)",
            boxShadow: isCurrentTurn && player.color ? `0 0 10px 1px ${player.color}` : "none",
            display: "inline-flex",
          }}
        >
          <Avatar
            src={player.photo_url || undefined}
            alt={player.name}
            imgProps={{ referrerPolicy: "no-referrer" }}
            sx={{
              width: AVATAR_SIZE,
              height: AVATAR_SIZE,
              bgcolor: "background.paper",
              color: "text.primary",
              border: "2px solid",
              borderColor: "background.paper",
              fontSize: { xs: 14, sm: 17 },
              fontWeight: 500,
              [CONTAINER_UNITS_SUPPORT_QUERY]: { width: FLUID_AVATAR_SIZE, height: FLUID_AVATAR_SIZE, fontSize: FLUID_AVATAR_FONT },
              ...(!player.photo_url && {
                background: avatarGradient(player.id), // یا player.id بسته به ساختار پروژه
              }),
            }}
          >
            {avatarLetter}
          </Avatar>
        </Box>
      </TurnAvatarRing>

      <Box
        sx={{
          position: "absolute",
          bottom: 0,
          right: 0,
          width: 8,
          height: 8,
          borderRadius: "50%",
          backgroundColor: player.connected ? "#31d158" : "#777",
          border: "2px solid",
          borderColor: "background.paper",
          zIndex: 3,
        }}
      />

      {!player.isAlive && (
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: { xs: 13, sm: 16 },
            [CONTAINER_UNITS_SUPPORT_QUERY]: { fontSize: FLUID_SKULL_FONT },
            filter: "drop-shadow(0 1px 2px rgba(0,0,0,.8))",
          }}
        >
          ☠️
        </Box>
      )}
    </Box>
  );
}

export function CoinsAndCards({
  player,
  cardWidth,
}: {
  player: Pick<GameTablePlayer, "id" | "coins" | "roleCount" | "revealedRoles" | "skins">;
  cardWidth?: number;   // عرض ثابت کارت‌ها (px)؛ ندهی، روان با میز است
}) {
  const { src } = useAssets();
  // if (player.coins <= 0 && player.revealedRoles.length === 0 && player.roleCount === 0) return null;
  return (
    <Stack direction="row" alignItems="center" spacing={0.5}>
      {player.coins > 0 && <CoinStack count={player.coins} />}
      {
        <Stack direction="row">
          {player.revealedRoles.map((role, index) => {
            // const image = ROLE_IMAGES[role];
            // if (!image) return null;
            return (
              <Box
                key={`${player.id}-${role}-${index}`}
                component="img"
                // src={src(image)}
                src={src(cardImagePath(role, player.skins))}
                alt={role}
                sx={cardThumbSx(index, cardWidth)}
              />
            );
          })}
          {/* ۲. رندر کارت‌های باقی‌مانده (پشت کارت) */}
          {Array.from({ length: player.roleCount }).map((_, index) => {
            // برای اینکه z-index و حاشیه ادامه‌ی کارت‌های قبلی باشه
            const overallIndex = player.revealedRoles.length + index;
            return (
              <Box
                key={`${player.id}-hidden-${index}`}
                component="img"
                src={src(CARD_BACK_PATH)} // استفاده از src برای پری‌لود
                alt="card-back"
                sx={cardThumbSx(overallIndex, cardWidth)}
              />
            );
          })}
        </Stack>
      }
    </Stack>
  );
}

function NameBadge({ player, isMe, isCurrentTurn }: { player: GameTablePlayer; isMe: boolean; isCurrentTurn: boolean }) {
  return (
    <Box
      sx={{
        px: 1,
        py: 0.25,
        borderRadius: 10,
        backgroundColor: "rgba(0,0,0,.72)",
        border: "1px solid",
        borderColor: isCurrentTurn
          ? "rgba(255,193,7,.8)"
          : isMe
            ? "rgba(255,193,7,.55)"
            : "rgba(255,255,255,.12)",
        boxShadow: isCurrentTurn ? "0 0 10px rgba(255,193,7,.25)" : "none",
        maxWidth: "100%",
      }}
    >
      <Typography
        noWrap
        sx={{
          fontSize: { xs: 9, sm: 11 },
          [CONTAINER_UNITS_SUPPORT_QUERY]: { fontSize: FLUID_NAME_FONT },
          fontWeight: isMe || isCurrentTurn ? 800 : 500,
          color: isMe ? "warning.light" : "#fff",
        }}
      >
        {player.name}
        {isMe ? " (شما)" : ""}
      </Typography>
    </Box>
  );
}

export default function PlayerSeat({ player, isMe, isCurrentTurn }: PlayerSeatProps) {
  const opacity = player.isAlive ? 1 : 0.45;

  if (isMe) {
    // چیدمان مخصوص خودمون: سکه/کارت بالا، بعد آواتار که از بالا روی اسم می‌افته
    return (
      <Stack
        alignItems="center"
        sx={{ width: { xs: 100, sm: 118 }, [CONTAINER_UNITS_SUPPORT_QUERY]: { width: FLUID_SEAT_WIDTH }, userSelect: "none", opacity }}
      >
        <Box sx={{ mb: 0.5 }}>
          <CoinsAndCards player={player} />
        </Box>
        <AvatarBubble player={player} isMe={isMe} isCurrentTurn={isCurrentTurn} />
        <Box sx={{ mt: -0.4 }}>
          <NameBadge player={player} isMe={isMe} isCurrentTurn={isCurrentTurn} />
        </Box>
      </Stack>
    );
  }

  // چیدمان بقیه: آواتار+اسم کنار هم در یک ردیف، سکه/کارت زیرش
  return (
    <Stack
      alignItems="center"
      spacing={0.4}
      sx={{ width: { xs: 100, sm: 118 }, [CONTAINER_UNITS_SUPPORT_QUERY]: { width: FLUID_SEAT_WIDTH }, userSelect: "none", opacity }}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={0.6}
        sx={{
          px: 0.7,
          py: 0.25,
          borderRadius: 10,
          backgroundColor: "rgba(0,0,0,.72)",
          border: "1px solid",
          borderColor: isCurrentTurn
            ? "rgba(255,193,7,.8)"
            : "rgba(255,255,255,.12)",
          boxShadow: isCurrentTurn ? "0 0 10px rgba(255,193,7,.25)" : "none",
          maxWidth: "100%",
        }}
      >
        <AvatarBubble player={player} isMe={isMe} isCurrentTurn={isCurrentTurn} />
        <Typography
          noWrap
          sx={{
            fontSize: { xs: 9, sm: 11 },
            [CONTAINER_UNITS_SUPPORT_QUERY]: { fontSize: FLUID_NAME_FONT },
            fontWeight: isCurrentTurn ? 800 : 500,
            color: "#fff",
            minWidth: 0,
            flex: 1,
          }}
        >
          {player.name}
        </Typography>
      </Stack>
      <CoinsAndCards player={player} />
    </Stack>
  );
}