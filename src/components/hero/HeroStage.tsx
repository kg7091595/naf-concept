"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { capabilityClient, capabilityServer, capabilitySubscribe } from "@/components/story/capability";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

type Props = {
  alt: string;
  caption: string;
  hint: string;
};

/**
 * The hero's stage: a poster of the scene paints first (it is the LCP image), then on capable
 * devices the live 3D packs fade in over it. They load only after the visitor's first sign
 * of life (mouse move, scroll, tap or key), then wait for an idle moment, so nobody pays
 * for 3D before they are actually there.
 */
export function HeroStage({ alt, caption, hint }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const cap = useSyncExternalStore(capabilitySubscribe, capabilityClient, capabilityServer);
  const [armed, setArmed] = useState(false);
  const [ready, setReady] = useState(false);
  const [grab, setGrab] = useState(false);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    if (cap.mode !== "3d") return;
    let idle = 0;
    const go = () => {
      idle = typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(() => setArmed(true), { timeout: 1500 }) : window.setTimeout(() => setArmed(true), 300);
    };
    // A mouse user moves the mouse almost at once, so pointermove counts as intent there;
    // on touch screens it never fires and the first scroll or tap loads the scene instead.
    const kinds = ["pointermove", "scroll", "pointerdown", "touchstart", "keydown", "wheel"] as const;
    const onIntent = () => {
      kinds.forEach((k) => window.removeEventListener(k, onIntent));
      go();
    };
    kinds.forEach((k) => window.addEventListener(k, onIntent, { passive: true }));
    return () => {
      kinds.forEach((k) => window.removeEventListener(k, onIntent));
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle);
      window.clearTimeout(idle);
    };
  }, [cap.mode]);

  // Pause rendering when the hero is scrolled away.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "100px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const show = cap.mode === "3d" && armed;

  return (
    <div className="hero-stage" ref={root} data-ready={ready ? "1" : "0"} data-grab={grab ? "1" : "0"}>
      {/* The poster is a photograph of this same scene, framed exactly as the canvas draws it
          (phone and desktop framings), so the switch to live 3D is seamless. */}
      <picture className="hero-poster">
        <source media="(min-width: 900px)" srcSet="/images/hero-packs-900.webp" width={900} height={861} />
        <img src="/images/hero-packs-560.webp" alt={alt} width={560} height={515} fetchPriority="high" loading="eager" decoding="async" />
      </picture>
      {show && (
        <div className="hero-canvas">
          <HeroScene model="/models/cottonseed.glb" active={inView} onReady={() => setReady(true)} onGrab={setGrab} />
        </div>
      )}
      <p className="hero-hint" aria-hidden={!ready}>
        {hint}
      </p>
      <p className="hero-caption">{caption}</p>
    </div>
  );
}
