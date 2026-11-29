"use client";

import React, { FC, ReactElement, useEffect, useRef, useState } from "react";

// Real Mac OS 7.6 running in Infinite Mac (https://infinitemac.org), embedded
// as described in https://infinitemac.org/embed-docs.
const EMULATOR_ORIGIN = "https://infinitemac.org";
const EMULATOR_URL =
  `${EMULATOR_ORIGIN}/embed?disk=Mac+OS+7.6&infinite_hd=true` +
  "&machine=Quadra+650&auto_pause=true";

// The emulated screen's resolution. The iframe is drawn at this size and then
// scaled to fit the iMac's screen.
const SCREEN_WIDTH = 640;
const SCREEN_HEIGHT = 480;

// A floppy disk holding the resume, mounted once the Mac has started. Rebuild
// it with scripts/build-resume-disk.sh. next.config.js lets infinitemac.org
// download it.
const EXTRA_DISK_PATH = "/disks/resume.dsk";

interface MacEmulatorProps {
  onClose: () => void;
}

const MacEmulator: FC<MacEmulatorProps> = ({ onClose }): ReactElement => {
  const frameRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [scale, setScale] = useState(1);
  const [status, setStatus] = useState<"loading" | "running" | "error">(
    "loading"
  );

  // Scale the 640x480 screen to fit the space inside the iMac.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setScale(Math.min(width / SCREEN_WIDTH, height / SCREEN_HEIGHT));
    });
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onMessage = (e: MessageEvent): void => {
      if (e.origin !== EMULATOR_ORIGIN) return;
      if (e.source !== iframeRef.current?.contentWindow) return;
      switch (e.data?.type) {
        case "emulator_loaded":
          setStatus("running");
          iframeRef.current?.contentWindow?.postMessage(
            {
              type: "emulator_load_disk",
              url: new URL(EXTRA_DISK_PATH, window.location.origin).href,
            },
            EMULATOR_ORIGIN
          );
          break;
        case "emulator_error":
          setStatus("error");
          break;
        case "emulator_exited":
          onClose();
          break;
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [onClose]);

  return (
    <div className="mac-emulator" ref={frameRef}>
      <iframe
        ref={iframeRef}
        className="mac-emulator-iframe"
        src={EMULATOR_URL}
        width={SCREEN_WIDTH}
        height={SCREEN_HEIGHT}
        style={{ transform: `translate(-50%, -50%) scale(${scale})` }}
        allow="cross-origin-isolated"
        title="Mac OS 7.6"
      />
      {status !== "running" && (
        <div className="mac-emulator-status">
          {status === "error"
            ? "Sorry, a system error occurred."
            : "Welcome to Mac OS — starting up…"}
        </div>
      )}
      <button className="mac-emulator-quit" onClick={onClose}>
        Shut Down
      </button>
    </div>
  );
};

export default MacEmulator;
