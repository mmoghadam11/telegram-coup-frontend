import React from "react";
import { Avatar, Box, Stack, Typography } from "@mui/material";
import { motion } from "motion/react";
import CoinStack from "./CoinStack";
import { useAssets } from "context/AssetPreloadContext";
import { CARD_BACK_PATH, cardImagePath, SkinSelection } from "shared/cardSkins";
import { avatarGradient } from "shared/avatarGradient";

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
  const showTurnSpinner = isCurrentTurn && player.isAlive;
  const accentColor = player.color || "#ffd54f";

  return (
    <Box sx={{ position: "relative", lineHeight: 0, flexShrink: 0, zIndex: 2 }}>
      <Box
        sx={{
          position: "relative",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          p: "3px",
          borderRadius: "50%",
        }}
      >
        {/* حلقه چرخان رنگی مخصوص نوبت بازیکن */}
        {showTurnSpinner && (
          <motion.div
            aria-hidden
            animate={{ rotate: 360 }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
            style={{
              position: "absolute",
              inset: -2,
              borderRadius: "50%",
              background: `conic-gradient(from 0deg, transparent 0deg, ${accentColor} 95deg, #fff8d6 150deg, transparent 225deg, ${accentColor} 310deg, transparent 360deg)`,
              boxShadow: `0 0 12px ${accentColor}88`,
              pointerEvents: "none",
            }}
          />
        )}

        <Box
          sx={{
            position: "relative",
            zIndex: 1,
            borderRadius: "50%",
            p: "2px",
            background: showTurnSpinner
              ? "rgba(15, 10, 5, 0.85)"
              : isMe
                ? "linear-gradient(135deg, #ffe9a3, #b98524)"
                : "rgba(255,255,255,.22)",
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
              ...(!player.photo_url && {
                background: avatarGradient(player.id),
              }),
            }}
          >
            {avatarLetter}
          </Avatar>
        </Box>
      </Box>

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
            filter: "drop-shadow(0 1px 2px rgba(0,0,0,.8))",
            zIndex: 4,
          }}
        >
          ☠️
        </Box>
      )}
    </Box>
  );
}

function CoinsAndCards({ player }: { player: GameTablePlayer }) {
  const { src } = useAssets();
  return (
    <Stack direction="row" alignItems="center" spacing={0.5}>
      {player.coins > 0 && <CoinStack count={player.coins} />}
      <Stack direction="row">
        {player.revealedRoles.map((role, index) => (
          <Box
            key={`${player.id}-${role}-${index}`}
            component="img"
            src={src(cardImagePath(role, player.skins))}
            alt={role}
            sx={{
              width: { xs: 24, sm: 30 },
              objectFit: "cover",
              borderRadius: "4px",
              border: "1px solid rgba(255,255,255,.5)",
              boxShadow: "0 2px 5px rgba(0,0,0,.5)",
              ml: index === 0 ? 0 : -0.8,
              zIndex: index,
            }}
          />
        ))}
        {Array.from({ length: player.roleCount }).map((_, index) => {
          const overallIndex = player.revealedRoles.length + index;
          return (
            <Box
              key={`${player.id}-hidden-${index}`}
              component="img"
              src={src(CARD_BACK_PATH)}
              alt="card-back"
              sx={{
                width: { xs: 24, sm: 30 },
                objectFit: "cover",
                borderRadius: "4px",
                border: "1px solid rgba(255,255,255,.5)",
                boxShadow: "0 2px 5px rgba(0,0,0,.5)",
                ml: overallIndex === 0 ? 0 : -0.8,
                zIndex: overallIndex,
              }}
            />
          );
        })}
      </Stack>
    </Stack>
  );
}

function NameBadge({
  player,
  isMe,
  isCurrentTurn,
}: {
  player: GameTablePlayer;
  isMe: boolean;
  isCurrentTurn: boolean;
}) {
  const borderAccent = isCurrentTurn && player.color ? player.color : "rgba(255,193,7,.8)";
  return (
    <Box
      sx={{
        px: 1,
        py: 0.25,
        borderRadius: 10,
        backgroundColor: "rgba(0,0,0,.72)",
        border: "1px solid",
        borderColor: isCurrentTurn
          ? borderAccent
          : isMe
            ? "rgba(255,193,7,.55)"
            : "rgba(255,255,255,.12)",
        boxShadow: isCurrentTurn ? `0 0 10px ${borderAccent}44` : "none",
        maxWidth: "100%",
      }}
    >
      <Typography
        noWrap
        sx={{
          fontSize: { xs: 9, sm: 11 },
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
    return (
      <Stack alignItems="center" sx={{ width: { xs: 100, sm: 118 }, userSelect: "none", opacity }}>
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

  const borderAccent = isCurrentTurn && player.color ? player.color : "rgba(255,193,7,.8)";

  return (
    <Stack alignItems="center" spacing={0.4} sx={{ width: { xs: 100, sm: 118 }, userSelect: "none", opacity }}>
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
          borderColor: isCurrentTurn ? borderAccent : "rgba(255,255,255,.12)",
          boxShadow: isCurrentTurn ? `0 0 10px ${borderAccent}44` : "none",
          maxWidth: "100%",
        }}
      >
        <AvatarBubble player={player} isMe={isMe} isCurrentTurn={isCurrentTurn} />
        <Typography
          noWrap
          sx={{
            fontSize: { xs: 9, sm: 11 },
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