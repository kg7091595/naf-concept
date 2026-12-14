"use client";

import dynamic from "next/dynamic";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { Locale } from "@/content/i18n";
import {
  capabilityClient,
  capabilityServer,
  capabilitySubscribe,
  type Mode,
} from "./capability";
import type { Story } from "./framing";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

type Props = {
  lang: Locale;
  story: Story;
  /** Poster base path, e.g. /posters/cottonseed */
  posters: string;
  posterAlt: string[];
  brands?: { id: string; label: string }[];
  /** The text beats, rendered on the server as real HTML. */
  children: ReactNode;
};

const t = {
  en: {
    view3d: "3D view",
    stills: "Still images",
    brand: "Label",
    why: {
      "reduced-motion":
        "Still images, because your device asks for reduced motion.",
      "no-webgl": "Still images: this browser can't show 3D.",
      "low-power": "Still images, to save this device's battery and data.",
      "save-data": "Still images, because data saver is on.",
      user: "",
      ok: "",
    },
  },
  hi: {
    view3d: "3D व्यू",
    stills: "तस्वीरें",
    brand: "लेबल",
    why: {
      "reduced-motion": "तस्वीरें, क्योंकि आपके डिवाइस में कम मोशन की सेटिंग है।",
      "no-webgl": "तस्वीरें: यह ब्राउज़र 3D नहीं दिखा सकता।",
      "low-power": "तस्वीरें, ताकि इस डिवाइस की बैटरी और डेटा बचे।",
      "save-data": "तस्वीरें, क्योंकि डेटा सेवर चालू है।",
      user: "",
      ok: "",
    },
  },
};

export function ProductStory({
  lang,
  story,
  posters,
  posterAlt,
  brands,
  children,
}: Props) {
  const root = useRef<HTMLElement>(null);
  const beatsRef = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const auto = useSyncExternalStore(
    capabilitySubscribe,
    capabilityClient,
    capabilityServer,
  );
  const [choice, setChoice] = useState<Mode | null>(null);
  const mode: Mode = choice ?? auto.mode;
  const reason = choice ? "user" : auto.reason;
  const [near, setNear] = useState(false);
  const [armed, setArmed] = useState(false);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(0);
  const [brand, setBrand] = useState(brands?.[0]?.id ?? "");
  // The later posters (beats 2 to 5) wait until the page has loaded and gone idle, or the
  // reader starts scrolling: they sit off view at first and must not compete with poster 1.
  const [later, setLater] = useState(false);
  useEffect(() => {
    let idle = 0;
    const go = () => {
      off();
      setLater(true);
    };
    const kinds = [
      "scroll",
      "wheel",
      "pointerdown",
      "keydown",
      "touchstart",
    ] as const;
    const off = () => kinds.forEach((k) => window.removeEventListener(k, go));
    kinds.forEach((k) => window.addEventListener(k, go, { passive: true }));
    const onLoad = () => {
      idle =
        typeof window.requestIdleCallback === "function"
          ? window.requestIdleCallback(go, { timeout: 2500 })
          : window.setTimeout(go, 1200);
    };
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    return () => {
      off();
      window.removeEventListener("load", onLoad);
      if (typeof window.cancelIdleCallback === "function")
        window.cancelIdleCallback(idle);
      window.clearTimeout(idle);
    };
  }, []);

  // 1. Load the 3D only when the story is near the viewport; pause it when off screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (e.isIntersecting) setNear(true);
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // 1b. Hold the 3D download until the person shows intent (scrolls, taps, types) and the
  //     page is idle, so the first screen is just the poster and nothing blocks it.
  useEffect(() => {
    const kinds = [
      "scroll",
      "wheel",
      "pointerdown",
      "keydown",
      "touchstart",
    ] as const;
    let idle = 0;
    const arm = () => {
      kinds.forEach((k) => window.removeEventListener(k, arm));
      const go = () => setArmed(true);
      idle =
        typeof window.requestIdleCallback === "function"
          ? window.requestIdleCallback(go, { timeout: 800 })
          : window.setTimeout(go, 200);
    };
    kinds.forEach((k) =>
      window.addEventListener(k, arm, { passive: true, once: true }),
    );
    return () => {
      kinds.forEach((k) => window.removeEventListener(k, arm));
      if (typeof window.cancelIdleCallback === "function")
        window.cancelIdleCallback(idle);
      window.clearTimeout(idle);
    };
  }, []);

  // 2. Which text beat is in the middle of the screen (drives the posters).
  useEffect(() => {
    const beats =
      beatsRef.current?.querySelectorAll<HTMLElement>("[data-beat]");
    if (!beats?.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting)
            setActive(Number((e.target as HTMLElement).dataset.beat));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    beats.forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, []);

  // 3. Scroll progress for the 3D scene, smoothed by GSAP. No pinning: the page scrolls normally.
  useEffect(() => {
    if (mode !== "3d" || !near || !beatsRef.current) return;
    let kill = () => {};
    let cancelled = false;
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const el = beatsRef.current!;
      // Progress k/(n-1) when text section k reaches the top of the screen. Measured live from the
      // sections (100svh each), so late font loads or a phone toolbar hiding can't skew it.
      const measure = () => {
        const first = el.firstElementChild as HTMLElement | null;
        const range = Math.max(
          1,
          el.offsetHeight - (first?.offsetHeight ?? window.innerHeight),
        );
        return Math.min(
          1,
          Math.max(0, -el.getBoundingClientRect().top / range),
        );
      };
      const proxy = { p: measure() };
      progress.current = proxy.p;
      const to = gsap.quickTo(proxy, "p", {
        duration: 0.6,
        ease: "power2.out",
        onUpdate: () => {
          progress.current = proxy.p;
        },
      });
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "bottom top",
        onUpdate: () => to(measure()),
        onRefresh: () => to(measure()),
      });
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      kill = () => {
        st.kill();
        gsap.killTweensOf(proxy);
      };
    })();
    return () => {
      cancelled = true;
      kill();
    };
  }, [mode, near]);

  const show3d = mode === "3d" && near && (armed || choice === "3d");
  const tx = t[lang];

  return (
    <section
      ref={root}
      className="story"
      style={{ ["--stage" as string]: story.stage }}
      data-mode={mode}
      data-ready={ready ? "1" : "0"}
    >
      <div className="story-stage">
        {story.beats.slice(1).map((b, i) =>
          i > 0 && !later && active !== i ? null : (
            <picture
              key={b.id}
              className="story-poster"
              data-on={!ready && active === i ? "1" : "0"}
            >
              <source
                media="(min-aspect-ratio: 11/10)"
                srcSet={`${posters}/beat-${i + 1}-landscape.webp`}
              />
              <img
                src={`${posters}/beat-${i + 1}-portrait.webp`}
                alt={posterAlt[i] ?? ""}
                aria-hidden={active === i && !ready ? undefined : true}
                fetchPriority={i === 0 ? "high" : "low"}
                loading={i === 0 ? "eager" : "lazy"}
                decoding={i === 0 ? "sync" : "async"}
              />
            </picture>
          ),
        )}
        {show3d && (
          <div className="story-canvas">
            <Scene
              story={story}
              progress={progress}
              brand={brand}
              active={inView}
              onReady={() => setReady(true)}
            />
          </div>
        )}
        <div className="story-controls">
          {mode !== "pending" && reason !== "no-webgl" && (
            <button
              type="button"
              className="story-toggle"
              onClick={() => {
                setReady(false);
                setChoice(mode === "3d" ? "stills" : "3d");
              }}
            >
              {mode === "3d" ? tx.stills : tx.view3d}
            </button>
          )}
          {mode === "3d" &&
            ready &&
            brands &&
            brands.length > 1 &&
            active <= 1 && (
              <div className="story-brands" role="group" aria-label={tx.brand}>
                {brands.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    aria-pressed={brand === b.id}
                    onClick={() => setBrand(b.id)}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            )}
        </div>
        {mode === "stills" && reason !== "user" && reason !== "ok" && (
          <p className="story-why">{tx.why[reason]}</p>
        )}
      </div>
      <div className="story-beats" ref={beatsRef}>
        {children}
      </div>
    </section>
  );
}
