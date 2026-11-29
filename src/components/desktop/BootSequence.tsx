"use client";

import React, { FC, ReactElement, useEffect, useState } from "react";

// How long each stage of the boot sequence lasts, in milliseconds.
const GREY_SCREEN_MS = 700;
const HAPPY_COMPUTER_MS = 1500;
const WELCOME_MS = 2800;
const EXTENSION_EVERY_MS = 300;

type Stage = "grey" | "happy" | "welcome";

// The name on the startup dialog, shown before a lavender "OS".
const WORDMARK_NAME = "Griffin";

const svgProps = {
  width: "100%",
  height: "100%",
  shapeRendering: "crispEdges" as const,
  "aria-hidden": true,
};

// A smiling little computer, shown while the machine checks itself.
const HappyComputer: FC = (): ReactElement => (
  <svg {...svgProps} viewBox="0 0 24 30">
    <rect x="1" y="0" width="22" height="30" fill="#000" />
    <rect x="2" y="1" width="20" height="28" fill="#fff" />
    <rect x="4" y="3" width="16" height="13" fill="#000" />
    <rect x="5" y="4" width="14" height="11" fill="#fff" />
    <rect x="9" y="6" width="1" height="2" fill="#000" />
    <rect x="14" y="6" width="1" height="2" fill="#000" />
    <rect x="11" y="8" width="2" height="1" fill="#000" />
    <rect x="12" y="9" width="1" height="1" fill="#000" />
    <rect x="9" y="11" width="1" height="1" fill="#000" />
    <rect x="10" y="12" width="4" height="1" fill="#000" />
    <rect x="14" y="11" width="1" height="1" fill="#000" />
    <rect x="5" y="20" width="4" height="1" fill="#000" />
    <rect x="13" y="20" width="7" height="1" fill="#000" />
    <rect x="1" y="26" width="22" height="1" fill="#000" />
  </svg>
);

// Little 16x16 icons that line up along the bottom of the screen as the
// system's extensions load.
const extensionIcons: ReactElement[] = [
  // Puzzle piece
  <svg key="puzzle" {...svgProps} viewBox="0 0 16 16">
    <path d="M2 4h4V2h4v2h4v4h-2v4h2v2H2V10h2V6H2z" fill="#000" />
    <path d="M3 5h4V3h2v2h4v2h-2v6h2H3v-2h2V5z" fill="#6c6" />
  </svg>,
  // Speaker
  <svg key="speaker" {...svgProps} viewBox="0 0 16 16">
    <path d="M2 5h4l4-3v12l-4-3H2z" fill="#000" />
    <path d="M3 6h3l3-2v8l-3-2H3z" fill="#ccc" />
    <rect x="12" y="4" width="1" height="8" fill="#000" />
    <rect x="14" y="2" width="1" height="12" fill="#000" />
  </svg>,
  // Globe
  <svg key="globe" {...svgProps} viewBox="0 0 16 16">
    <circle cx="8" cy="8" r="7" fill="#000" />
    <circle cx="8" cy="8" r="6" fill="#39f" />
    <path d="M4 5h3v3H5zM9 9h3v3H9z" fill="#3c3" />
  </svg>,
  // Gear
  <svg key="gear" {...svgProps} viewBox="0 0 16 16">
    <path
      d="M6 1h4v2h2l1 1v2h2v4h-2v2l-1 1h-2v2H6v-2H4l-1-1v-2H1V6h2V4l1-1h2z"
      fill="#000"
    />
    <path d="M7 2h2v2h3v3h2v2h-2v3H9v2H7v-2H4V9H2V7h2V4h3z" fill="#999" />
    <rect x="6" y="6" width="4" height="4" fill="#000" />
  </svg>,
  // Monitor
  <svg key="monitor" {...svgProps} viewBox="0 0 16 16">
    <rect x="1" y="1" width="14" height="11" fill="#000" />
    <rect x="2" y="2" width="12" height="9" fill="#ddd" />
    <rect x="3" y="3" width="10" height="7" fill="#66c" />
    <rect x="5" y="12" width="6" height="3" fill="#000" />
  </svg>,
  // Clock
  <svg key="clock" {...svgProps} viewBox="0 0 16 16">
    <circle cx="8" cy="8" r="7" fill="#000" />
    <circle cx="8" cy="8" r="6" fill="#fff" />
    <rect x="7" y="3" width="2" height="6" fill="#000" />
    <rect x="8" y="7" width="4" height="2" fill="#000" />
  </svg>,
  // Network
  <svg key="network" {...svgProps} viewBox="0 0 16 16">
    <rect x="6" y="1" width="4" height="4" fill="#000" />
    <rect x="1" y="11" width="4" height="4" fill="#000" />
    <rect x="11" y="11" width="4" height="4" fill="#000" />
    <rect x="7" y="5" width="2" height="3" fill="#000" />
    <rect x="3" y="8" width="10" height="2" fill="#000" />
    <rect x="2" y="10" width="2" height="1" fill="#000" />
    <rect x="12" y="10" width="2" height="1" fill="#000" />
  </svg>,
  // Folder
  <svg key="folder" {...svgProps} viewBox="0 0 16 16">
    <path d="M1 3h5l1 2h8v9H1z" fill="#000" />
    <path d="M2 4h3l1 2h8v7H2z" fill="#99f" />
  </svg>,
];

interface BootSequenceProps {
  onDone: () => void;
}

// The startup sequence: a grey screen, a smiling computer, then a welcome box
// with a progress bar while extension icons line up along the bottom.
// Clicking the screen skips straight to the desktop.
const BootSequence: FC<BootSequenceProps> = ({ onDone }): ReactElement => {
  const [stage, setStage] = useState<Stage>("grey");
  const [extensionsShown, setExtensionsShown] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setStage("happy"), GREY_SCREEN_MS),
      setTimeout(() => setStage("welcome"), GREY_SCREEN_MS + HAPPY_COMPUTER_MS),
      setTimeout(onDone, GREY_SCREEN_MS + HAPPY_COMPUTER_MS + WELCOME_MS),
    ];
    return () => timers.forEach(clearTimeout);
  }, [onDone]);

  useEffect(() => {
    if (stage !== "welcome") return;
    const interval = setInterval(
      () => setExtensionsShown((n) => Math.min(n + 1, extensionIcons.length)),
      EXTENSION_EVERY_MS,
    );
    return () => clearInterval(interval);
  }, [stage]);

  return (
    <div
      className={`computer-desktop boot-screen boot-stage-${stage}`}
      onClick={onDone}
      role="status"
      aria-label="Starting up"
    >
      <div className="boot-content">
        {stage === "happy" && (
          <div className="boot-happy-computer">
            <HappyComputer />
          </div>
        )}
        {stage === "welcome" && (
          <>
            <div className="boot-dialog">
              <div className="boot-dialog-panel">
                <div className="boot-logo">
                  <HappyComputer />
                </div>
                <div className="boot-wordmark">
                  {WORDMARK_NAME}
                  <span className="boot-wordmark-os">OS</span>
                </div>
              </div>
              <div className="boot-dialog-status">Starting Up…</div>
              <div className="boot-progress">
                <div className="boot-progress-fill" />
              </div>
            </div>
            <div className="boot-extensions">
              {extensionIcons.slice(0, extensionsShown).map((icon) => (
                <div className="boot-extension" key={icon.key}>
                  {icon}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default BootSequence;
