"use client";

import React, { FC, ReactElement, ReactNode, useRef, useState } from "react";

interface DesktopIconProps {
  label: string;
  icon: ReactNode;
  // Starting position, as a percentage of the desktop's width and height.
  startLeft: number;
  startTop: number;
  onOpen: () => void;
}

// A Finder icon: click to select, drag to move, double-click to open.
// On touch screens a single tap opens it, since phones have no double-click.
const DesktopIcon: FC<DesktopIconProps> = ({
  label,
  icon,
  startLeft,
  startTop,
  onOpen,
}): ReactElement => {
  const iconRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(false);
  const [position, setPosition] = useState<{ left: number; top: number }>();

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>): void => {
    const iconEl = iconRef.current;
    const desktop = iconEl?.parentElement;
    if (!iconEl || !desktop) return;
    e.preventDefault();
    e.stopPropagation();
    iconEl.focus();
    setSelected(true);

    const startX = e.clientX;
    const startY = e.clientY;
    const startLeftPx = iconEl.offsetLeft;
    const startTopPx = iconEl.offsetTop;
    const maxLeft = desktop.clientWidth - iconEl.offsetWidth;
    const maxTop = desktop.clientHeight - iconEl.offsetHeight;
    let moved = false;

    const onMove = (ev: PointerEvent): void => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      moved = true;
      setPosition({
        left: Math.min(Math.max(startLeftPx + dx, 0), maxLeft),
        top: Math.min(Math.max(startTopPx + dy, 0), maxTop),
      });
    };

    const onUp = (): void => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      if (!moved && e.pointerType === "touch") onOpen();
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const style: React.CSSProperties = position
    ? { left: position.left, top: position.top }
    : // Keep the icon (72px wide) fully on small screens.
      { left: `min(${startLeft}%, calc(100% - 76px))`, top: `${startTop}%` };

  return (
    <div
      ref={iconRef}
      className={`mac-icon${selected ? " mac-icon-selected" : ""}`}
      style={style}
      onPointerDown={onPointerDown}
      onDoubleClick={onOpen}
      onBlur={() => setSelected(false)}
      onKeyDown={(e) => e.key === "Enter" && onOpen()}
      tabIndex={0}
      role="button"
      aria-label={`Open ${label}`}
    >
      <div className="mac-icon-image">{icon}</div>
      <div className="mac-icon-label">{label}</div>
    </div>
  );
};

export default DesktopIcon;
