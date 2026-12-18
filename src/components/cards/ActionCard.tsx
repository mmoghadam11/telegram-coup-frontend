import React from "react";
import { Box, Card, CardMedia, Typography } from "@mui/material";
import { cardImagePath, SkinSelection } from "shared/cardSkins";
import { useAssets } from "context/AssetPreloadContext";
import { ACTION_ROLE } from "shared/constants/actionCards";

export interface ActionCardData {
  action: string;
  image: string;
  title: string;
  description: string;
  disabled?: boolean;
}

interface Props extends ActionCardData {
  onClick: (action: string) => void;
  skins?: SkinSelection;
  /** true: ارتفاع کارت از والد می‌آید و عرض از نسبت کارت (برای اسلات اکشن بازی) */
  fillHeight?: boolean;
}
// ابعاد تصاویر کارت‌ها: ۸۳۲×۱۲۴۸ (نسبت ۲ به ۳)
export const ACTION_CARD_ASPECT_RATIO = "832 / 1248";

export default function ActionCard({ action, image, title, description, disabled, onClick , skins, fillHeight }: Props) {
   const { src } = useAssets();
  const role = ACTION_ROLE[action];
  // اگر اکشن نقش دارد، تصویر از اسکین کاربر؛ وگرنه همان تصویر ثابت
  const finalImage = src(role ? cardImagePath(role, skins) : image);
  return (
    <Card
      sx={{
        flex: fillHeight ? "0 0 auto" : "0 0 50%",
        borderRadius: "10px",
        position: "relative",
        aspectRatio: ACTION_CARD_ASPECT_RATIO,
        width: fillHeight ? "auto" : "100%",
        height: fillHeight ? "100%" : undefined,
        cursor: disabled ? "default" : "pointer",
        // opacity: disabled ? 0.45 : 1,
        // transition: "transform 0.15s",
        // "&:hover": disabled ? {} : { transform: "scale(1.02)" },
      }}
      onClick={() => !disabled && onClick(action)}
    >
      <CardMedia
        component="img"
        height="100%"
        width="100%"
        image={finalImage}
        alt={title}
        sx={{ objectFit: "cover", width: "100%", height: "100%" }}
      />
      <Box
        sx={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          // کارت‌های کوچک: نوار متن بیشتر از ۴۶٪ کارت را نمی‌پوشاند
          height: fillHeight ? "auto" : 64,
          maxHeight: fillHeight ? "46%" : undefined,
          overflow: fillHeight ? "hidden" : undefined,
          p: fillHeight ? 0.5 : 1,
          backgroundColor: "rgba(0, 0, 0, 0.6)",
          color: "white",
          zIndex: 3,
        }}
      >
        <Typography variant="body1" fontWeight="bold" fontSize="0.65rem" gutterBottom>
          {title}
        </Typography>
        <Typography
          variant="caption"
          fontSize="0.6rem"
          sx={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}
        >
          {description}
        </Typography>
      </Box>
    </Card>
  );
}