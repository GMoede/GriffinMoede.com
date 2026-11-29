"use client";
import React, { FC, ReactElement, useState, useEffect, useRef } from "react";
import "../app/styles/pages/music.css";

// A file in public/Music/songs, listed by src/app/music/page.tsx.
export interface Song {
  name: string;
  src: string;
}

// The iPod sprite is 98x100 pixels; the screen is the transparent hole in it.
const SPRITE_HEIGHT = 100;
// Height of one song row on the screen, in sprite pixels. Must match
// --row in music.css.
const ROW_UNITS = 2.75;
const VISIBLE_ROWS = 6;
// Row height in the invisible scroll strip that turns the wheel.
const WHEEL_STEP = 28;

const IpodScreen: FC<{ songs: Song[] }> = ({
  songs: songList,
}): ReactElement => {
  const [ipodWheelPosition, setIpodWheelPosition] = useState<number>(1);
  const [selectedSong, setSelectedSong] = useState<number>(0);
  const [topRow, setTopRow] = useState<number>(0);
  // Screen pixels per sprite pixel. A whole number keeps the pixel art sharp.
  const [scale, setScale] = useState<number>(10);
  const songListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fit = () =>
      setScale(Math.max(6, Math.round(window.innerHeight / SPRITE_HEIGHT)));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useEffect(() => {
    if (!songListRef.current) return;
    songListRef.current.scrollTop = topRow * ROW_UNITS * scale;
  }, [topRow, scale]);

  const spinWheel = (e: React.UIEvent<HTMLDivElement>) => {
    if (!songList.length) return;
    const scrolled = e.currentTarget.scrollTop;
    const newSelectedSong = Math.min(
      Math.floor(scrolled / WHEEL_STEP),
      songList.length - 1,
    );
    if (newSelectedSong == selectedSong) return;

    // Turn the wheel one notch in the direction of the scroll.
    const step = newSelectedSong > selectedSong ? 1 : -1;
    setIpodWheelPosition(((ipodWheelPosition - 1 + step + 7) % 7) + 1);

    // Keep the selected song on screen.
    if (newSelectedSong < topRow) setTopRow(newSelectedSong);
    else if (newSelectedSong >= topRow + VISIBLE_ROWS)
      setTopRow(newSelectedSong - VISIBLE_ROWS + 1);

    setSelectedSong(newSelectedSong);
  };

  return (
    <div className="ipod">
      <div
        className="ipod-device"
        style={{ "--px": `${scale}px` } as React.CSSProperties}
      >
        <img
          src={`/Music/ipod_images/ipod_${ipodWheelPosition}.png`}
          className="ipod-case"
          alt="iPod"
        />
        <div className="ipod-screen">
          <div className="ipod-header">
            <span>iPod</span>
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/2/2f/Font_Awesome_5_solid_battery-half.svg"
              alt=""
              className="ipod-battery"
            />
          </div>
          <div className="song-list" ref={songListRef}>
            {songList.length ? (
              songList.map((song, index) => (
                <div
                  className={`song-box ${selectedSong == index ? "selected" : ""}`}
                  key={index}
                >
                  {song.name}
                </div>
              ))
            ) : (
              <div className="song-empty">No songs</div>
            )}
          </div>
        </div>
      </div>

      {/* An invisible strip over the page: scrolling it turns the wheel. */}
      <div className="ipod-screen-2" onScroll={spinWheel}>
        <div className="spacer"></div>
        {songList.map((song, index) => (
          <div className="fake-song" key={index}>
            {song.name}
          </div>
        ))}
      </div>
    </div>
  );
};

export default IpodScreen;
