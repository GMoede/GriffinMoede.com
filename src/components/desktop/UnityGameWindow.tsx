"use client";

import React, { FC, ReactElement, useEffect, useRef, useState } from "react";

// Where the Unity WebGL build lives. Export the game from Unity with
// File > Build Settings > WebGL, then copy the build output's "Build" folder to
// public/unity/Build. UNITY_BUILD_NAME is the shared start of the files in it
// (e.g. "MyGame" for MyGame.loader.js, MyGame.data, MyGame.wasm, ...).
// In Player Settings > Publishing Settings, set Compression Format to
// "Disabled", or turn on "Decompression Fallback", so the files load without
// special server headers.
const UNITY_BUILD_URL = "/unity/Build";
const UNITY_BUILD_NAME = "game";
const GAME_TITLE = "My Game";

interface UnityInstance {
  SetFullscreen: (fullscreen: number) => void;
  Quit: () => Promise<void>;
}

declare global {
  interface Window {
    createUnityInstance?: (
      canvas: HTMLCanvasElement,
      config: Record<string, unknown>,
      onProgress?: (progress: number) => void
    ) => Promise<UnityInstance>;
  }
}

interface UnityGameWindowProps {
  onClose: () => void;
}

const loadScript = (src: string): Promise<void> =>
  new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) return resolve();
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Could not load ${src}`));
    document.body.appendChild(script);
  });

const UnityGameWindow: FC<UnityGameWindowProps> = ({
  onClose,
}): ReactElement => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const instanceRef = useRef<UnityInstance | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const base = `${UNITY_BUILD_URL}/${UNITY_BUILD_NAME}`;

    loadScript(`${base}.loader.js`)
      .then(() => {
        if (cancelled || !canvasRef.current || !window.createUnityInstance) {
          throw new Error("The Unity loader did not start.");
        }
        return window.createUnityInstance(
          canvasRef.current,
          {
            dataUrl: `${base}.data`,
            frameworkUrl: `${base}.framework.js`,
            codeUrl: `${base}.wasm`,
            companyName: "Griffin Moede",
            productName: GAME_TITLE,
            productVersion: "1.0",
          },
          (p) => !cancelled && setProgress(p)
        );
      })
      .then((instance) => {
        if (cancelled) {
          instance.Quit();
          return;
        }
        instanceRef.current = instance;
        setLoaded(true);
      })
      .catch(() => {
        if (!cancelled) setError("The game couldn't be loaded.");
      });

    return () => {
      cancelled = true;
      instanceRef.current?.Quit().catch(() => {});
      instanceRef.current = null;
    };
  }, []);

  return (
    <div className="mac-window mac-game-window" role="dialog" aria-label={GAME_TITLE}>
      <div className="mac-window-titlebar">
        <button
          className="mac-window-close"
          onClick={onClose}
          aria-label="Close game"
        />
        <span className="mac-window-title">{GAME_TITLE}</span>
        <button
          className="mac-window-zoom"
          onClick={() => instanceRef.current?.SetFullscreen(1)}
          disabled={!loaded}
          aria-label="Play full screen"
          title="Full screen"
        />
      </div>
      <div className="mac-window-body">
        <canvas
          ref={canvasRef}
          id="unity-canvas"
          className="mac-game-canvas"
          tabIndex={-1}
        />
        {!loaded && (
          <div className="mac-window-status">
            {error ?? (
              <>
                <span>Loading…</span>
                <div className="mac-progress">
                  <div
                    className="mac-progress-fill"
                    style={{ width: `${Math.round(progress * 100)}%` }}
                  />
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default UnityGameWindow;
