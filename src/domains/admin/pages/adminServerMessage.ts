// پیام خطای سرور؛ serverCall خطا را به شکل response پرتاب می‌کند، پس متن در error.data.error است
export const readServerErrorMessage = (error: any, fallbackMessage: string): string =>
  error?.data?.error ?? error?.response?.data?.error ?? fallbackMessage;