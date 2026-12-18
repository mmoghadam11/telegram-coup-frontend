import React from "react";
import { Box } from "@mui/material";
import useEmblaCarousel from "embla-carousel-react";
import ActionCard, { ActionCardData } from "./ActionCard";
import { SkinSelection } from "shared/cardSkins";

interface Props {
  actions: ActionCardData[];
  onSelect: (action: string) => void;
  skins?: SkinSelection;
  /** true: ارتفاع را از والد می‌گیرد و عرض کارت‌ها از روی آن حساب می‌شود (پیش‌فرض: عرض ۵۰٪ و ارتفاع از نسبت کارت) */
  fillHeight?: boolean;
}

export default function ActionCarousel({ actions,skins, onSelect, fillHeight }: Props) {
  const [emblaRef] = useEmblaCarousel({ loop: true, direction: "rtl" });

  if (actions.length === 0) return null;

  return (
    <Box ref={emblaRef} overflow="hidden" height={fillHeight ? "100%" : undefined}>
      <Box display="flex" height={fillHeight ? "100%" : undefined}>
        {actions.map((item,cardIndex) => (
          <ActionCard key={item.action} {...item} skins={skins} onClick={onSelect} fillHeight={fillHeight} />
        ))}
      </Box>
    </Box>
  );
}