import fs from "fs";
import path from "path";
import React, { FC, ReactElement } from "react";
import MusicRoom from "../../components/MusicRoom";
import type { Song } from "../../components/Ipod";

// Drop audio files into this folder and they show up on the iPod.
const SONGS_DIR = path.join(process.cwd(), "public", "Music", "songs");
const AUDIO = /\.(mp3|m4a|aac|wav|ogg|oga|opus|flac|webm)$/i;

const listSongs = (): Song[] => {
  if (!fs.existsSync(SONGS_DIR)) return [];
  return fs
    .readdirSync(SONGS_DIR)
    .filter((file) => AUDIO.test(file))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((file) => ({
      name: file.replace(/\.[^.]+$/, ""),
      src: `/Music/songs/${encodeURIComponent(file)}`,
    }));
};

const Page: FC = (): ReactElement => <MusicRoom songs={listSongs()} />;

export default Page;
