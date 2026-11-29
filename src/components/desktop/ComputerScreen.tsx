"use client";

import React, { FC, ReactElement, useCallback, useState } from "react";
import ComputerDesktop from "./ComputerDesktop";
import BootSequence from "./BootSequence";
import { playStartupChime } from "./startupChime";

type Power = "off" | "booting" | "on";

// The iMac starts switched off. Pressing the power button on the front of the
// iMac plays a startup chime and boot sequence, then shows the desktop.
// Pressing it again switches the iMac off.
const ComputerScreen: FC = (): ReactElement => {
  const [power, setPower] = useState<Power>("off");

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
