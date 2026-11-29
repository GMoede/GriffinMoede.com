// A synthesized startup chord, played with the Web Audio API when the iMac is
// switched on: a bright major chord that swells in and slowly rings out.
export const playStartupChime = (): void => {
  const AudioCtx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return;

  const ctx = new AudioCtx();
  const start = ctx.currentTime + 0.05;
  const duration = 2.6;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0, start);
  master.gain.linearRampToValueAtTime(0.18, start + 0.03);
  master.gain.exponentialRampToValueAtTime(0.001, start + duration);
  master.connect(ctx.destination);

  // F major, spread over two octaves.
  const notes = [174.61, 261.63, 349.23, 440.0, 523.25];
  notes.forEach((frequency, i) => {
    const osc = ctx.createOscillator();
    osc.type = i === 0 ? "triangle" : "sine";
    osc.frequency.value = frequency;
    const gain = ctx.createGain();
    gain.gain.value = i === 0 ? 0.9 : 0.5;
    osc.connect(gain).connect(master);
    osc.start(start);
    osc.stop(start + duration);
  });

  setTimeout(() => ctx.close().catch(() => {}), (duration + 0.5) * 1000);
};
