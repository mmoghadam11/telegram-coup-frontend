import React from "react";
import { Box, Chip, IconButton, Paper, Stack, Typography, useMediaQuery } from "@mui/material";
import { MoreVert, VolumeOff, VolumeUp } from "@mui/icons-material";
import CircleTimer from "./animation/CircleTimer";
import {
  COMPACT_SCREEN_MEDIA, COMPACT_SCREEN_QUERY, HEADER_TIMER_SIZE, TINY_SCREEN_MEDIA, TINY_SCREEN_QUERY,
} from "../constants/roomLayoutConfig";

interface RoomHeaderBarProps {
  roles?: string[];
  revealed?: boolean[];
  roleLabels: Record<string, string>;
  roomTitle: string;
  showTimer: boolean;
  deadlineAt?: number | null;
  deadlineTotalMs?: number | null;
  timerLabel: string;
  muted: boolean;
  onToggleMute: () => void;
  onOpenMenu: (anchorElement: HTMLElement) => void;
}

// هدر بالای میز؛ در گوشی‌های کوتاه (آستانه‌ها در roomLayoutConfig) فشرده‌تر می‌شود
export default function RoomHeaderBar({
  roles, revealed, roleLabels, roomTitle, showTimer, deadlineAt, deadlineTotalMs, timerLabel, muted, onToggleMute, onOpenMenu,
}: RoomHeaderBarProps) {
  const isCompactScreen = useMediaQuery(COMPACT_SCREEN_MEDIA);
  const isTinyScreen = useMediaQuery(TINY_SCREEN_MEDIA);
  const timerSize = isTinyScreen ? HEADER_TIMER_SIZE.tiny : isCompactScreen ? HEADER_TIMER_SIZE.compact : HEADER_TIMER_SIZE.normal;

  return (
    <Paper
      sx={{
        p: 2, mb: 2, justifyContent: "space-between", display: "flex", flexShrink: 0,
        [COMPACT_SCREEN_QUERY]: { p: 1, mb: 1 },
        [TINY_SCREEN_QUERY]: { p: 0.75, mb: 0.5 },
      }}
    >
      <Box>
        <Typography variant="subtitle2" gutterBottom sx={{ [TINY_SCREEN_QUERY]: { display: "none" } }}>کارت‌های شما</Typography>
        <Stack direction="row" spacing={1}>
          {roles?.map((role, roleIndex) => (
            <Chip
              key={roleIndex}
              label={roleLabels[role] || role}
              color={revealed?.[roleIndex] ? "default" : "primary"}
              variant={revealed?.[roleIndex] ? "outlined" : "filled"}
              sx={{
                [COMPACT_SCREEN_QUERY]: { height: 24, fontSize: 12 },
                [TINY_SCREEN_QUERY]: { height: 22, fontSize: 11 },
              }}
            />
          ))}
        </Stack>
      </Box>
      <Box>
        <Typography
          variant="subtitle1"
          noWrap
          sx={{ minWidth: 0, [COMPACT_SCREEN_QUERY]: { fontSize: 14 }, [TINY_SCREEN_QUERY]: { fontSize: 13 } }}
        >
          میز: {roomTitle}
        </Typography>
        <Stack direction="row" alignItems="center" spacing={0.5} justifyContent={"flex-end"}>
          {showTimer && (
            <CircleTimer deadlineAt={deadlineAt} totalMs={deadlineTotalMs} label={timerLabel} size={timerSize} />
          )}
          <IconButton size="small" onClick={onToggleMute} aria-label={muted ? "وصل کردن صدا" : "قطع صدا"}>
            {muted ? <VolumeOff fontSize="small" /> : <VolumeUp fontSize="small" />}
          </IconButton>
          {/* کناره‌گیری، خروج، ریست و دیباگ داخل منو؛ فضای هدر آزاد می‌شود */}
          <IconButton size="small" onClick={(clickEvent) => onOpenMenu(clickEvent.currentTarget)} aria-label="منو">
            <MoreVert fontSize="small" />
          </IconButton>
        </Stack>
      </Box>
    </Paper>
  );
}