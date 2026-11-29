import { useState } from "react";
import { Box, Chip, FormHelperText, IconButton, Stack, TextField, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";

interface Props {
  label: string;
  value: string[];
  onChange: (nextList: string[]) => void;
  maxItems?: number;
  maxLength?: number;
  placeholder?: string;
  error?: string;
}

export default function StringListInput({
  label, value, onChange, maxItems = 12, maxLength = 60, placeholder = "جمله‌ی جدید", error,
}: Props) {
  const [draft, setDraft] = useState("");
  const items = value ?? [];
  const trimmedDraft = draft.trim();
  const canAdd =
    !!trimmedDraft && trimmedDraft.length <= maxLength && items.length < maxItems && !items.includes(trimmedDraft);

  function addDraft() {
    if (!canAdd) return;
    onChange([...items, trimmedDraft]);
    setDraft("");
  }

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ mb: 1 }}>
        {label} ({items.length} از {maxItems})
      </Typography>
      <Stack direction="row" flexWrap="wrap" gap={0.5} sx={{ mb: 1 }}>
        {items.map((item, itemIndex) => (
          <Chip
            key={`${item}-${itemIndex}`}
            label={item}
            onDelete={() => onChange(items.filter((_otherItem, otherIndex) => otherIndex !== itemIndex))}
          />
        ))}
      </Stack>
      <Stack direction="row" spacing={1} alignItems="flex-start">
        <TextField
          fullWidth
          size="small"
          placeholder={placeholder}
          value={draft}
          onChange={(changeEvent) => setDraft(changeEvent.target.value)}
          // Enter روی دسکتاپ؛ preventDefault مانع ثبت کل فرم می‌شود
          onKeyDown={(keyEvent) => { if (keyEvent.key === "Enter") { keyEvent.preventDefault(); addDraft(); } }}
          error={draft.length > maxLength}
          helperText={`${draft.length} از ${maxLength}`}
        />
        <IconButton color="primary" onClick={addDraft} disabled={!canAdd} aria-label="افزودن جمله">
          <AddIcon />
        </IconButton>
      </Stack>
      {error && <FormHelperText error>{error}</FormHelperText>}
    </Box>
  );
}