import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Alert, Box, Button, Grid, Paper, Stack, Typography } from "@mui/material";
import RenderFormInput from "components/render/formInputs/RenderFormInput";
import { useAuth } from "hooks/useAuth";
import { useSnackbar } from "hooks/useSnackbar";
import { BotCommentsFormItems, botCommentFieldName } from "./BotCommentsFormItems";
import { readServerErrorMessage } from "../adminServerMessage";

interface BotRuleResponse { glyph: string; chance: number; lines: string[] }
interface BotCommentsResponse {
  comments: Record<string, BotRuleResponse>
  situations: Record<string, string>
}

// پاسخ سرور → مقدارهای فرم (شانس از ۰..۱ به درصد)
const toFormValues = (response: BotCommentsResponse) => {
  const formValues: Record<string, unknown> = {};
  for (const situationKey of Object.keys(response.situations)) {
    const rule = response.comments[situationKey];
    formValues[botCommentFieldName(situationKey, "glyph")] = rule.glyph;
    formValues[botCommentFieldName(situationKey, "chance")] = String(Math.round(rule.chance * 100));
    formValues[botCommentFieldName(situationKey, "lines")] = rule.lines;
  }
  return formValues;
};

// مقدارهای فرم → بدنه‌ی درخواست (درصد به ۰..۱)
const toRequestBody = (formValues: Record<string, any>, situations: Record<string, string>) => {
  const comments: Record<string, BotRuleResponse> = {};
  for (const situationKey of Object.keys(situations)) {
    comments[situationKey] = {
      glyph: String(formValues[botCommentFieldName(situationKey, "glyph")] ?? "").trim(),
      chance: Number(formValues[botCommentFieldName(situationKey, "chance")] ?? 0) / 100,
      lines: formValues[botCommentFieldName(situationKey, "lines")] ?? [],
    };
  }
  return { comments };
};

export default function BotCommentsAdminTab() {
  const Auth = useAuth();
  const snackbar = useSnackbar();
  const { mutate, isLoading: isSaving } = useMutation({ mutationFn: Auth?.serverCall } as any);

  const { data, status, refetch } = useQuery<any, any, BotCommentsResponse>({
    queryKey: [`admin/bot-comments`],
    queryFn: Auth?.getRequest,
    select: (res: any) => res?.data ?? res,
  } as any);

  const { handleSubmit, control, reset, formState: { errors } } = useForm<any>({ defaultValues: {} });

  // وقتی داده رسید (یا بعد از بازگشت به پیش‌فرض)، فرم را با آن پر کن
  useEffect(() => { if (data) reset(toFormValues(data)); }, [data, reset]);

  if (status === "loading") return <Typography sx={{ p: 2 }}>در حال بارگذاری…</Typography>;
  if (status === "error" || !data) return <Alert severity="error" sx={{ m: 2 }}>بارگذاری کامنت‌ها ناموفق بود</Alert>;

  const formItems = BotCommentsFormItems(data.situations);

  function onSubmit(formValues: Record<string, any>) {
    mutate(
      { entity: "admin/bot-comments", method: "put", data: toRequestBody(formValues, data!.situations) } as any,
      {
        onSuccess: () => { snackbar("کامنت‌های ربات ذخیره شد", "success"); refetch(); },
        onError: (error: any) => snackbar(readServerErrorMessage(error, "خطا در انجام عملیات"), "error"),
      },
    );
  }

  function resetToDefaults() {
    if (!window.confirm("همه‌ی کامنت‌ها به پیش‌فرض برگردد؟")) return;
    mutate(
      { entity: "admin/bot-comments/reset", method: "post", data: {} } as any,
      {
        onSuccess: () => { snackbar("به پیش‌فرض برگشت", "success"); refetch(); },
        onError: () => snackbar("خطا در انجام عملیات", "error"),
      },
    );
  }

  return (
    <Paper sx={{ p: 3 }}>
      <Alert severity="info" sx={{ mb: 2 }}>
        تغییرها تا حدود یک دقیقه بعد در بازی‌های در جریان اعمال می‌شود. شانس ۱۰۰ یعنی همیشه حرف می‌زند؛ لیست خالی یعنی در آن حالت ساکت است.
      </Alert>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={2}>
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
        </Grid>
        <Box sx={{ mt: 3 }}>
          <Stack direction="row" spacing={1} justifyContent="flex-end">
            <Button type="button" color="warning" onClick={resetToDefaults}>بازگشت به پیش‌فرض</Button>
            <Button type="submit" variant="contained" disabled={isSaving}>ذخیره</Button>
          </Stack>
        </Box>
      </form>
    </Paper>
  );
}