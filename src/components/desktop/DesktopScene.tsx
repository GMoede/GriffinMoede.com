import React, { FC, ReactElement } from "react";
import ComputerDesktop from "./ComputerDesktop";
import "../../app/styles/components/desktop.css";

const DesktopScene: FC = (): ReactElement => {
  return (
    <div className="desktop-container">
      <div className="desk-stage">
        <div className="desk"></div>

        <img className="desk-lamp" src="/Desk/BankerLamp.webp" alt="" />

        <div className="monitor">
          <img src="/Desk/monitor.webp" alt="" className="monitor-image" />
          <ComputerDesktop />
        </div>

        <img className="keyboard" src="/Desk/keyboard.webp" alt="" />
        <img className="mouse" src="/Desk/mouse.webp" alt="" />
      </div>
    </div>
  );
};

export default DesktopScene;
