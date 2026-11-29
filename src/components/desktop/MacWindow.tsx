import React, { FC, ReactElement, ReactNode } from "react";

interface MacWindowProps {
  title: string;
  className?: string;
  onClose: () => void;
  // The zoom box in the title bar's right corner. Hidden when not given.
  onZoom?: () => void;
  zoomLabel?: string;
  zoomDisabled?: boolean;
  children: ReactNode;
}

// A Mac OS 7-style window: pinstriped title bar, close box and zoom box.
const MacWindow: FC<MacWindowProps> = ({
  title,
  className,
  onClose,
  onZoom,
  zoomLabel,
  zoomDisabled,
  children,
}): ReactElement => (
  <div className={`mac-window ${className ?? ""}`} role="dialog" aria-label={title}>
    <div className="mac-window-titlebar">
      <button
        className="mac-window-close"
        onClick={onClose}
        aria-label={`Close ${title}`}
      />
      <span className="mac-window-title">{title}</span>
      {onZoom ? (
        <button
          className="mac-window-zoom"
          onClick={onZoom}
          disabled={zoomDisabled}
          aria-label={zoomLabel}
          title={zoomLabel}
        />
      ) : (
        <span className="mac-window-zoom-spacer" />
      )}
    </div>
    <div className="mac-window-body">{children}</div>
  </div>
);

export default MacWindow;
