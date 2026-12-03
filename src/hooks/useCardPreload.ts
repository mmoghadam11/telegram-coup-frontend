import { useAssets } from "context/AssetPreloadContext";
import { useCallback, useEffect, useRef, useState } from "react";

const actionCard = ["duke", "captain", "ambassador", "princess", "assassin", "contessa", "aid", "income", "coup1"];

// صداهای کوتاه فیدبک: نام → مسیر و بلندی
export const SOUND_EFFECTS = {
  yourTurn: { path: "/assets/sounds/your-turn.mp3", volume: 0.9 },
  actionSelect: { path: "/assets/sounds/action-select.mp3", volume: 0.5 },
  challenge: { path: "/assets/sounds/challenge.mp3", volume: 0.8 },
  block: { path: "/assets/sounds/block.mp3", volume: 0.7 },
  cardLost: { path: "/assets/sounds/card-lost.mp3", volume: 0.8 },
  cardDeal: { path: "/assets/sounds/card-deal.mp3", volume: 0.6 },
  coin: { path: "/assets/sounds/coin.mp3", volume: 0.6 },
  win: { path: "/assets/sounds/win.mp3", volume: 0.9 },
  lose: { path: "/assets/sounds/lose.mp3", volume: 0.8 },
} as const;

export type SoundName = keyof typeof SOUND_EFFECTS;

const MUTE_STORAGE_KEY = "coup_sound_muted";

function readMutedFlag(): boolean {
  try { return localStorage.getItem(MUTE_STORAGE_KEY) === "1"; } catch { return false; }
}

export function useCardPreload() {
  const { src , ready} = useAssets();
  const revealAudioRef = useRef<HTMLAudioElement | null>(null);
  const anarchistAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
  const effectAudiosRef = useRef<Partial<Record<SoundName, HTMLAudioElement>>>({});

  const [muted, setMuted] = useState(readMutedFlag);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  useEffect(() => {
    if (!ready) return; // قبل از آماده شدن، هیچ دانلود اضافه‌ای شروع نمی‌شه
    // actionCard.forEach((role) => {
    //   const img = new Image();
    //   img.src = src(`/assets/images/cards/minimal/${role}.webp`);
    // });

    const reveal = new Audio(src("/assets/sounds/reveal.mp3"));
    reveal.preload = "auto";
    reveal.load();
    revealAudioRef.current = reveal;

    const anarchist = new Audio(src("/assets/sounds/clock-tick.mp3"));
    anarchist.preload = "auto";
    anarchist.loop = true;
    anarchist.load();
    anarchistAudioRef.current = anarchist;

    // صداهای فیدبک: همه پیش‌بارگذاری می‌شن
    const effectAudios: Partial<Record<SoundName, HTMLAudioElement>> = {};
    (Object.keys(SOUND_EFFECTS) as SoundName[]).forEach((soundName) => {
      const effectAudio = new Audio(src(SOUND_EFFECTS[soundName].path));
      effectAudio.preload = "auto";
      effectAudio.volume = SOUND_EFFECTS[soundName].volume;
      effectAudio.load();
      effectAudios[soundName] = effectAudio;
    });
    effectAudiosRef.current = effectAudios;

    // iOS و بعضی WebViewها هر <audio> رو تا اولین پخش داخل لمس کاربر قفل نگه می‌دارن.
    // با اولین لمس، همه رو بی‌صدا پخش و متوقف می‌کنیم تا بعداً از سوکت هم بشه پخش‌شون کرد
    const unlockAllAudios = () => {
      Object.values(effectAudios).forEach((effectAudio) => {
        if (!effectAudio) return;
        effectAudio.muted = true;
        void effectAudio.play()
          .then(() => { effectAudio.pause(); effectAudio.currentTime = 0; effectAudio.muted = false; })
          .catch(() => { effectAudio.muted = false; });
      });
      window.removeEventListener("pointerdown", unlockAllAudios);
    };
    window.addEventListener("pointerdown", unlockAllAudios);

    return () => {
      window.removeEventListener("pointerdown", unlockAllAudios);
      reveal.pause();
      revealAudioRef.current = null;
      anarchist.pause();
      anarchistAudioRef.current = null;
      Object.values(effectAudios).forEach((effectAudio) => effectAudio?.pause());
      effectAudiosRef.current = {};
      sourceNodeRef.current?.disconnect();
      gainNodeRef.current?.disconnect();
      audioCtxRef.current?.close();
      audioCtxRef.current = null;
    };
  }, [ready]);

  const playRevealSound = useCallback(() => {
    const audio = revealAudioRef.current;
    if (!audio || mutedRef.current) return;
    audio.currentTime = 0;
    void audio.play().catch((error) => {
      console.debug("Reveal sound blocked:", error);
    });
  }, []);

  // پخش یکی از صداهای فیدبک (اگه قطع نباشه)
  const playSound = useCallback((soundName: SoundName) => {
    const effectAudio = effectAudiosRef.current[soundName];
    if (!effectAudio || mutedRef.current) return;
    effectAudio.currentTime = 0;
    void effectAudio.play().catch((error) => {
      console.debug(`Sound ${soundName} blocked:`, error);
    });
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((wasMuted) => {
      const nextMuted = !wasMuted;
      try { localStorage.setItem(MUTE_STORAGE_KEY, nextMuted ? "1" : "0"); } catch { /* مهم نیست */ }
      if (nextMuted) anarchistAudioRef.current?.pause();
      return nextMuted;
    });
  }, []);

  // یه گراف صوتی می‌سازه که صدای خام <audio> رو از یه GainNode رد می‌کنه تا تقویت بشه
  const ensureAudioGraph = useCallback(() => {
    const audio = anarchistAudioRef.current;
    if (!audio || audioCtxRef.current) return;

    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new Ctx();
    const source = ctx.createMediaElementSource(audio);
    const gain = ctx.createGain();
    gain.gain.value = 3; // ۳ برابر صدای خام — عدد رو اگه لازم بود تنظیم کنید (بین ۲ تا ۵ معمولاً منطقیه)

    source.connect(gain);
    gain.connect(ctx.destination);

    audioCtxRef.current = ctx;
    sourceNodeRef.current = source;
    gainNodeRef.current = gain;
  }, []);

  const startAnarchistLoop = useCallback(() => {
    const audio = anarchistAudioRef.current;
    if (!audio || mutedRef.current) return;

    ensureAudioGraph();
    // بعضی مرورگرها AudioContext رو تا یه تعامل کاربر suspended نگه می‌دارن
    audioCtxRef.current?.resume();

    if (audio.paused) {
      void audio.play().catch((error) => {
        console.debug("Anarchist loop sound blocked:", error);
      });
    }
  }, [ensureAudioGraph]);

  const stopAnarchistLoop = useCallback(() => {
    const audio = anarchistAudioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
  }, []);

  return {
    playRevealSound,
    startAnarchistLoop,
    stopAnarchistLoop,
    playSound,
    muted,
    toggleMute,
  };
}