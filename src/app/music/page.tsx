import fs from "fs";
import path from "path";
import React, { FC, ReactElement } from "react";
import MusicRoom from "../../components/MusicRoom";
import type { Song } from "../../components/Ipod";

// Drop audio files into this folder and they show up on the iPod.
const SONGS_DIR = path.join(process.cwd(), "public", "Music", "songs");
const AUDIO = /\.(mp3|m4a|aac|wav|ogg|oga|opus|flac|webm)$/i;
// Songs play in file name order. Start a name with a number to set its
// place ("01 dolphin.mp3", "2. weezer.mp3", "3 - boba.mp3"); the number
// isn't shown on the iPod.
const TRACK_NUMBER = /^\d+(\s*[-._)]\s*|\s+)/;

const displayName = (file: string): string => {
  const name = file.replace(/\.[^.]+$/, "");
  return name.replace(TRACK_NUMBER, "") || name;
};

const listSongs = (): Song[] => {
  if (!fs.existsSync(SONGS_DIR)) return [];
  return fs
    .readdirSync(SONGS_DIR)
    .filter((file) => AUDIO.test(file))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((file) => ({
      name: displayName(file),
      src: `/Music/songs/${encodeURIComponent(file)}`,
    }));
};

const Page: FC = (): ReactElement => <MusicRoom songs={listSongs()} />;

export default Page;
