import React from "react";
import { Avatar, Box, ButtonBase, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { CheckRounded } from "@mui/icons-material";
import { avatarGradient } from "shared/avatarGradient";
import { CARD_BACK_PATH, COIN_PATH } from "shared/cardSkins";
import { useAssets } from "context/AssetPreloadContext";

// فقط فیلدهایی که کارت لازم دارد؛ بازیکن‌های gameState را می‌شود مستقیم داد
export interface TargetPickerPlayer {
    id: string;
    name: string;
    photoUrl?: string | null;
    color?: string | null;     // رنگ بازیکن (همان که دور آواتار روی میز است)
    coins?: number;
    roleCount?: number;
}

interface TargetPlayerPickerProps {
    players: TargetPickerPlayer[];
    selectedId: string;                 // "" یعنی هنوز کسی انتخاب نشده
    onSelect: (playerId: string) => void;
}

const AVATAR_SIZE = 52;
const DEFAULT_RING_GRADIENT = "linear-gradient(135deg, #fff6b0, #e0a52f, #fff6b0)";

// انتخاب هدف به‌جای Select: کارت آواتارِ بازیکن‌ها با حلقه‌ی رنگ خودشان و اسم زیرشان
export default function TargetPlayerPicker({ players, selectedId, onSelect }: TargetPlayerPickerProps) {
    const { src } = useAssets();
    return (
        <Box
            role="radiogroup"
            sx={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(96px, 1fr))",
                gap: 1.25,
                // جا برای بزرگ شدن کارت انتخاب‌شده؛ وگرنه لبه‌اش توسط DialogContent بریده می‌شود
                p: 0.75,
            }}
        >
            {players.map((playerItem) => {
                const isSelected = playerItem.id === selectedId;
                return (
                    <ButtonBase
                        key={playerItem.id}
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => onSelect(playerItem.id)}
                        sx={(theme) => ({
                            position: "relative",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: 0.75,
                            px: 1,
                            py: 1.25,
                            minWidth: 0,
                            borderRadius: 3,
                            border: "1.5px solid",
                            borderColor: isSelected ? theme.palette.primary.main : theme.palette.divider,
                            backgroundColor: isSelected ? alpha(theme.palette.primary.main, 0.12) : "transparent",
                            boxShadow: isSelected ? `0 0 14px ${alpha(theme.palette.primary.main, 0.35)}` : "none",
                            transform: isSelected ? "scale(1.04)" : "scale(1)",
                            transition: "transform .15s ease, border-color .15s ease, background-color .15s ease, box-shadow .15s ease",
                            "&:active": { transform: "scale(0.97)" },
                        })}
                    >
                        {/* حلقه‌ی رنگ بازیکن دور آواتار (مثل میز بازی) */}
                        <Box
                            sx={{
                                p: "3px",
                                borderRadius: "50%",
                                display: "inline-flex",
                                background: playerItem.color ?? DEFAULT_RING_GRADIENT,
                            }}
                        >
                            <Avatar
                                src={playerItem.photoUrl || undefined}
                                alt={playerItem.name}
                                imgProps={{ referrerPolicy: "no-referrer" }}
                                sx={{
                                    width: AVATAR_SIZE,
                                    height: AVATAR_SIZE,
                                    border: "2px solid",
                                    borderColor: "background.paper",
                                    color: "#fff",
                                    fontWeight: 700,
                                    ...(!playerItem.photoUrl && { background: avatarGradient(playerItem.id) }),
                                }}
                            >
                                {playerItem.name?.charAt(0) || "?"}
                            </Avatar>
                        </Box>

                        <Typography noWrap sx={{ maxWidth: "100%", fontSize: 13, fontWeight: isSelected ? 800 : 600 }}>
                            {playerItem.name}
                        </Typography>

                        {/* موقع انتخاب هدف کودتا/ترور دانستن سکه و کارت حریف مهم است */}
                        {(playerItem.coins !== undefined || playerItem.roleCount !== undefined) && (
                            <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1 }}>
                                {playerItem.coins !== undefined && (
                                    <>
                                        <Box
                                            component="img"
                                            src={src(COIN_PATH)}
                                            alt=""
                                            sx={{ height: 24, borderRadius: '3px', boxShadow: '0 1px 4px rgba(0,0,0,.6)' }}
                                        />
                                        {playerItem.coins}
                                    </>
                                )}
                                {playerItem.coins !== undefined && playerItem.roleCount !== undefined && "  ·  "}
                                {playerItem.roleCount !== undefined && (<>
                                    <Box
                                        component="img"
                                        src={src(CARD_BACK_PATH)}
                                        alt=""
                                        sx={{ height: 24, borderRadius: '3px', boxShadow: '0 1px 4px rgba(0,0,0,.6)' }}
                                    />
                                    {playerItem.roleCount}</>)}
                            </Typography>
                        )}

                        {/* تیک گوشه‌ی کارت انتخاب‌شده */}
                        {isSelected && (
                            <Box
                                sx={{
                                    position: "absolute",
                                    top: 6,
                                    insetInlineEnd: 6,
                                    width: 20,
                                    height: 20,
                                    borderRadius: "50%",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    bgcolor: "primary.main",
                                    color: "primary.contrastText",
                                }}
                            >
                                <CheckRounded sx={{ fontSize: 15 }} />
                            </Box>
                        )}
                    </ButtonBase>
                );
            })}
        </Box>
    );
}