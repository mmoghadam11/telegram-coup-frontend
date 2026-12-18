import React, { ReactNode } from "react";
import { Box, Typography, useMediaQuery, useTheme } from "@mui/material";
import PlayerSeat, { GameTablePlayer } from "./PlayerSeat";
import { CONTAINER_UNITS_SUPPORT_QUERY, TABLE_FALLBACK_VIEWPORT_PERCENT } from "domains/rooms/constants/roomLayoutConfig";


interface GameTableProps {
  players: GameTablePlayer[];
  myUserId: string;
  currentTurnPlayerId: string;
  overlay?: ReactNode; // بنر نوبت، انیمیشن کارت‌های اول دست و ...؛ وسط میز و بالای صندلی‌ها
}

const BOTTOM_GAP_DEGREES = 70;
const SEAT_RADIUS_PERCENT = 20;
const MY_SEAT_TOP_PERCENT = 85;
const PLAYER_ARC_DEGREES = 160;

const TABLE_RADIUS_BY_PLAYER_COUNT: number[] = [
  68, // 0 — بلااستفاده
  68, // 1 — بلااستفاده
  70, // 2 نفر — میز جمع‌وجورتر
  78, // 3 نفر
  80, // 4 نفر
  85, // 5 نفر
  90, // 6 نفر
  95, // 7 نفر
  // 74, // 8 نفر — میز بازتر برای جا دادن صندلی‌های بیشتر
];
const SEAT_OFFSET_FROM_TABLE = 14;

function getTableRadiusPercent(playerCount: number): number {
  const clamped = Math.min(playerCount, TABLE_RADIUS_BY_PLAYER_COUNT.length - 1);
  return TABLE_RADIUS_BY_PLAYER_COUNT[clamped];
}

export default function GameTable({ players, myUserId, currentTurnPlayerId, overlay }: GameTableProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const isSmallUp = useMediaQuery(theme.breakpoints.up("sm"));
  const isMediumUp = useMediaQuery(theme.breakpoints.up("md"));
  // const CARD_DECK_IMAGE = "/assets/images/cards/minimal/card-deck.svg";
  const CARD_DECK_IMAGE = "/assets/images/cards/minimal/card-deck.webp";

  const myIndex = players.findIndex((p) => p.id === myUserId);

  const orderedPlayers =
    myIndex === -1
      ? players
      : [
        ...players.slice(myIndex),
        ...players.slice(0, myIndex),
      ];
  const playerCount = orderedPlayers.length;
  const otherPlayers = orderedPlayers.length - 1;

  const tableRadiusPercent = getTableRadiusPercent(playerCount);
  const seatRadiusPercent = tableRadiusPercent / 2 - SEAT_OFFSET_FROM_TABLE;

  // نسبت عرض به ارتفاع میز (همان قانون قبلی): موبایل ۲ نفره پهن‌تر، تبلت کمی بلندتر، دسکتاپ مربع
  const tableAspectRatioValue = isMediumUp ? 1 : isSmallUp ? 4 / 4.4 : playerCount === 2 ? 6 / 5 : 1;
  const tableAspectRatioText = isMediumUp ? "1 / 1" : isSmallUp ? "4 / 4.4" : playerCount === 2 ? "6 / 5" : "1 / 1";

  const getSeatPosition = (index: number) => {
    // خودمان همیشه پایین میز
    if (index === 0) {
      return {
        // top:(playerCount===2 ?0:-4)+tableRadiusPercent + SEAT_OFFSET_FROM_TABLE ,
        // top:`calc(${(tableRadiusPercent/2) + 50}% -10px)` ,
        top: (tableRadiusPercent / 2) + 50 - (playerCount === 2 ? 0 : 10),
        right: 50,
      };
    }

    if (otherPlayers === 1) {
      return {
        top: 20,
        right: 50,
      };
    }

    if (otherPlayers <= 3) {
      const startAngle = 90;
      const angleStep =
        360 / (otherPlayers + 1);

      const angle =
        startAngle + (index) * angleStep;

      const radians = (angle * Math.PI) / 180;

      return {
        top:
          50 +
          seatRadiusPercent * Math.sin(radians),

        right:
          50 -
          seatRadiusPercent * Math.cos(radians),
      };
    }

    /*
     * بازیکنان دیگر روی نیم‌دایره‌ی بالای میز قرار می‌گیرند.
     *
     * 180°  = چپ
     * 270°  = بالا
     * 360°  = راست
     */
    const startAngle = 180;
    const angleStep =
      PLAYER_ARC_DEGREES / (otherPlayers - 1);

    const angle =
      startAngle + (index - 1) * angleStep;

    const radians = (angle * Math.PI) / 180;

    return {
      top:
        50 +
        seatRadiusPercent * Math.sin(radians),

      right:
        50 -
        seatRadiusPercent * Math.cos(radians),
    };
  };

  return (
    <Box
      sx={{
        position: "relative",
        // عرض: بزرگ‌ترین اندازه‌ای که در ظرف میز (Room) جا می‌شود (هم از نظر عرض، هم ارتفاع).
        // مرورگری که واحد container را نشناسد، همان قانون قبلی (نسبت به ارتفاع صفحه) را دارد
        width: `min(100%, ${TABLE_FALLBACK_VIEWPORT_PERCENT}dvh)`,
        [CONTAINER_UNITS_SUPPORT_QUERY]: { width: `min(100cqw, calc(100cqh * ${tableAspectRatioValue}))` },
        // خود میز هم «ظرف» است: صندلی‌ها و کارت‌ها با عرض آن بزرگ و کوچک می‌شوند (واحد cqw)
        containerType: "inline-size",
        // maxWidth: 760,
        mx: "auto",
        // فاصله‌ی بالا و پایین (py و mb قبلی) را حالا چیدمان صفحه تعیین می‌کند
        boxSizing: "border-box",
        // موبایل: باکس بلندتر از عریض (فضای عمودی بیشتر برای بازیکن بالا/پایین)
        // دسکتاپ: نزدیک مربع، چون عرض کافیه
        aspectRatio: tableAspectRatioText,
        overflow: "visible",
        borderRadius: 4,
        background: isDark
          ? `radial-gradient(circle at center, #17100b 0%, #0b0704 65%, #050302 100%)`
          : `radial-gradient(circle at center, #ead5b6 0%, #c7a47a 65%, #9e7950 100%)`,
        transition: "background .35s ease",
      }}
    >
      {/* میز چوبی — همیشه دقیق وسط، مستقل از نسبت باکس بیرونی */}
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
          // ضخامت لبه‌ی میز هم با اندازه‌ی میز کوچک می‌شود
          [CONTAINER_UNITS_SUPPORT_QUERY]: { borderWidth: "clamp(6px, 3.4cqw, 12px)" },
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
        {/* <Box
          sx={{
            position: "absolute",
            right: "50%",
            top: "50%",
            transform: "translate(50%, -50%)",
            width: { xs: 44, sm: 56 },
            // height: { xs: 60, sm: 76 },
            height: { xs: 44, sm: 56 },
            borderRadius: 1.5,
            // background: isDark ? "#151a2d" : "#29374e",
            // border: "2px solid #c99a4a",
            // boxShadow: "0 6px 15px rgba(0,0,0,.55)",
            // display: "flex",
            // alignItems: "center",
            // justifyContent: "center",

            // border: "3px solid #f3e3c3",
            // backgroundColor: "#d9573f",
            // اگه عکس نبود، طرح CSS جایگزین می‌شه
            backgroundImage: `url(${CARD_DECK_IMAGE}), radial-gradient(ellipse at center, #a8232b 0 28%, #d9573f 30% 100%)`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            // boxShadow: "0 1px 0 #8a4a2a, 0 2px 0 #6b3a1f",
          }}
        /> */}
        <Box
          component="img"
          src={CARD_DECK_IMAGE}
          alt={"دسته کارت ها"}
          sx={{
            position: "absolute",
            right: "50%",
            top: "50%",
            transform: "translate(50%, -50%)",
            //   width: 34,
            height: { xs: 44, sm: 56 },
            // دسته‌ی کارت هم با اندازه‌ی میز کوچک می‌شود
            [CONTAINER_UNITS_SUPPORT_QUERY]: { height: "clamp(30px, 12.5cqw, 56px)" },
            //   aspectRatio:"3/4",
            objectFit: "cover",
            // borderRadius: 0.7,
            flexShrink: 0,
          }}
        />
        {/* <Typography sx={{ fontSize: { xs: 20, sm: 28 }, color: "#d5a94c", textShadow: "0 2px 4px rgba(0,0,0,.5)" }}>
            👑
          </Typography>
        </Box> */}
      </Box>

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

      {/* لایه‌ی روی میز: بالاتر از صندلی‌ها، کلیک را رد می‌کند */}
      {overlay && (
        <Box sx={{ position: "absolute", inset: 0, zIndex: 40, pointerEvents: "none" }}>
          {overlay}
        </Box>
      )}
    </Box>
  );
}