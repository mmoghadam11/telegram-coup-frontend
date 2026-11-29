import { FormItem } from "types/formItem";

export type BotCommentPart = "glyph" | "chance" | "lines";
export const botCommentFieldName = (situationKey: string, part: BotCommentPart) => `${situationKey}__${part}`;

// برای هر حالت سه فیلد (ایموجی، شانس، جمله‌ها) زیر یک عنوان.
// نام فیلدها تخت است چون RenderFormInput خطا را با errors?.[name] تخت می‌خواند
export const BotCommentsFormItems = (situations: Record<string, string>): FormItem[] =>
  Object.entries(situations).flatMap(([situationKey, situationLabel]): FormItem[] => [
    { name: `${situationKey}__title`, inputType: "titleDivider", label: situationLabel, size: { md: 12 } },
    {
      name: botCommentFieldName(situationKey, "glyph"),
      inputType: "text",
      label: "ایموجی",
      size: { md: 3 },
      rules: { required: "ایموجی الزامی است" },
    },
    {
      name: botCommentFieldName(situationKey, "chance"),
      inputType: "text",
      label: "شانس گفتن (٪)",
      size: { md: 3 },
      rules: {
        required: "شانس الزامی است",
        pattern: { value: /^(100|[0-9]{1,2})$/, message: "عدد ۰ تا ۱۰۰" },
      },
    },
    {
      name: botCommentFieldName(situationKey, "lines"),
      inputType: "stringList",
      label: "جمله‌ها (خالی = در این حالت ساکت)",
      size: { md: 12 },
      elementProps: { maxItems: 12, maxLength: 60 },
    },
  ]);