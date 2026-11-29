import React, { FC, ReactElement } from "react";
import MacWindow from "./MacWindow";

// public/resume.png is rendered from public/resume.pdf by
// scripts/build-resume-image.sh. An image shows the same on every device,
// including phones, which can't show a PDF inside a page.
const RESUME_IMAGE = "/resume.png";
const RESUME_PDF = "/resume.pdf";

interface ResumeWindowProps {
  onClose: () => void;
}

const ResumeWindow: FC<ResumeWindowProps> = ({ onClose }): ReactElement => (
  <MacWindow
    title="My Resume"
    className="mac-resume-window"
    onClose={onClose}
    onZoom={() => window.open(RESUME_PDF, "_blank", "noopener")}
    zoomLabel="Open the PDF in a new tab"
  >
    <div className="mac-resume-scroll">
      <a href={RESUME_PDF} target="_blank" rel="noreferrer">
        <img
          className="mac-resume-page"
          src={RESUME_IMAGE}
          alt="Griffin Moede's resume. Opens the PDF in a new tab."
          draggable={false}
        />
      </a>
    </div>
  </MacWindow>
);

export default ResumeWindow;
