import React, { useEffect, useState } from "react";
import { Box, Typography, useTheme } from "@mui/material";
import { AnimatePresence, motion } from "motion/react";
import PlayerSeat, { GameTablePlayer } from "./PlayerSeat";

interface GameTableProps {
  players: GameTablePlayer[];
  myUserId: string;
  currentTurnPlayerId: string;
  turnNonce?: number | string;
}

const PLAYER_ARC_DEGREES = 160;
const SEAT_OFFSET_FROM_TABLE = 14;

const TABLE_RADIUS_BY_PLAYER_COUNT: number[] = [
  68, // 0
  68, // 1
  70, // 2 نفر
  78, // 3 نفر
  80, // 4 نفر
  85, // 5 نفر
  90, // 6 نفر
  95, // 7 نفر
];

const TURN_BANNER_TEXT = "نوبت شماست!!!";
const TURN_BANNER_CHARS = Array.from(TURN_BANNER_TEXT);

function getTableRadiusPercent(playerCount: number): number {
  const clamped = Math.min(Math.max(playerCount, 0), TABLE_RADIUS_BY_PLAYER_COUNT.length - 1);
  return TABLE_RADIUS_BY_PLAYER_COUNT[clamped];
}

function YourTurnCloudBanner({ visible, triggerKey }: { visible: boolean; triggerKey: string }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={triggerKey}
          initial={{ opacity: 0, scale: 0.72, y: 8 }}
          animate={{
            opacity: 1,
            scale: [1, 1.03, 1],
            y: 0,
          }}
          exit={{ opacity: 0, scale: 0.88, y: -6 }}
          transition={{
            opacity: { duration: 0.22 },
            y: { duration: 0.28, ease: "easeOut" },
            scale: { duration: 1.6, repeat: Infinity, ease: "easeInOut" },
          }}
          style={{
            position: "absolute",
            top: "50%",
            right: "50%",
            transform: "translate(50%, -50%)",
            zIndex: 45,
            pointerEvents: "none",
            whiteSpace: "nowrap",
          }}
        >
          <Box
            sx={{
              position: "relative",
              px: { xs: 2.2, sm: 3 },
              py: { xs: 0.9, sm: 1.15 },
              borderRadius: "999px",
              background:
                "linear-gradient(135deg, rgba(42, 24, 6, 0.94) 0%, rgba(22, 12, 3, 0.96) 100%)",
              border: "1.5px solid rgba(255, 224, 130, 0.88)",
              boxShadow:
                "0 0 22px rgba(255, 193, 7, 0.72), 0 0 46px rgba(255, 160, 0, 0.36), inset 0 0 14px rgba(255, 236, 179, 0.25)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              direction: "rtl",
            }}
          >
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: 0.055,
                    delayChildren: 0.08,
                  },
                },
              }}
              style={{ display: "flex", alignItems: "center", gap: "1px" }}
            >
              {TURN_BANNER_CHARS.map((char, idx) => (
                <motion.span
                  key={`${idx}-${char}`}
                  variants={{
                    hidden: { opacity: 0, y: 10, scale: 0.5, filter: "blur(4px)" },
                    visible: {
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      filter: "blur(0px)",
                      transition: { type: "spring", stiffness: 460, damping: 22 },
                    },
                  }}
                  style={{
                    display: "inline-block",
                    minWidth: char === " " ? "0.35em" : undefined,
                  }}
                >
                  <Typography
                    component="span"
                    sx={{
                      fontSize: { xs: "1.1rem", sm: "1.45rem" },
                      fontWeight: 900,
                      letterSpacing: "0.02em",
                      lineHeight: 1.15,
                      background: "linear-gradient(180deg, #fffbe6 0%, #ffd54f 55%, #ffb300 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      filter: "drop-shadow(0 2px 6px rgba(255, 183, 0, 0.65))",
                    }}
                  >
                    {char === " " ? "\u00A0" : char}
                  </Typography>
                </motion.span>
              ))}
            </motion.div>
          </Box>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function GameTable({
  players,
  myUserId,
  currentTurnPlayerId,
  turnNonce,
}: GameTableProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const CARD_DECK_IMAGE = "/assets/images/cards/minimal/card-deck.webp";

  const isMyTurn = Boolean(currentTurnPlayerId && currentTurnPlayerId === myUserId);
  const bannerTriggerKey = `${currentTurnPlayerId}-${turnNonce ?? ""}`;
  const [showTurnBanner, setShowTurnBanner] = useState(false);

  useEffect(() => {
    if (!isMyTurn) {
      setShowTurnBanner(false);
      return;
    }
    setShowTurnBanner(true);
    const hideTimer = window.setTimeout(() => {
      setShowTurnBanner(false);
    }, 3200);
    return () => window.clearTimeout(hideTimer);
  }, [isMyTurn, bannerTriggerKey]);

  const myIndex = players.findIndex((p) => p.id === myUserId);
  const orderedPlayers =
    myIndex === -1
      ? players
      : [...players.slice(myIndex), ...players.slice(0, myIndex)];

  const playerCount = orderedPlayers.length;
  const otherPlayers = Math.max(orderedPlayers.length - 1, 0);

  const tableRadiusPercent = getTableRadiusPercent(playerCount);
  const seatRadiusPercent = tableRadiusPercent / 2 - SEAT_OFFSET_FROM_TABLE;

  const getSeatPosition = (index: number) => {
    if (index === 0) {
      return {
        top: tableRadiusPercent / 2 + 50 - (playerCount === 2 ? 0 : 10),
        right: 50,
      };
    }

    if (otherPlayers <= 1) {
      return {
        top: 20,
        right: 50,
      };
    }

    if (otherPlayers <= 3) {
      const startAngle = 90;
      const angleStep = 360 / (otherPlayers + 1);
      const angle = startAngle + index * angleStep;
      const radians = (angle * Math.PI) / 180;

      return {
        top: 50 + seatRadiusPercent * Math.sin(radians),
        right: 50 - seatRadiusPercent * Math.cos(radians),
      };
    }

    const startAngle = 180;
    const denominator = Math.max(otherPlayers - 1, 1);
    const angleStep = PLAYER_ARC_DEGREES / denominator;
    const angle = startAngle + (index - 1) * angleStep;
    const radians = (angle * Math.PI) / 180;

    return {
      top: 50 + seatRadiusPercent * Math.sin(radians),
      right: 50 - seatRadiusPercent * Math.cos(radians),
    };
  };

  return (
    <Box
      sx={{
        position: "relative",
        width: "100%",
        mx: "auto",
        py: 2,
        mb: 2,
        boxSizing: "border-box",
        aspectRatio: { xs: playerCount === 2 ? "6 / 4" : "1/1", sm: "4 / 4.4", md: "1 / 1" },
        overflow: "visible",
        borderRadius: 4,
        background: isDark
          ? `radial-gradient(circle at center, #17100b 0%, #0b0704 65%, #050302 100%)`
          : `radial-gradient(circle at center, #ead5b6 0%, #c7a47a 65%, #9e7950 100%)`,
        transition: "background .35s ease",
      }}
    >
      {/* میز چوبی */}
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          right: "50%",
          transform: "translate(50%, -50%)",
          width: `${tableRadiusPercent}%`,
          aspectRatio: "1 / 1",
          borderRadius: "50%",
          background: isDark
            ? `radial-gradient(circle, #7a3f1d 0%, #552813 40%, #35170c 70%, #1b0b05 100%)`
            : `radial-gradient(circle, #c98a4c 0%, #ad6935 40%, #86451f 70%, #5d2e16 100%)`,
          border: isDark ? "12px solid #241108" : "12px solid #6f391c",
          boxShadow: isDark
            ? `inset 0 0 0 3px rgba(255,200,120,.12), inset 0 0 55px rgba(0,0,0,.75), 0 25px 55px rgba(0,0,0,.75)`
            : `inset 0 0 0 3px rgba(255,220,170,.28), inset 0 0 55px rgba(80,30,0,.25), 0 25px 55px rgba(60,30,0,.35)`,
          transition: "width .35s ease, background .35s ease, border .35s ease, box-shadow .35s ease",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            width: "42%",
            aspectRatio: "1 / 1",
            right: "29%",
            top: "29%",
            borderRadius: "50%",
            border: "2px solid rgba(255,210,140,.18)",
            boxShadow: `inset 0 0 30px rgba(0,0,0,.35), 0 0 0 10px rgba(255,210,140,.035)`,
          }}
        />
        <Box
          sx={{
            position: "absolute",
            width: "30%",
            aspectRatio: "1 / 1",
            right: "35%",
            top: "35%",
            borderRadius: "50%",
            border: "1px solid rgba(255,210,140,.12)",
          }}
        />
        <Box
          component="img"
          src={CARD_DECK_IMAGE}
          alt="دسته کارت ها"
          sx={{
            position: "absolute",
            right: "50%",
            top: "50%",
            transform: "translate(50%, -50%)",
            height: { xs: 44, sm: 56 },
            objectFit: "cover",
            flexShrink: 0,
            opacity: showTurnBanner ? 0.25 : 1,
            transition: "opacity .25s ease",
          }}
        />
      </Box>

      {/* ابر نورانی «نوبت شماست!!!» با حروف دونه به دونه */}
      <YourTurnCloudBanner visible={showTurnBanner} triggerKey={bannerTriggerKey} />

      {/* بازیکن‌ها */}
      {orderedPlayers.map((player, index) => {
        const position = getSeatPosition(index);
        const isCurrentTurn = player.id === currentTurnPlayerId;
        const isMe = player.id === myUserId;

        return (
          <Box
            key={player.id}
            sx={{
              position: "absolute",
              top: `${position.top}%`,
              right: `${position.right}%`,
              transform: "translate(50%, -50%)",
              zIndex: isCurrentTurn ? 30 : 10,
              transition: "top .35s ease, right .35s ease",
            }}
          >
            <PlayerSeat player={player} isMe={isMe} isCurrentTurn={isCurrentTurn} />
          </Box>
        );
      })}
    </Box>
  );
}