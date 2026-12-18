import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import {Provider} from "react-redux";
import {store} from "./redux/configureStore";
const root = ReactDOM.createRoot(document.getElementById("root") as HTMLElement);
// --- دیباگ موقت: هر خطای global رو مستقیم روی صفحه نشون بده ---
function showFatalError(source: string, message: string, stack?: string) {
  const el = document.createElement("div");
  el.style.cssText =
    "position:fixed;inset:0;background:#300;color:#fff;z-index:999999;padding:12px;overflow:auto;white-space:pre-wrap;direction:ltr;text-align:left;font-size:12px;font-family:monospace";
  el.textContent = `[${source}]\n${message}\n\n${stack || ""}`;
  document.body.appendChild(el);
}

window.addEventListener("error", (e) => {
  showFatalError("window.onerror", e.message, e.error?.stack);
});

window.addEventListener("unhandledrejection", (e) => {
  showFatalError("unhandledrejection", String(e.reason), e.reason?.stack);
});
// --- پایان بخش دیباگ ---

// آماده‌سازی Mini App تلگرام: اعلام آماده بودن، باز شدن تا بیشترین ارتفاع، و جلوگیری از بسته شدن
// برگه با کشیدن انگشت به پایین (روی صفحه‌ی بدون اسکرول بازی خطر واقعی است). بیرون تلگرام اثری ندارد
function initTelegramMiniApp() {
  try {
    const telegramWebApp = (window as any).Telegram?.WebApp;
    if (!telegramWebApp) return;
    telegramWebApp.ready();
    telegramWebApp.expand();
    if (typeof telegramWebApp.disableVerticalSwipes === "function") telegramWebApp.disableVerticalSwipes();
  } catch {
    // نسخه‌ی قدیمی تلگرام یا خارج از تلگرام؛ مشکلی نیست
  }
}

root.render(
  <React.StrictMode>
      <Provider store={store}>
          <App />
      </Provider>
  </React.StrictMode>
);
initTelegramMiniApp();