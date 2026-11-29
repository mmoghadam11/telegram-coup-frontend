import { FormItem } from "types/formItem";

interface ReactionFormOptions {
  categories: Record<string, string>
  isEditing: boolean
  currency: { name: string; glyph: string }
}

export const ReactionFormItems = ({ categories, isEditing, currency }: ReactionFormOptions): FormItem[] => [
  {
    name: "glyph",
    inputType: "text",
    label: "ایموجی (از کیبورد paste کن)",
    size: { md: 3 },
    rules: {
      required: "ایموجی الزامی است",
      validate: (glyphValue: string) => Array.from(String(glyphValue ?? "").trim()).length <= 8 || "ایموجی خیلی بلند است",
    },
  },
  {
    name: "label",
    inputType: "text",
    label: "عنوان",
    size: { md: 5 },
    rules: { required: "عنوان الزامی است", maxLength: { value: 24, message: "حداکثر ۲۴ نویسه" } },
  },
  {
    name: "category",
    inputType: "select",
    label: "دسته",
    size: { md: 4 },
    options: Object.entries(categories).map(([categoryKey, categoryLabel]) => ({ value: categoryKey, title: categoryLabel })),
    rules: { required: "دسته الزامی است" },
  },
  {
    name: "comments",
    inputType: "stringList",
    label: "جمله‌ها",
    size: { md: 12 },
    rules: { validate: (commentList: string[]) => (commentList?.length ?? 0) >= 1 || "حداقل یک جمله لازم است" },
    elementProps: { maxItems: 12, maxLength: 60 },
  },
  {
    name: "price",
    inputType: "text",
    label: `قیمت (${currency.name} ${currency.glyph}) · ۰ یعنی رایگان`,
    size: { md: 4 },
    rules: { required: "قیمت الزامی است (۰ برای رایگان)", pattern: { value: /^[0-9]+$/, message: "فقط عدد صحیح" } },
  },
  {
    name: "sort",
    inputType: "text",
    label: "ترتیب نمایش",
    size: { md: 4 },
    rules: { pattern: { value: /^-?[0-9]+$/, message: "فقط عدد صحیح" } },
  },
  {
    name: "id",
    inputType: "text",
    label: "شناسه (حروف انگلیسی کوچک، عدد، _)",
    size: { md: 4 },
    rules: {
      required: "شناسه الزامی است",
      pattern: { value: /^[a-z0-9_]{2,24}$/, message: "۲ تا ۲۴ نویسه: a-z، 0-9 و _" },
    },
    elementProps: { disabled: isEditing },   // شناسه بعد از ساخت عوض نمی‌شود
  },
  { name: "mature", inputType: "checkbox", label: "تند", size: { md: 6 } },
  { name: "active", inputType: "checkbox", label: "فعال", size: { md: 6 } },
];