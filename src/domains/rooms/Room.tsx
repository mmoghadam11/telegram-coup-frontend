import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Box, Container, Typography, Chip, TextField, Button, Paper,
  Stack, List, ListItem, ListItemText, CircularProgress, Dialog,
  DialogTitle, DialogContent, DialogActions, MenuItem, Select,
  IconButton,
  ListItemButton,
  Grid,
  Menu,
} from "@mui/material";
import { useReducedMotion } from "motion/react";
import { useAuth } from "hooks/useAuth";
import { useRoomSocket } from "hooks/useRoomSocket";
import { BugReport, CheckCircle, MoreVert, RestartAlt, VolumeOff, VolumeUp } from "@mui/icons-material";
import ExchangeDialog from "./components/ExchangeDialog";
import ContessaDialog from "./components/ContessaDialog";
import DebugPanel from "./components/DebugPanel";
import GameOverDialog from "./components/GameOverDialog";
import RestartVoteDialog from "./components/RestartVoteDialog";
import BlockClaimDialog from "./components/proving/BlockClaimDialog";
import ProveCardDialog from "./components/proving/ProveCardDialog";
import ProveResultDialog from "./components/proving/ProveResultDialog";
import { useCardPreload } from "hooks/useCardPreload";
import ConfirmBox from "components/confirmBox/ConfirmBox";
import AnarchistDialog from "./components/AnarchistDialog";
import { useSnackbar } from "hooks/useSnackbar";
import ActionCarousel from "components/cards/ActionCarousel";
import { ACTION_CARD_DATA } from "shared/constants/actionCards";
import GameTable from "./components/gameTable/GameTable";
import ActionButton from "./components/ActionButton";
import MatchmakingLobbyView from "./components/MatchmakingLobbyView";
import HandResultOverlay from "./components/HandResultOverlay";
import { MAX_PLAYERS_PER_ROOM, MIN_PLAYERS_TO_START } from "./constants/matchmaking";
import AwaitingResponses from "./components/AwaitingResponses";
import CoupCardItem from "./components/CoupCardItem";
import EliminationAnnouncement from "./components/EliminationAnnouncement";
import RevealResultDialog from "./components/RevealResultDialog";
import GameOverPannel from "./components/GameOverPannel";
import ShowcaseDialog from "./components/ShowcaseDialog";
import ReplacementDialog from "./components/ReplacementDialog";
import SelfSwapPickDialog from "./components/SelfSwapPickDialog";
import { useTableMode } from "context/TableModeContext";
import TextPlayersList from "./components/textMode/TextPlayersList";
import TextActionButtons from "./components/textMode/TextActionButtons";
import WaitingForPlayerPanel from "./components/WaitingForPlayerPanel";
import WaitingRoomPanel from "./components/WaitingRoomPanel";
import { useAssets } from "context/AssetPreloadContext";
import { selectedImagePaths } from "shared/cardSkins";
import DuelDialog from "./components/DuelDialog";
import PhaseTimer from "./components/animation/PhaseTimer";
import CircleTimer from "./components/animation/CircleTimer";
import { useReactionPreferences } from "hooks/useReactionPreferences";
import ReactionLayer from "./components/reactions/ReactionLayer";
import ReactionBar from "./components/reactions/ReactionBar";
import HandIntroOverlay from "./components/HandIntroOverlay";
import YourTurnBanner from "./components/gameTable/turnBanner/YourTurnBanner";
import MyCardsFloatingPanel from "./components/cardPannel/MyCardsFloatingPanel";
import TurnActionPanel from "./components/TurnActionPanel";



const ROLE_LABELS_FA: Record<string, string> = {
  duke: "بزرگ‌زاده", captain: "فرمانده", ambassador: "سفیر",
  princess: "شاهدخت", assassin: "قاتل", contessa: "بازرس",
};

const ACTIONS_NEEDING_TARGET = ["coup", "assassinate", "steal", "contessa_other", "anarchist_attack"];

const ACTION_LABELS: Record<string, string> = {
  income: "درآمد", foreign_aid: "کمک خارجی", coup: "کودتا",
  tax: "مالیات (بزرگ‌زاده)", assassinate: "ترور (قاتل)", steal: "باجگیری (فرمانده)",
  exchange: "تعویض (سفیر)", contessa_self: "تعویض کارت خودم (بازرس)",
  contessa_other: "اجبار به تعویض (بازرس)",
  anarchist_attack: "حمله‌ی آنارشیست", // این خط اضافه شد
};

// فازهایی که «دست در جریان» نیست
const NON_HAND_PHASES = ["waiting_for_players", "game_over", "restart_vote", "room_closed"];
// عرض ظرف مربعی میز: کل عرض، ولی نه بیشتر از نصف ارتفاع صفحه تا اکشن‌ها زیرش جا شوند
const TABLE_BOX_WIDTH = "min(100%, 50dvh)";
// فضای رزرو برای دکمه‌های شناور پایین (کامنت و کارت‌ها)
const BOTTOM_STRIP_HEIGHT = 56;
// کارت‌های ابتدای دست: کل مدت نمایش، و لحظه‌ی صدای ظاهر شدن هر کارت (با CARD_DELAY_STEP_S در HandIntroOverlay هماهنگ)
const HAND_INTRO_DURATION_MS = 4600;
const HAND_INTRO_CARD_SOUND_DELAYS_MS = [200, 1100];

export default function Room() {
  const { playRevealSound, startAnarchistLoop, stopAnarchistLoop, playSound, muted, toggleMute } = useCardPreload();
  const Auth = useAuth();
  const reduceMotion = useReducedMotion() ?? false;
  const { isAnimated } = useTableMode();
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const lastLogLineRef = useRef<string | null>(null);
  const [showFullLog, setShowFullLog] = useState(false); // oldVersion: برای لاگ قدیمی
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  // const [restartDialogOpen, setRestartDialogOpen] = useState(false);
  // const [showGameOverDialog, setShowGameOverDialog] = useState(false);
  const [selfSwapPickerOpen, setSelfSwapPickerOpen] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [showTurnBanner, setShowTurnBanner] = useState(false);
  const [showHandIntro, setShowHandIntro] = useState(false);
  const {
    // proofEvent, clearProofEvent,
    // revealResultEvent, clearRevealResultEvent,
    connected, loaded, gameState, privateState, mmLeave, fold, setReady, reactions, sendReaction,
    sendProveCard, anarchistRespond, anarchistBlockRespond, anarchistPass, anarchistNeutralize,
    startGame, sendChat, sendAction, respond, blockAction, respondToBlock, revealCard, restartGame, leaveRoom, leaveTable, closeRoom, forceReset, sendContessaSelect, sendExchangeSelect, respondToRestartVote, sendDuelPick,
  } = useRoomSocket(roomId);
  const { preferences: reactionPreferences, updatePreferences: updateReactionPreferences } = useReactionPreferences();

  const { ensureAssets } = useAssets();
  const skinsKey = (gameState?.players ?? []).map((playerItem) => JSON.stringify(playerItem.skins ?? {})).join("|");
  useEffect(() => {
    gameState?.players.forEach((playerItem) => ensureAssets(selectedImagePaths(playerItem.skins), true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skinsKey]);
  // useEffect(() => {
  //   if (gameState?.phase !== "game_over") {
  //     setShowGameOverDialog(false);
  //     return;
  //   }

  //   // اگه همین الان یه revealResultEvent باز هست، صبر کن تا بسته بشه
  //   if (revealResultEvent || proofEvent) return;

  //   setShowGameOverDialog(true);
  // }, [gameState?.phase, revealResultEvent, proofEvent]);

  useEffect(() => {
    if (gameState?.phase === "anarchist_in_progress") {
      startAnarchistLoop();
    } else {
      stopAnarchistLoop();
    }
  }, [gameState?.phase]);

  // useEffect(() => {
  //   if (!proofEvent) return;

  //   playRevealSound();
  // }, [proofEvent, playRevealSound]);
  useEffect(() => {
    if (!gameState?.showcase || gameState.showcase.kind === "replacement") return;
    playRevealSound();
  }, [gameState?.showcase?.endsAt]);
  // وقتی روم بسته می‌شه، خودکار برگرد به لابی
  useEffect(() => {
    if (gameState?.phase === "room_closed") {
      if (Auth?.setUserInfo) Auth.setUserInfo({ ...Auth.userInfo, active_room_id: null });
      navigate("/lobby");
    }
  }, [gameState?.phase]);
  const [input, setInput] = useState(""); // oldVersion: برای چت قدیمی
  const [targetDialogAction, setTargetDialogAction] = useState<string | null>(null);
  const [selectedTarget, setSelectedTarget] = useState("");
  const [debugMode, setDebugMode] = useState(false);
  const [closeWaitingConfirmOpen, setCloseWaitingConfirmOpen] = useState(false);
  const [blockDialogOpen, setBlockDialogOpen] = useState(false);
  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);
  const BLOCKING_ROLES_FA: Record<string, string[]> = {
    foreign_aid: ["duke"],
    assassinate: ["princess"],
    steal: ["captain", "ambassador"],
  };

  const myUserId = String(Auth?.userInfo?.id);
  const amIn = !!gameState?.players.some((p) => p.id === myUserId);
  useEffect(() => {
    if (!loaded || !gameState || gameState.phase === "room_closed" || amIn) return;
    Auth?.setUserInfo({ ...Auth.userInfo, active_room_id: null });
    snackbar("از میز خارج شدید", "info");
    navigate("/");
  }, [amIn, loaded]); // eslint-disable-line react-hooks/exhaustive-deps

  // ───── مقادیر مشتق‌شده‌ای که hookهای زیر لازم دارند (قبل از return زودهنگام، چون hookها نباید شرطی باشند) ─────
  const handIsRunning =
    !!gameState &&
    !NON_HAND_PHASES.includes(gameState.phase) &&
    (gameState.origin !== "matchmaking" || gameState.roomPhase === "playing");
  const myTurnToAct =
    handIsRunning &&
    gameState!.phase === "awaiting_action" &&
    gameState!.turnOrder[gameState!.currentTurnIndex] === myUserId &&
    !gameState!.showcase && !gameState!.revealPending && !gameState!.selectionPending;
  const myPlayerForSounds = gameState?.players.find((playerItem) => playerItem.id === myUserId);
  const myCoinsForSounds = myPlayerForSounds?.coins;
  const myCardCountForSounds = myPlayerForSounds?.roleCount;

  // شروع دست: کارت‌های خودمان یکی‌یکی روی میز ظاهر می‌شوند. به‌جای «گذار حالت»، به این وابسته است که
  // دست در جریان باشد و کارت‌هایم رسیده باشند؛ یک‌بار برای هر دست. با خروج از دست دوباره آماده می‌شود
  const handIntroShownRef = useRef(false);
  const handIntroTimeoutIdsRef = useRef<number[]>([]);
  const myRoleCount = privateState?.yourRoles?.length ?? 0;
  useEffect(() => {
    if (!loaded) return;
    if (!handIsRunning) { handIntroShownRef.current = false; return; }
    if (handIntroShownRef.current || myRoleCount === 0) return;
    handIntroShownRef.current = true;
    setShowHandIntro(true);
    HAND_INTRO_CARD_SOUND_DELAYS_MS.forEach((soundDelayMs) =>
      handIntroTimeoutIdsRef.current.push(window.setTimeout(() => playSound("cardDeal"), soundDelayMs)));
    handIntroTimeoutIdsRef.current.push(window.setTimeout(() => setShowHandIntro(false), HAND_INTRO_DURATION_MS));
  }, [handIsRunning, myRoleCount, loaded]); // eslint-disable-line react-hooks/exhaustive-deps
  // timeoutها فقط موقع خروج از صفحه پاک می‌شوند؛ پاک‌کردنشان با تغییر dependencyها انیمیشن را نصفه قطع می‌کرد
  useEffect(() => () => handIntroTimeoutIdsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId)), []);

  // بنر «نوبت شماست»: با شروع نوبت اکشن من؛ اگر انیمیشن کارت‌های اول دست در حال پخش است، بعد از آن می‌آید
  useEffect(() => {
    if (myTurnToAct) setShowTurnBanner(true);
    else setShowTurnBanner(false);
  }, [myTurnToAct]);
  const turnBannerVisible = showTurnBanner && !showHandIntro;
  useEffect(() => {
    if (turnBannerVisible) playSound("yourTurn");
  }, [turnBannerVisible]); // eslint-disable-line react-hooks/exhaustive-deps

  // صدای سکه: فقط وقتی دست در جریان است. خارج از دست، مقدار قبلی ریست می‌شود تا
  // افزایش سکه‌ها در شروع دست (۰ به ۲) صدا ندهد
  const previousCoinsRef = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (!handIsRunning || showHandIntro) { previousCoinsRef.current = undefined; return; }
    const previousCoins = previousCoinsRef.current;
    previousCoinsRef.current = myCoinsForSounds;
    if (previousCoins !== undefined && myCoinsForSounds !== undefined && myCoinsForSounds > previousCoins) playSound("coin");
  }, [myCoinsForSounds, handIsRunning, showHandIntro]); // eslint-disable-line react-hooks/exhaustive-deps

  // صدای از دست دادن کارت: فقط وسط دست. با پایان بازی کارت‌های همه خالی می‌شود و نباید صدا بدهد.
  // (باخت آخرین کارت هم با همین پایان بازی همزمان است، پس برایش صدای lose می‌آید)
  const previousCardCountRef = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (!handIsRunning) { previousCardCountRef.current = undefined; return; }
    const previousCardCount = previousCardCountRef.current;
    previousCardCountRef.current = myCardCountForSounds;
    if (previousCardCount !== undefined && myCardCountForSounds !== undefined && myCardCountForSounds < previousCardCount) playSound("cardLost");
  }, [myCardCountForSounds, handIsRunning]); // eslint-disable-line react-hooks/exhaustive-deps

  // صدای پایان بازی
  useEffect(() => {
    if (gameState?.phase !== "game_over") return;
    playSound(gameState.winnerId === myUserId ? "win" : "lose");
  }, [gameState?.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!connected || !loaded || !gameState) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
        <CircularProgress />
      </Box>
    );
  }
  const showGameOverPanel = gameState.phase === "game_over";
  const showcasePlayerName = gameState.players.find((p) => p.id === gameState.showcase?.playerId)?.name ?? "";
  const isMyTurn = gameState.turnOrder[gameState.currentTurnIndex] === myUserId;
  const pending = gameState.pendingAction;
  const revealPending = gameState.revealPending;
  const skinsOf = (id?: string | null) => gameState.players.find((p) => p.id === id)?.skins;
  const mySkins = skinsOf(myUserId);

  const me = gameState.players.find((p) => p.id === myUserId);
  const myCoins = me?.coins ?? 0;
  const inHandNow = handIsRunning;
  const quietNow =
    gameState.phase === "awaiting_action" &&
    !gameState.showcase && !gameState.revealPending && !gameState.selectionPending &&
    !gameState.provePending && !gameState.pendingAction;
  // const creatorOfLobby = gameState.origin !== "matchmaking" && gameState.creatorId === myUserId;

  // oldVersion: ارسال چت قدیمی
  const handleSend = () => {
    if (!input.trim()) return;
    sendChat(input);
    setInput("");
  };

  const handleActionClick = (action: string) => {
    playSound("actionSelect");
    if (action === "contessa_self") {
      setSelfSwapPickerOpen(true);
      return;
    }
    if (ACTIONS_NEEDING_TARGET.includes(action)) {
      setTargetDialogAction(action);
      setSelectedTarget("");
    } else {
      sendAction(action);
    }
  };

  const confirmTargetAction = () => {
    if (targetDialogAction && selectedTarget) {
      sendAction(targetDialogAction, selectedTarget);
      setTargetDialogAction(null);
    }
  };

  // پاسخ به اکشن/بلاک دیگران؛ صدا فقط برای چالش
  const handleRespond = (response: "allow" | "challenge") => {
    if (response === "challenge") playSound("challenge");
    respond(response);
  };
  const handleRespondToBlock = (response: "allow" | "challenge") => {
    if (response === "challenge") playSound("challenge");
    respondToBlock(response);
  };

  const otherAlivePlayers = gameState.players.filter((p) => p.id !== myUserId && p.isAlive);
  // if (gameState.origin === "matchmaking" && gameState.roomPhase === "playing" && gameState.phase === "game_over" && gameState.handResultEndsAt) {
  //   return (
  //     <HandResultOverlay
  //       winnerName={gameState.players.find((p) => p.id === gameState.winnerId)?.name}
  //       handResultEndsAt={gameState.handResultEndsAt}
  //     />
  //   );
  // }
  // این بلوک جدید اضافه شد: برای روم‌های matchmaking، قبل از playing، صفحه‌ی لابی/شمارش معکوس رو نشون بده
  if (gameState.roomPhase === "waiting" || gameState.roomPhase === "starting") {
    return (
      <MatchmakingLobbyView
        roomPhase={gameState.roomPhase}
        players={gameState.players}
        myUserId={myUserId}
        countdownEndsAt={gameState.countdownEndsAt}
        minPlayers={MIN_PLAYERS_TO_START}
        maxPlayers={MAX_PLAYERS_PER_ROOM}
        roomName={gameState.origin === "matchmaking" ? null : gameState.roomName}
        readyMode={gameState.origin !== "matchmaking"}
        onToggleReady={setReady}
        onLeave={() => { mmLeave(); Auth?.setUserInfo({ ...Auth.userInfo, active_room_id: null }); navigate("/"); }}
      />
    );
  }
  const timerLabel =
    gameState.phase === "awaiting_action" ? "مهلت انتخاب اکشن" : "مهلت پاسخ";
  const showTimer = gameState.phase !== "duel_pick" && !!gameState.deadlineAt

  // میز فقط وقتی بازی شروع شده و تمام نشده نشان داده می‌شود
  const showTable = gameState.phase !== "waiting_for_players" && !showGameOverPanel;
  const showActionPicker = gameState.phase === "awaiting_action" && isMyTurn && !gameState.revealPending && !gameState.showcase;
  const showResponsePanel = gameState.phase === "awaiting_response" && !!pending;
  const showBlockResponsePanel = gameState.phase === "awaiting_block_response" && !!pending?.blockedBy;

  return (
    // صفحه یک ستون است: هدر / میز (ظرف مربعی با اندازه‌ی ثابت) / ناحیه‌ی اکشن (ارتفاع خودکار) / نوار دکمه‌های شناور
    <Container maxWidth="sm" sx={{ display: "flex", flexDirection: "column", pt: 1, px: 1.5 }}>
      <Menu anchorEl={menuAnchor} open={!!menuAnchor} onClose={() => setMenuAnchor(null)}>
        {inHandNow && me?.isAlive && (
          <MenuItem disabled={!quietNow} onClick={() => { setMenuAnchor(null); fold(); }}>
            کناره‌گیری از این دست
          </MenuItem>
        )}
        {inHandNow && me?.isAlive && (
          <MenuItem disabled={!quietNow} onClick={() => { setMenuAnchor(null); setLeaveConfirmOpen(true); }} sx={{ color: "error.main" }}>
            خروج کامل از میز
          </MenuItem>
        )}
        {gameState.creatorId === myUserId && gameState.phase !== "room_closed" && (
          <MenuItem onClick={() => { setMenuAnchor(null); setResetConfirmOpen(true); }} sx={{ color: "warning.main" }}>
            <RestartAlt fontSize="small" sx={{ mr: 1 }} /> ریست بازی
          </MenuItem>
        )}
        {Auth.userInfo?.role === "admin" && (
          <MenuItem onClick={() => { setMenuAnchor(null); setDebugMode((wasOn) => !wasOn); }}>
            <BugReport fontSize="small" sx={{ mr: 1 }} /> دیباگ
          </MenuItem>
        )}
      </Menu>
      <Dialog open={resetConfirmOpen} onClose={() => setResetConfirmOpen(false)}>
        <DialogTitle>ریست کردن بازی</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            این کار بازی فعلی رو کامل متوقف می‌کنه و از اول (با همین بازیکن‌ها) شروع می‌کنه.
            برای مواقعی که بازی گیر کرده یا نوبت کسی مشخص نیست استفاده کنید. مطمئنید؟
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResetConfirmOpen(false)}>انصراف</Button>
          <Button
            color="warning"
            variant="contained"
            onClick={() => {
              forceReset();
              setResetConfirmOpen(false);
            }}
          >
            بله، ریست کن
          </Button>
        </DialogActions>
      </Dialog>

      {/* {gameState.phase === "game_over" && gameState.creatorId === myUserId && (
        <Button variant="contained" onClick={() => setRestartDialogOpen(true)}>
          شروع مجدد
        </Button>
      )} */}

      {/* <Dialog open={restartDialogOpen} onClose={() => setRestartDialogOpen(false)}>
        <DialogTitle>شروع مجدد بازی</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            بازی جدید با همین بازیکن‌ها شروع می‌شه. روم برای بازیکن‌های جدید باز بمونه یا بسته؟
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRestartDialogOpen(false)}>انصراف</Button>
          <Button
            onClick={() => {
              restartGame(false);
              setRestartDialogOpen(false);
            }}
          >
            همین بازیکن‌ها (بسته)
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              restartGame(true);
              setRestartDialogOpen(false);
            }}
          >
            باز برای ورود
          </Button>
        </DialogActions>
      </Dialog> */}
      <DebugPanel
        debugMode={debugMode}
        data={{
          phase: gameState.phase,
          currentTurnIndex: gameState.currentTurnIndex,
          turnOrder: gameState.turnOrder,
          pendingAction: gameState.pendingAction,
          revealPending: gameState.revealPending,
          selectionPending: gameState.selectionPending,
          myUserId,
          privateState,
        }}
      />

      {/* ناحیه‌ی اصلی: میز در یک ظرف مربعی با اندازه‌ی ثابت (GameTable همه‌ی آن را پر می‌کند)؛
          در بقیه‌ی فازها (لابی، پایان بازی، حالت متنی) محتوا آزادانه جاری می‌شود */}
      <Box
        sx={
          showTable && isAnimated
            ? { width: TABLE_BOX_WIDTH, mx: "auto", flexShrink: 0 }
            : undefined
        }
      >
        {gameState.phase === "waiting_for_players" && gameState.creatorId === myUserId && (
          <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
            <Button disabled={gameState.players.length < 2} variant="contained" fullWidth onClick={startGame}>
              شروع بازی ({gameState.players.length} بازیکن)
            </Button>
            <Button variant="outlined" color="error" onClick={() => setCloseWaitingConfirmOpen(true)}>
              بستن روم
            </Button>
          </Stack>

        )}
        {gameState.phase === "waiting_for_players" &&
          <WaitingRoomPanel
            creatorId={gameState.creatorId}
            myUserId={myUserId}
            players={gameState.players}
          />}

        {/* oldVersion: بخش «کارت‌های شما» — جاش دکمه‌ی پشت کارت پایین صفحه (MyCardsFloatingPanel) */}
        {gameState.phase !== "waiting_for_players" && (
          <Paper sx={{ p: 2, mb: 2, justifyContent: "space-between", display: "flex" }}>
            <Box>
              <Typography variant="subtitle2" gutterBottom>کارت‌های شما</Typography>
              <Stack direction="row" spacing={1}>
                {privateState?.yourRoles.map((role, i) => (
                  <Chip
                    key={i}
                    label={ROLE_LABELS_FA[role] || role}
                    color={privateState.yourRevealed[i] ? "default" : "primary"}
                    variant={privateState.yourRevealed[i] ? "outlined" : "filled"}
                  />
                ))}
              </Stack>
            </Box>
            <Box>
              <Typography variant="subtitle1" noWrap sx={{ minWidth: 0 }}>میز: {gameState.roomName || roomId}</Typography>
              <Stack direction="row" alignItems="center" spacing={0.5} justifyContent={"flex-end"}>
                {showTimer && (
                  <CircleTimer deadlineAt={gameState.deadlineAt} totalMs={gameState.deadlineTotalMs} label={timerLabel} />
                )}
                <IconButton size="small" onClick={toggleMute} aria-label={muted ? "وصل کردن صدا" : "قطع صدا"}>
                  {muted ? <VolumeOff fontSize="small" /> : <VolumeUp fontSize="small" />}
                </IconButton>
                {/* کناره‌گیری، خروج، ریست و دیباگ داخل منو؛ فضای هدر آزاد می‌شود */}
                <IconButton size="small" onClick={(clickEvent) => setMenuAnchor(clickEvent.currentTarget)} aria-label="منو">
                  <MoreVert fontSize="small" />
                </IconButton>
              </Stack>
            </Box>

          </Paper>
        )}

        {/* <Paper variant="outlined" sx={{ mb: 2 }}>
          <List dense>
            {gameState.players.map((p) => (
              <ListItem key={p.id} sx={{ opacity: p.isAlive ? 1 : 0.5 }}>
                <ListItemText
                  primary={
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <span>{p.name} {p.id === myUserId ? "(شما)" : ""} {!p.isAlive ? "☠️" : ""}</span>
                      {p.connected && <CheckCircle sx={{ fontSize: 14, color: "success.main" }} />}
                    </Stack>
                  }
                  secondary={
                    <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 0.5 }}>
                      <span>سکه: {p.coins} · کارت باقی: {p.roleCount}</span>
                      {p.revealedRoles.map((role, i) => (
                        <Chip key={i} size="small" variant="outlined" label={ROLE_LABELS_FA[role]} sx={{ height: 18 }} />
                      ))}
                    </Stack>
                  }
                />
                {gameState.turnOrder[gameState.currentTurnIndex] === p.id && p.isAlive && (
                  <Chip size="small" color="secondary" label="نوبت" />
                )}
              </ListItem>
            ))}
          </List>
        </Paper> */}
        {showTable && (
          isAnimated ? (
            <GameTable
              players={gameState.players.map((playerItem) => ({ ...playerItem, photo_url: playerItem.photoUrl }))}
              myUserId={myUserId}
              currentTurnPlayerId={
                gameState.turnOrder[
                gameState.currentTurnIndex
                ]
              }
              overlay={
                <>
                  <HandIntroOverlay
                    visible={showHandIntro}
                    roles={privateState?.yourRoles}
                    roleLabels={ROLE_LABELS_FA}
                    skins={mySkins}
                    reduce={reduceMotion}
                  />
                  <YourTurnBanner visible={turnBannerVisible} reduce={reduceMotion} onHidden={() => setShowTurnBanner(false)} />
                </>
              }
            />
          ) : (
            <TextPlayersList
              players={gameState.players}
              myUserId={myUserId}
              currentTurnPlayerId={gameState.turnOrder[gameState.currentTurnIndex]}
            />
          )
        )}
        {/* {gameState.phase !== "duel_pick" && gameState.deadlineAt && (
          <PhaseTimer deadlineAt={gameState.deadlineAt} totalMs={gameState.deadlineTotalMs}
            label={gameState.phase === "awaiting_action" ? "مهلت انتخاب اکشن" : "مهلت پاسخ"} />
        )} */}
        {showGameOverPanel && (
          <GameOverPannel
            winnerName={gameState.players.find((p) => p.id === gameState.winnerId)?.name}
            winnerId={gameState.winnerId ?? ""}
            players={gameState.players.map((p) => ({ id: p.id, name: p.name, stats: p.stats }))}
            isCreator={gameState.creatorId === myUserId}
            // isMatchmaking={gameState.origin === "matchmaking"}
            isMatchmaking={true}
            countdownEndsAt={gameState.handResultEndsAt ?? null}
            onRestart={(reopenForJoining) => restartGame(reopenForJoining)}
            onCloseRoom={closeRoom}
            onLeaveRoom={() => {
              leaveRoom();
              Auth?.setUserInfo({ ...Auth.userInfo, active_room_id: null });
              navigate("/lobby");
            }}
          />
        )}
      </Box>

      {/* {gameState.origin === "matchmaking" && gameState.phase === "awaiting_action" && !gameState.showcase && (
        <Button size="small" color="warning" variant="outlined" onClick={fold} sx={{ mb: 1 }}>
          فولد (این دست رو بازی نکنم)
        </Button>
      )} */}
      {/* دکمه‌های «کناره‌گیری از این دست» و «خروج کامل از میز» رفتند توی منوی ⋮ هدر */}

      {/* دکمه‌های اکشن — فقط وقتی نوبت خودمه و منتظر اکشن جدید هستیم */}
      {/* {gameState.phase === "awaiting_action" && isMyTurn && (
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
          {Object.keys(ACTION_LABELS).map((action) => (
            <Button key={action} size="small" variant="outlined" onClick={() => handleActionClick(action)}>
              {ACTION_LABELS[action]}
            </Button>
          ))}
        </Stack>
      )} */}

      {/* ناحیه‌ی اکشن/پاسخ زیر میز؛ ارتفاعش به محتوا بستگی دارد (بدون اسکرول داخلی) */}
      {showTable && (
        <Box sx={{ flexShrink: 0, mt: 0.5 }}>
          {showActionPicker && (
            isAnimated ? (
              // <Grid container spacing={1}>
              //   {/* ActionCarousel */}
              //   {myCoins < 10 &&
              //     <Grid item xs={7}>
              //       <ActionCarousel
              //         actions={Object.keys(ACTION_CARD_DATA)
              //           .filter((action) => {
              //             if (["income", "foreign_aid", "coup", "coup1"].includes(action)) {
              //               return false;
              //             }
              //             return myCoins >= ACTION_CARD_DATA[action].cost;
              //           })
              //           .map((action) => ({
              //             action,
              //             ...ACTION_CARD_DATA[action],
              //           }))}
              //         onSelect={handleActionClick}
              //         skins={mySkins}
              //       />
              //     </Grid>}
              //   {myCoins < 10 &&
              //     <Grid item xs={5} display={"flex"}>
              //       {/* Income + Foreign Aid */}
              //       <Stack
              //         direction="column"
              //         spacing={1}
              //         sx={{ height: "100%" }}>
              //         <ActionButton
              //           action="income"
              //           onClick={handleActionClick}
              //         />

              //         <ActionButton
              //           action="foreign_aid"
              //           onClick={handleActionClick}
              //         />
              //       </Stack>
              //     </Grid>
              //   }
              //   {/* Coup */}
              //   {myCoins >= ACTION_CARD_DATA.coup1.cost && (
              //     <Grid item xs={12}>
              //       {/* <ActionButton
              //       action="coup1"
              //       onClick={handleActionClick}
              //       sx={{
              //         width: { xs: 70, sm: 85 },
              //       }}
              //     /> */}
              //       <CoupCardItem
              //         onClick={() => handleActionClick("coup")}
              //       />
              //     </Grid>
              //   )}
              // </Grid>
              <TurnActionPanel coins={myCoins} skins={mySkins} onSelect={handleActionClick} />
            ) : (
              <TextActionButtons
                coins={myCoins}
                labels={ACTION_LABELS}
                onSelect={handleActionClick}
              />
            )
          )}

          {/* اکشن یکی دیگه در انتظار پاسخ بقیه‌ست */}
          {showResponsePanel && pending && (
            <Paper sx={{ p: 1.5 }}>
              <Typography variant="body2" gutterBottom>
                {gameState.players.find((playerItem) => playerItem.id === pending.actorId)?.name} ادعای{" "}
                {ACTION_LABELS[pending.action] || pending.action}
                {pending.targetId && ` علیه ${gameState.players.find((playerItem) => playerItem.id === pending.targetId)?.name}`}
                کرد
              </Typography>

              <AwaitingResponses
                players={pending.awaitingResponseFrom
                  .map((awaitedId) => gameState.players.find((playerItem) => playerItem.id === awaitedId))
                  .filter(Boolean) as any}
                respondedIds={Object.keys(pending.responses)}
              />

              {pending.actorId !== myUserId && pending.awaitingResponseFrom.includes(myUserId) && !pending.responses[myUserId] && (
                <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
                  <Button size="small" variant="contained" onClick={() => handleRespond("allow")}>قبول</Button>
                  {pending.claimedRole && (
                    <Button size="small" color="warning" variant="outlined" onClick={() => handleRespond("challenge")}>چالش (بلوفه!)</Button>
                  )}
                  {["foreign_aid", "assassinate", "steal"].includes(pending.action) &&
                    (pending.action !== "assassinate" && pending.action !== "steal" || pending.targetId === myUserId) && (
                      <Button size="small" color="error" variant="outlined" onClick={() => setBlockDialogOpen(true)}>
                        بلاک می‌کنم
                      </Button>
                    )}
                </Stack>
              )}
            </Paper>
          )}

          {/* یکی block کرده، منتظر پاسخ بقیه به همون بلاک */}
          {showBlockResponsePanel && pending?.blockedBy && (
            <Paper sx={{ p: 1.5 }}>
              <Typography variant="body2" gutterBottom>
                {gameState.players.find((playerItem) => playerItem.id === pending.blockedBy!.playerId)?.name} با ادعای{" "}
                {ROLE_LABELS_FA[pending.blockedBy.claimedRole]} بلاک کرد
              </Typography>

              <AwaitingResponses
                players={gameState.players.filter((playerItem) => playerItem.id !== pending.blockedBy!.playerId && playerItem.isAlive)}
                respondedIds={Object.keys(pending.blockChallengeResponses || {})}
              />

              {pending.blockedBy.playerId !== myUserId && !pending.blockChallengeResponses?.[myUserId] && (
                <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
                  <Button size="small" variant="contained" onClick={() => handleRespondToBlock("allow")}>قبول</Button>
                  <Button size="small" color="warning" variant="outlined" onClick={() => handleRespondToBlock("challenge")}>چالش (بلوفه!)</Button>
                </Stack>
              )}
            </Paper>
          )}

          {/* وقتی اکشن یا پاسخی از من نمی‌خوان: وضعیت «منتظر فلانی» */}
          {!showActionPicker && !showResponsePanel && !showBlockResponsePanel && (
            <WaitingForPlayerPanel gameState={gameState} myUserId={myUserId} animated={isAnimated} />
          )}
        </Box>
      )}

      {/* دیالوگ انتخاب هدف برای اکشن‌هایی که نیاز به هدف دارن */}
      <Dialog open={!!targetDialogAction} onClose={() => setTargetDialogAction(null)}>
        <DialogTitle>انتخاب هدف</DialogTitle>
        <DialogContent>
          <Select fullWidth value={selectedTarget} onChange={(changeEvent) => setSelectedTarget(changeEvent.target.value)}>
            {otherAlivePlayers.map((playerItem) => (
              <MenuItem key={playerItem.id} value={playerItem.id}>{playerItem.name}</MenuItem>
            ))}
          </Select>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTargetDialogAction(null)}>انصراف</Button>
          <Button variant="contained" onClick={confirmTargetAction} disabled={!selectedTarget}>تایید</Button>
        </DialogActions>
      </Dialog>

      {/* دیالوگ کور کردن کارت — وقتی نوبت خود شخصه که یه کارت رو ببازه */}
      {/* <Dialog open={revealPending?.playerId === myUserId} disableEscapeKeyDown>
        <DialogTitle>باید یه کارت خود را فدا کنید</DialogTitle>
        <DialogContent>
          <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
            {privateState?.yourRoles.map((role, i) =>
              !privateState.yourRevealed[i] ? (
                <Button key={i} variant="outlined" onClick={() => revealCard(i)}>
                  {ROLE_LABELS_FA[role]}
                </Button>
              ) : null
            )}
          </Stack>
        </DialogContent>
      </Dialog> */}
      {revealPending && (
        <EliminationAnnouncement
          playerId={revealPending.playerId}
          reason={revealPending.reason}
          actorId={revealPending.actorId}
          myUserId={myUserId}
          playerName={gameState.players.find((p) => p.id === revealPending.playerId)?.name || ""}
          actorName={revealPending.actorId ? gameState.players.find((p) => p.id === revealPending.actorId)?.name : undefined}
          roles={privateState?.yourRoles}
          revealed={privateState?.yourRevealed}
          onSelect={(roleIndex) => revealCard(roleIndex)}
        />
      )}
      <ExchangeDialog
        open={gameState.selectionPending?.mode === "exchange" && gameState.selectionPending.playerId === myUserId}
        pool={privateState?.exchangePool}
        keepCount={privateState?.exchangeKeepCount}
        onConfirm={(keepIndexes) => sendExchangeSelect(keepIndexes)}
        animated={isAnimated}
        skins={mySkins}
      />

      <ContessaDialog
        open={gameState.selectionPending?.mode === "contessa" && gameState.selectionPending.playerId === myUserId}
        roles={privateState?.yourRoles}
        revealed={privateState?.yourRevealed}
        onSelect={(roleIndex) => sendContessaSelect("contessa_self_select", roleIndex)}
        animated={isAnimated}
        skins={mySkins}
      />

      {/* oldVersion: چت و لاگ قدیمی و ارسال پیام — جاش پنل کامنت‌ها (ReactionBar) */}
      {/* <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
        <TextField
          fullWidth size="small" value={input} onChange={(e) => setInput(e.target.value)}
          placeholder="یه پیام بنویس" onKeyDown={(e) => e.key === "Enter" && handleSend()}
        />
        <Button variant="contained" onClick={handleSend}>ارسال</Button>
      </Stack>

      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
        <Typography variant="caption" color="text.secondary">تاریخچه‌ی کامل</Typography>
        <Button size="small" onClick={() => setShowFullLog((s) => !s)}>
          {showFullLog ? "بستن" : "نمایش"}
        </Button>
      </Stack>
      {showFullLog && (
        <Paper variant="outlined" sx={{ p: 1, maxHeight: 200, overflowY: "auto" }}>
          {gameState.log.map((line, i) => (
            <Typography key={i} variant="body2" sx={{ p: 0.5 }}>{line}</Typography>
          ))}
        </Paper>
      )} */}
      <BlockClaimDialog
        open={blockDialogOpen}
        options={pending ? BLOCKING_ROLES_FA[pending.action] || [] : []}
        onClose={() => setBlockDialogOpen(false)}
        onSelect={(role) => {
          playSound("block");
          blockAction(role);
          setBlockDialogOpen(false);
        }}
      />

      <ProveCardDialog
        open={gameState.provePending?.playerId === myUserId}
        roles={privateState?.yourRoles}
        revealed={privateState?.yourRevealed}
        forcedIndex={privateState?.forcedProofIndex}
        onSelect={(roleIndex) => sendProveCard(roleIndex)}
        skins={mySkins}
      />

      {/* <ProveResultDialog open={!showGameOverDialog} event={proofEvent} onClose={clearProofEvent} />
      <RevealResultDialog event={revealResultEvent} onClose={clearRevealResultEvent} /> */}
      <ShowcaseDialog showcase={gameState.showcase} playerName={showcasePlayerName} skins={skinsOf(gameState.showcase?.playerId)} />
      <ReplacementDialog
        open={gameState.showcase?.kind === "replacement"}
        endsAt={gameState.showcase?.endsAt}
        playerName={showcasePlayerName}
        isMe={gameState.showcase?.playerId === myUserId}
        newRole={
          privateState?.replacedIndex !== undefined
            ? privateState.yourRoles[privateState.replacedIndex]
            : undefined
        }
        shuffle={gameState.showcase?.shuffle ?? false}
      // animated={isAnimated}
      />
      <DuelDialog
        open={gameState.phase === "duel_pick"}
        opponentName={gameState.players.find((p) => p.id !== myUserId)?.name ?? ""}
        deadlineAt={gameState.deadlineAt}
        totalMs={gameState.deadlineTotalMs}
        confirmedByMe={!!gameState.duel?.confirmed.includes(myUserId)}
        myPick={privateState?.duelPick}
        skins={mySkins}
        onConfirm={sendDuelPick}
      />
      {/* <GameOverDialog
        open={showGameOverDialog}
        winnerName={gameState.players.find((p) => p.id === gameState.winnerId)?.name}
        players={gameState.players.map((p) => ({ id: p.id, name: p.name, stats: p.stats }))}
        isCreator={gameState.creatorId === myUserId}
        isMatchmaking={gameState.origin === "matchmaking"}
        countdownEndsAt={gameState.handResultEndsAt ?? null}
        onRestart={(reopenForJoining) => restartGame(reopenForJoining)}
        onCloseRoom={closeRoom}
        onLeaveRoom={() => {
          leaveRoom();
          Auth?.setUserInfo({ ...Auth.userInfo, active_room_id: null });
          navigate("/lobby");
        }}
      /> */}
      <SelfSwapPickDialog
        open={selfSwapPickerOpen}
        roles={privateState?.yourRoles}
        revealed={privateState?.yourRevealed}
        onClose={() => setSelfSwapPickerOpen(false)}
        onSelect={(cardIndex) => {
          sendAction("contessa_self", undefined, cardIndex);
          setSelfSwapPickerOpen(false);
        }}
      />

      {/* <RestartVoteDialog
        open={gameState.phase === "restart_vote"}
        isCreator={gameState.creatorId === myUserId}
        alreadyResponded={!!gameState.restartVote?.responses[myUserId]}
        waitingForNames={
          gameState.restartVote?.waitingFor.map(
            (id) => gameState.players.find((p) => p.id === id)?.name || id
          ) || []
        }
        onStay={() => respondToRestartVote("stay")}
        onLeave={() => {
          respondToRestartVote("leave");
        }}
      /> */}
      <AnarchistDialog
        open={gameState.phase === "anarchist_in_progress"}
        anarchist={gameState.anarchistPending}
        players={gameState.players}
        myUserId={myUserId}
        onAllow={() => anarchistRespond("allow")}
        onBlock={() => anarchistRespond("block")}
        onBlockAllow={() => anarchistBlockRespond("allow")}
        onBlockChallenge={() => anarchistBlockRespond("challenge")}
        onPass={(targetId) => anarchistPass(targetId)}
        onNeutralize={() => anarchistNeutralize()}
      />
      <ConfirmBox
        open={closeWaitingConfirmOpen}
        handleClose={() => setCloseWaitingConfirmOpen(false)}
        title={"بستن روم"}
        message={"این روم بسته می‌شه و دیگه کسی نمی‌تونه واردش بشه. مطمئنید؟"}
        handleSubmit={() => {
          closeRoom();
          setCloseWaitingConfirmOpen(false);
        }} />
      <ConfirmBox
        open={leaveConfirmOpen}
        handleClose={() => setLeaveConfirmOpen(false)}
        title="خروج از میز"
        message="کارت‌هاتون باز می‌شه و از این میز خارج می‌شید. مطمئنید؟"
        handleSubmit={() => {
          mmLeave();
          Auth?.setUserInfo({ ...Auth.userInfo, active_room_id: null });
          setLeaveConfirmOpen(false);
          navigate("/");
        }}
      />

      {/* نوار پایین: جای دکمه‌های شناور (کامنت و کارت‌ها) را رزرو می‌کند تا روی اکشن‌ها نیفتند؛ وسطش تعداد کارت‌های دسته */}
      <Box sx={{ flexShrink: 0, height: BOTTOM_STRIP_HEIGHT, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {showTable && (
          <Typography variant="caption" color="text.secondary">
            {gameState.deckCount} کارت در دسته
          </Typography>
        )}
      </Box>

      {/* واکنش‌ها: fixed و بالاتر از دیالوگ‌ها، پس وسط همه‌ی مراحل کار می‌کنند */}
      <ReactionLayer reactions={reactions} myUserId={myUserId} preferences={reactionPreferences} />
      <ReactionBar onSend={sendReaction} preferences={reactionPreferences} onPreferencesChange={updateReactionPreferences} />
      {/* دکمه‌ی کارت‌های من (پشت کارت): کنار دکمه‌ی کامنت */}
      {inHandNow && (
        <MyCardsFloatingPanel
          roles={privateState?.yourRoles}
          revealed={privateState?.yourRevealed}
          skins={mySkins}
          roleLabels={ROLE_LABELS_FA}
        />
      )}
    </Container>
  );
}