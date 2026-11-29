"use client";

import React, { FC, ReactElement, useCallback, useEffect, useState } from "react";
import DesktopHeader from "./DesktopHeader";
import DesktopIcon from "./DesktopIcon";
import UnityGameWindow from "./UnityGameWindow";
import ResumeWindow from "./ResumeWindow";
import MacEmulator from "./MacEmulator";
import { DocumentIcon, GameIcon, HardDiskIcon } from "./MacIcons";
import "../../app/styles/components/desktop.css";

type Mode = "desktop" | "resume" | "game" | "emulator";

// The iMac's screen: a Mac OS 7.6-style desktop with the resume, the Unity
// game, and "Macintosh HD", which boots real Mac OS 7.6 in an emulator.
const ComputerDesktop: FC = (): ReactElement => {
  const [currentTime, setCurrentTime] = useState<string>("");
  const [mode, setMode] = useState<Mode>("desktop");

  useEffect(() => {
    const update = (): void =>
      setCurrentTime(
        new Intl.DateTimeFormat("en-US", {
          hour: "numeric",
          minute: "2-digit",
        }).format(new Date())
      );
    update();
    const intervalId = setInterval(update, 1000);
    return () => clearInterval(intervalId);
  }, []);

  const backToDesktop = useCallback(() => setMode("desktop"), []);

  if (mode === "emulator") {
    return (
      <div className="computer-desktop computer-desktop-emulator">
        <MacEmulator onClose={backToDesktop} />
      </div>
    );
  }

  return (
    <div className="computer-desktop mac-desktop">
      <DesktopHeader currentTime={currentTime} closeup={false} />
      <div className="mac-desktop-area">
        <DesktopIcon
          label="Macintosh HD"
          icon={<HardDiskIcon />}
          startLeft={84}
          startTop={3}
          onOpen={() => setMode("emulator")}
        />
        <DesktopIcon
          label="My Resume"
          icon={<DocumentIcon />}
          startLeft={84}
          startTop={27}
          onOpen={() => setMode("resume")}
        />
        <DesktopIcon
          label="My Game"
          icon={<GameIcon />}
          startLeft={84}
          startTop={51}
          onOpen={() => setMode("game")}
        />
        {mode === "resume" && <ResumeWindow onClose={backToDesktop} />}
        {mode === "game" && <UnityGameWindow onClose={backToDesktop} />}
      </div>
    </div>
  );
};

export default ComputerDesktop;
