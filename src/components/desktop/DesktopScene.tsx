import React, { FC, ReactElement } from "react";
import ComputerScreen from "./ComputerScreen";
import "../../app/styles/components/desktop.css";

const DesktopScene: FC = (): ReactElement => {
  return (
    <div className="desktop-container">
      <div className="desk-stage">
        <div className="desk"></div>

        <img className="desk-lamp" src="/Desk/BankerLamp.webp" alt="" />

        <div className="monitor">
          <img src="/Desk/monitor.webp" alt="" className="monitor-image" />
          <div className="monitor-screen-backing" />
          <ComputerScreen />
        </div>

        <img className="keyboard" src="/Desk/keyboard.webp" alt="" />
        <img className="mouse" src="/Desk/mouse.webp" alt="" />
      </div>
    </div>
  );
};

export default DesktopScene;
