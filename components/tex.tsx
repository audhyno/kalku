"use client";

import { useMemo } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";

export function Tex({ tex, display = false, className }: { tex: string; display?: boolean; className?: string }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(tex, { displayMode: display, throwOnError: false, strict: false });
    } catch {
      return tex;
    }
  }, [tex, display]);
  return <span className={`tex ${className ?? ""}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
