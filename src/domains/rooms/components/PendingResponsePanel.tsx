import React from "react";
import { Box, Button, Paper, Stack, Typography } from "@mui/material";
import type { PublicGameState } from "hooks/useRoomSocket";
import AwaitingResponses from "./AwaitingResponses";
import { COMPACT_SCREEN_QUERY } from "../constants/roomLayoutConfig";

type PendingActionState = NonNullable<PublicGameState["pendingAction"]>;
type ResponseChoice = "allow" | "challenge";

interface PendingResponsePanelProps {
  kind: "response" | "block_response";   // پاسخ به اکشن | پاسخ به بلاک
  pending: PendingActionState;
  players: PublicGameState["players"];
  myUserId: string;
  actionLabels: Record<string, string>;
  roleLabels: Record<string, string>;
  fillSlot: boolean;                     // true: کل اسلات اکشن را پر می‌کند
  onRespond: (response: ResponseChoice) => void;
  onRespondToBlock: (response: ResponseChoice) => void;
  onOpenBlockDialog: () => void;
}

const BLOCKABLE_ACTIONS = ["foreign_aid", "assassinate", "steal"];

export default function PendingResponsePanel({
  kind, pending, players, myUserId, actionLabels, roleLabels, fillSlot, onRespond, onRespondToBlock, onOpenBlockDialog,
}: PendingResponsePanelProps) {
  const findPlayerName = (playerId?: string) => players.find((playerItem) => playerItem.id === playerId)?.name;

  let headline = "";
  let awaitingPlayers: any[] = [];
  let respondedIds: string[] = [];
  let canRespond = false;
  let actionButtons: React.ReactNode = null;

  const buttonSx = fillSlot
    ? { flex: 1, minHeight: 30, whiteSpace: "nowrap", px: 0.5, [COMPACT_SCREEN_QUERY]: { minHeight: 36 } }
    : undefined;
  const buttonSize = fillSlot ? "medium" : "small";

  if (kind === "response") {
    headline = `${findPlayerName(pending.actorId)} ادعای ${actionLabels[pending.action] || pending.action}${pending.targetId ? ` علیه ${findPlayerName(pending.targetId)}` : ""} کرد`;
    awaitingPlayers = pending.awaitingResponseFrom
      .map((awaitedId) => players.find((playerItem) => playerItem.id === awaitedId))
      .filter(Boolean);
    respondedIds = Object.keys(pending.responses);
    canRespond = pending.actorId !== myUserId && pending.awaitingResponseFrom.includes(myUserId) && !pending.responses[myUserId];
    const canBlock =
      BLOCKABLE_ACTIONS.includes(pending.action) &&
      (pending.action !== "assassinate" && pending.action !== "steal" || pending.targetId === myUserId);
    actionButtons = (
      <>
        <Button size={buttonSize} variant="contained" onClick={() => onRespond("allow")} sx={buttonSx}>قبول</Button>
        {pending.claimedRole && (
          <Button size={buttonSize} color="warning" variant="outlined" onClick={() => onRespond("challenge")} sx={buttonSx}>چالش (بلوفه!)</Button>
        )}
        {canBlock && (
          <Button size={buttonSize} color="error" variant="outlined" onClick={onOpenBlockDialog} sx={buttonSx}>بلاک می‌کنم</Button>
        )}
      </>
    );
  } else {
    // یکی block کرده، منتظر پاسخ بقیه به همون بلاک
    if (!pending.blockedBy) return null;
    const blocker = pending.blockedBy;
    headline = `${findPlayerName(blocker.playerId)} با ادعای ${roleLabels[blocker.claimedRole]} بلاک کرد`;
    awaitingPlayers = players.filter((playerItem) => playerItem.id !== blocker.playerId && playerItem.isAlive);
    respondedIds = Object.keys(pending.blockChallengeResponses || {});
    canRespond = blocker.playerId !== myUserId && !pending.blockChallengeResponses?.[myUserId];
    actionButtons = (
      <>
        <Button size={buttonSize} variant="contained" onClick={() => onRespondToBlock("allow")} sx={buttonSx}>قبول</Button>
        <Button size={buttonSize} color="warning" variant="outlined" onClick={() => onRespondToBlock("challenge")} sx={buttonSx}>چالش (بلوفه!)</Button>
      </>
    );
  }

  return (
    <Paper
      sx={[
        { p: 1.5, [COMPACT_SCREEN_QUERY]: { p: 1 } },
        fillSlot && { height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "center", overflow: "hidden" },
      ]}
    >
      <Typography
        variant={fillSlot ? "body1" : "body2"}
        gutterBottom={!fillSlot}
        sx={fillSlot ? { textAlign: "center", mb: 1 } : undefined}
      >
        {headline}
      </Typography>

      <Box sx={fillSlot ? { display: "flex", justifyContent: "center" } : undefined}>
        <AwaitingResponses players={awaitingPlayers as any} respondedIds={respondedIds} />
      </Box>

      {canRespond ? (
        <Stack direction="row" spacing={1} sx={{ mt: fillSlot ? 2 : 1.5 }}>{actionButtons}</Stack>
      ) : (
        // وقتی کاری با من نیست، اسلات خالی به نظر نرسد
        fillSlot && (
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, textAlign: "center" }}>
            در انتظار پاسخ بقیه…
          </Typography>
        )
      )}
    </Paper>
  );
}