import React, { FC, ReactElement } from "react";

// Hand-drawn 32x32 pixel icons in the style of Mac OS 7.6 Finder icons.

const svgProps = {
  viewBox: "0 0 32 32",
  width: "100%",
  height: "100%",
  shapeRendering: "crispEdges" as const,
  "aria-hidden": true,
};

export const DocumentIcon: FC = (): ReactElement => (
  <svg {...svgProps}>
    <path d="M6 2h14l6 6v22H6z" fill="#000" />
    <path d="M7 3h12v6h6v20H7z" fill="#fff" />
    <path d="M20 4l4 4h-4z" fill="#ddd" />
    {[12, 15, 18, 21, 24].map((y) => (
      <rect key={y} x="9" y={y} width={y === 24 ? 9 : 14} height="1" fill="#555" />
    ))}
    <rect x="9" y="5" width="8" height="4" fill="#c00" />
  </svg>
);

export const GameIcon: FC = (): ReactElement => (
  <svg {...svgProps}>
    <path d="M16 1l15 15-15 15L1 16z" fill="#000" />
    <path d="M16 3l13 13-13 13L3 16z" fill="#6cf" />
    <path d="M16 3l13 13H3z" fill="#9df" />
    <rect x="11" y="13" width="10" height="7" fill="#000" />
    <rect x="12" y="14" width="8" height="5" fill="#fc3" />
    <rect x="13" y="15" width="2" height="2" fill="#000" />
    <rect x="17" y="15" width="2" height="2" fill="#c00" />
  </svg>
);
