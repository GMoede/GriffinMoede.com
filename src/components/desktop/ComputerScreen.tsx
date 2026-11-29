"use client";

import React, { FC, ReactElement, useCallback, useEffect, useRef, useState } from "react";
import ComputerDesktop from "./ComputerDesktop";
import BootSequence from "./BootSequence";
import { playStartupChime } from "./startupChime";

type Power = "off" | "booting" | "on";

// The iMac boots as soon as the page opens: it plays a startup chime and boot
// sequence, then shows the desktop. The power button on the front of the iMac
// switches it off, and pressing it again boots it back up.
const ComputerScreen: FC = (): ReactElement => {
  const [power, setPower] = useState<Power>("booting");
  const chimed = useRef(false);

  // Browsers may block sound before the visitor has interacted with the page,
  // in which case the boot runs silently.
  useEffect(() => {
    if (chimed.current) return;
    chimed.current = true;
    playStartupChime();
  }, []);

  const finishBooting = useCallback(() => setPower("on"), []);

  const pressPower = (): void => {
    if (power === "off") {
      playStartupChime();
      setPower("booting");
    } else {
      setPower("off");
    }
  };

  return (
    <>
      <button
        className={`monitor-power-button${power === "off" ? " is-off" : ""}`}
        onClick={pressPower}
        aria-label={power === "off" ? "Turn on the computer" : "Turn off the computer"}
        title={power === "off" ? "Power on" : "Power off"}
      />
      {power === "off" && (
        <div className="computer-desktop screen-off" aria-label="The computer is off">
          <span className="screen-off-hint">Press the power button</span>
        </div>
      )}
      {power === "booting" && <BootSequence onDone={finishBooting} />}
      {power === "on" && <ComputerDesktop />}
    </>
  );
};

export default ComputerScreen;
