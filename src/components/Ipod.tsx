"use client";
import React, { FC, ReactElement, useState, useEffect, useRef } from "react";
import "../app/styles/pages/music.css";

// A file in public/Music/songs, listed by src/app/music/page.tsx.
export interface Song {
  name: string;
  src: string;
}

// The iPod sprite is 98x106 pixels; the screen is the transparent hole in it.
const SPRITE_HEIGHT = 106;
const IMAGES = "/Music/ipod_images_updated";
// Wheel frames ipod_1.png to ipod_10.png, turned one per song scrolled.
const WHEEL_FRAMES = 10;
// Height of one song row on the screen, in sprite pixels. Must match
// --row in music.css.
const ROW_UNITS = 2.75;
const VISIBLE_ROWS = 6;
// Row height in the invisible scroll strip that turns the wheel.
const WHEEL_STEP = 28;
// How long the thumb stays on the center button when it's pressed.
const PRESS_MS = 200;
const PRESS_IMAGE = `${IMAGES}/ipod_press.png`;

const IpodScreen: FC<{ songs: Song[] }> = ({
  songs: songList,
}): ReactElement => {
  const [ipodWheelPosition, setIpodWheelPosition] = useState<number>(1);
  const [selectedSong, setSelectedSong] = useState<number>(0);
  const [topRow, setTopRow] = useState<number>(0);
  // Screen pixels per sprite pixel. A whole number keeps the pixel art sharp.
  const [scale, setScale] = useState<number>(10);
  const [pressed, setPressed] = useState<boolean>(false);
  // The song loaded in the player, and whether it is playing.
  const [playingSong, setPlayingSong] = useState<number | null>(null);
  const [paused, setPaused] = useState<boolean>(true);
  const songListRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pressTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  useEffect(() => {
    const fit = () =>
      setScale(Math.max(6, Math.round(window.innerHeight / SPRITE_HEIGHT)));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  // One player for the iPod. It stops when the iPod goes away (headphones
  // off, or leaving the page).
  useEffect(() => {
    const audio = new Audio();
    audio.onplay = () => setPaused(false);
    audio.onpause = () => setPaused(true);
    audioRef.current = audio;
    // Load the press image now so the first press doesn't flash.
    new Image().src = PRESS_IMAGE;
    return () => {
      audio.pause();
      audio.src = "";
      clearTimeout(pressTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!songListRef.current) return;
    songListRef.current.scrollTop = topRow * ROW_UNITS * scale;
  }, [topRow, scale]);

  const play = () => {
    const audio = audioRef.current;
    if (!audio || !songList.length) return;
    // Pressing on the song that's already loaded pauses or resumes it.
    if (playingSong == selectedSong) {
      if (audio.paused) audio.play();
      else audio.pause();
      return;
    }
    audio.src = songList[selectedSong].src;
    audio.play();
    setPlayingSong(selectedSong);
  };

  const pressCenter = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (pressed) return;
    setPressed(true);
    pressTimer.current = setTimeout(() => {
      setPressed(false);
      play();
    }, PRESS_MS);
  };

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
    setIpodWheelPosition(
      ((ipodWheelPosition - 1 + step + WHEEL_FRAMES) % WHEEL_FRAMES) + 1,
    );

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
          src={
            pressed ? PRESS_IMAGE : `${IMAGES}/ipod_${ipodWheelPosition}.png`
          }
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
                  <span className="song-name">{song.name}</span>
                  {playingSong == index && (
                    <span className="song-playing">{paused ? "❚❚" : "▶"}</span>
                  )}
                </div>
              ))
            ) : (
              <div className="song-empty">No songs</div>
            )}
          </div>
        </div>
        <button
          className="ipod-center-button"
          onClick={pressCenter}
          aria-label={paused ? "Play selected song" : "Pause"}
        />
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
