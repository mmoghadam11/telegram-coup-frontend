import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { Alert, Box, Button, DialogActions, DialogContent, DialogTitle, Grid, Typography } from "@mui/material";
import RenderFormInput from "components/render/formInputs/RenderFormInput";
import { useAuth } from "hooks/useAuth";
import { useSnackbar } from "hooks/useSnackbar";
import type { AdminReactionItem, PremiumCurrency, ReactionFormValues } from "domains/reactions/reactionTypes";
import { ReactionFormItems } from "./ReactionFormItems";
import { readServerErrorMessage } from "./adminServerMessage";

const EMPTY_FORM: ReactionFormValues = {
  id: "", glyph: "", label: "", category: "tease", comments: [], price: "0", mature: false, active: true, sort: "0",
};

const toFormValues = (reactionItem: AdminReactionItem): ReactionFormValues => ({
  id: reactionItem.id, glyph: reactionItem.glyph, label: reactionItem.label, category: reactionItem.category,
  comments: reactionItem.comments, price: String(reactionItem.price), mature: reactionItem.mature,
  active: reactionItem.active, sort: String(reactionItem.sort),
});

// فرم → بدنه‌ی درخواست (عددها واقعاً عدد می‌شوند)
const toRequestBody = (formValues: ReactionFormValues) => ({
  id: formValues.id,
  glyph: formValues.glyph,
  label: formValues.label,
  category: formValues.category,
  comments: formValues.comments,
  price: Number(formValues.price || 0),
  mature: formValues.mature,
  active: formValues.active,
  sort: Number(formValues.sort || 0),
});

interface Props {
  editingReaction: AdminReactionItem | null;
  categories: Record<string, string>;
  currency: PremiumCurrency;
  onClose: () => void;
  onSaved: () => void;
}

export default function ReactionFormBody({ editingReaction, categories, currency, onClose, onSaved }: Props) {
  const Auth = useAuth();
  const snackbar = useSnackbar();
  const { mutate, isLoading: isSubmitting } = useMutation({ mutationFn: Auth?.serverCall } as any);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [previewIndex, setPreviewIndex] = useState(0);

  const isEditing = !!editingReaction;
  const { handleSubmit, control, watch, formState: { errors } } = useForm<any>({
    defaultValues: editingReaction ? toFormValues(editingReaction) : EMPTY_FORM,
  });
  const formItems = ReactionFormItems({ categories, isEditing, currency });

  // برای پیش‌نمایش زنده و هشدار قیمت
  const watchedGlyph: string = watch("glyph");
  const watchedComments: string[] = watch("comments") ?? [];
  const watchedPrice = Number(watch("price") || 0);
  const previewComment = watchedComments[previewIndex % Math.max(1, watchedComments.length)];

  function onSubmit(formValues: ReactionFormValues) {
    setErrorMessage(null);
    const requestBody = toRequestBody(formValues);
    const { id: _idIgnoredOnEdit, ...bodyWithoutId } = requestBody;   // شناسه هیچ‌وقت ویرایش نمی‌شود
    mutate(
      {
        entity: isEditing ? `admin/reactions/${editingReaction!.id}` : "admin/reactions",
        method: isEditing ? "patch" : "post",
        data: isEditing ? bodyWithoutId : requestBody,
      } as any,
      {
        onSuccess: () => {
          snackbar(isEditing ? "واکنش به‌روزرسانی شد" : "واکنش جدید ساخته شد", "success");
          onSaved();
          onClose();
        },
        // خطای اعتبارسنجی سرور (مثلاً شناسه‌ی تکراری) داخل خود فرم نشان داده می‌شود
        onError: (error: any) => setErrorMessage(readServerErrorMessage(error, "خطا در انجام عملیات")),
      },
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <DialogTitle>{isEditing ? "ویرایش واکنش" : "واکنش جدید"}</DialogTitle>
      <DialogContent>
        {errorMessage && <Alert severity="error" sx={{ mb: 2 }}>{errorMessage}</Alert>}
        <Grid container spacing={2} sx={{ pt: 1 }}>
          {formItems.map((item) => (
            <Grid item xs={12} md={item.size.md} key={item.name}>
              <Controller
                name={item.name}
                control={control}
                rules={item.rules}
                render={({ field }) => (
                  <RenderFormInput
                    controllerField={field}
                    errors={errors}
                    {...item}
                    value={field.value ?? ""}
                    onChange={field.onChange}
                  />
                )}
              />
            </Grid>
          ))}

          {watchedPrice > 0 && (
            <Grid item xs={12}>
              <Alert severity="warning">تا وقتی خرید ساخته نشده، کاربران نمی‌توانند این واکنش را بگیرند.</Alert>
            </Grid>
          )}

          {/* پیش‌نمایش زنده‌ی حباب */}
          <Grid item xs={12}>
            <Box sx={{ p: 2, borderRadius: 3, bgcolor: "action.hover", textAlign: "center" }}>
              <Typography variant="caption" color="text.secondary">پیش‌نمایش</Typography>
              <Typography sx={{ fontSize: 40 }}>{watchedGlyph || "🙂"}</Typography>
              <Typography variant="body2">{previewComment ? `«${previewComment}»` : "هنوز جمله‌ای نیست"}</Typography>
              <Button size="small" type="button" onClick={() => setPreviewIndex((previousIndex) => previousIndex + 1)} disabled={watchedComments.length < 2}>
                جمله‌ی دیگر
              </Button>
            </Box>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button type="button" onClick={onClose}>انصراف</Button>
        <Button type="submit" variant="contained" disabled={isSubmitting}>{isEditing ? "ذخیره" : "ساخت"}</Button>
      </DialogActions>
    </form>
  );
}