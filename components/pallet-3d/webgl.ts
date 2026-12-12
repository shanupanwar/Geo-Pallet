"use client";

import { useEffect, useState } from "react";

/**
 * Can this browser draw 3D (WebGL)? Old computers, some office machines with graphics turned off and a few
 * privacy browsers can't. Then the 3D sections show a still version instead of an empty, long scroll area.
 */
export function supports3D(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** true once it is known that this browser can't draw 3D (false while loading and on normal devices). */
export function useNo3D(): boolean {
  const [no3d, setNo3d] = useState(false);
  useEffect(() => {
    // checked after the first paint so the page and the server render agree
    const id = requestAnimationFrame(() => setNo3d(!supports3D()));
    return () => cancelAnimationFrame(id);
  }, []);
  return no3d;
}
