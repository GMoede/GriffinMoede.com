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
// Wheel frames ipod_1.png to ipod_10.png, turned one per step scrolled.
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

  // Keep the selected song on screen.
  useEffect(() => {
    setTopRow((top) => {
      if (selectedSong < top) return selectedSong;
      if (selectedSong >= top + VISIBLE_ROWS)
        return selectedSong - VISIBLE_ROWS + 1;
      return top;
    });
  }, [selectedSong]);

  // Scroll distance not yet turned into a step, signed by direction.
  const scrollLeft = useRef(0);
  const lastTouchY = useRef<number | null>(null);

  // Scrolling turns the wheel and moves the selection one song per
  // WHEEL_STEP pixels. The wheel keeps turning past either end of the list;
  // the selection just stays on the first or last song.
  const spinWheel = (delta: number) => {
    if (!songList.length || !delta) return;
    // Changing direction starts over, so the selection moves back at once.
    if (Math.sign(delta) != Math.sign(scrollLeft.current))
      scrollLeft.current = 0;
    scrollLeft.current += delta;
    const steps = Math.trunc(scrollLeft.current / WHEEL_STEP);
    if (!steps) return;
    scrollLeft.current -= steps * WHEEL_STEP;

    // Turn the wheel one notch in the direction of the scroll.
    const step = Math.sign(steps);
    setIpodWheelPosition(
      (position) =>
        ((position - 1 + step + WHEEL_FRAMES) % WHEEL_FRAMES) + 1,
    );
    setSelectedSong((song) =>
      Math.min(Math.max(song + steps, 0), songList.length - 1),
    );
  };

  const onWheel = (e: React.WheelEvent) => {
    // deltaMode 1 is lines (Firefox with a mouse wheel), not pixels.
    spinWheel(e.deltaMode == 1 ? e.deltaY * 16 : e.deltaY);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    const y = e.touches[0].clientY;
    // Dragging up scrolls down the list, like scrolling a page.
    if (lastTouchY.current != null) spinWheel(lastTouchY.current - y);
    lastTouchY.current = y;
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

      {/* An invisible layer over the page: scrolling on it turns the wheel. */}
      <div
        className="ipod-screen-2"
        onWheel={onWheel}
        onTouchStart={(e) => (lastTouchY.current = e.touches[0].clientY)}
        onTouchMove={onTouchMove}
        onTouchEnd={() => (lastTouchY.current = null)}
      />
    </div>
  );
};

export default IpodScreen;
