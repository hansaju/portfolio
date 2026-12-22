"use client";

import { useEffect, useState } from "react";
import { IconCheck, IconCopy } from "@tabler/icons-react";

/** A contact row that copies its value, for desktops where a mailto: or tel: link often goes nowhere. */
export function CopyRow({ name, meta, value }: { name: string; meta: string; value: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      // Clipboard refused: the value stays visible, so it can be selected by hand.
    }
  };

  const Icon = copied ? IconCheck : IconCopy;
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? `${name} copied` : `Copy ${name.toLowerCase()}: ${meta}`}
      className="group grid w-full grid-cols-[minmax(0,1fr)_auto_16px] items-baseline gap-3 border-b py-2.5 text-left short:py-1.5"
    >
      <span className="text-[16px] font-medium">{name}</span>
      <span className="font-mono text-[13px] text-muted-foreground transition-colors group-hover:text-foreground">
        {copied ? "Copied" : meta}
      </span>
      <Icon
        aria-hidden="true"
        className="size-4 self-center text-muted-foreground transition-colors group-hover:text-foreground"
      />
    </button>
  );
}
