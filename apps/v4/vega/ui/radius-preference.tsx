"use client";

import { createLocalStorage } from "@ui-sdk/core";
import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from "react";

const storage = createLocalStorage("vega.docs.border-radius");
const token = "--vega-dimension-radius";

function readRadius(stored: string | null) {
  if (!stored?.trim()) return null;
  const radius = Number(stored);
  return Number.isFinite(radius) && radius >= 0 ? radius : null;
}

function themeRadiusInPixels(root: HTMLElement) {
  const css = getComputedStyle(root).getPropertyValue(token).trim();
  if (!css) return 0;
  if (/^[\d.]+px$/.test(css)) return parseFloat(css);
  const probe = document.createElement("span");
  probe.style.cssText = `position: absolute; visibility: hidden; border-top-left-radius: var(${token});`;
  root.append(probe);
  const pixels = parseFloat(getComputedStyle(probe).borderTopLeftRadius);
  probe.remove();
  return Number.isFinite(pixels) ? pixels : 0;
}

const RadiusContext = createContext<{
  radius: number;
  setRadius: (radius: number | null) => void;
} | null>(null);

export function RadiusProvider({ children }: { children: ReactNode }) {
  const [radius, updateRadius] = useState(0);
  const apply = useRef<(value: string | null) => void>(null);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const original = root.style.getPropertyValue(token);
    const priority = root.style.getPropertyPriority(token);
    const restore = () => root.style.setProperty(token, original, priority);
    function applyPreference(value: string | null) {
      const preferred = readRadius(value);
      if (preferred === null) restore();
      else root.style.setProperty(token, `${preferred}px`);
      updateRadius(preferred ?? themeRadiusInPixels(root));
    }
    apply.current = applyPreference;
    applyPreference(storage.get());
    const unsubscribe = storage.subscribe(applyPreference);
    return () => {
      unsubscribe();
      apply.current = null;
      restore();
    };
  }, []);

  function setRadius(value: number | null) {
    const saved = value === null ? storage.remove() : storage.set(String(value));
    if (!saved) apply.current?.(value === null ? null : String(value));
  }

  return <RadiusContext.Provider value={{ radius, setRadius }}>{children}</RadiusContext.Provider>;
}

export function useRadiusPreference() {
  const preference = useContext(RadiusContext);
  if (!preference) throw new Error("Radius controls need a RadiusProvider");
  return preference;
}
