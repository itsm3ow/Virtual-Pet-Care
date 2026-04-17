import { useRef, useCallback } from "react";

type Mood = "happy" | "sad" | "angry" | "sleepy" | "normal";

function getCtx(): AudioContext | null {
  try {
    return new AudioContext();
  } catch {
    return null;
  }
}

export function usePetSounds() {
  const ctxRef = useRef<AudioContext | null>(null);

  const ctx = useCallback((): AudioContext | null => {
    if (!ctxRef.current || ctxRef.current.state === "closed") {
      ctxRef.current = getCtx();
    }
    if (ctxRef.current?.state === "suspended") {
      ctxRef.current.resume();
    }
    return ctxRef.current;
  }, []);

  const playPurr = useCallback(() => {
    const ac = ctx();
    if (!ac) return;
    const t = ac.currentTime;

    const osc = ac.createOscillator();
    const lfo = ac.createOscillator();
    const lfoGain = ac.createGain();
    const gain = ac.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(120, t);

    lfo.type = "sine";
    lfo.frequency.setValueAtTime(28, t);
    lfoGain.gain.setValueAtTime(55, t);

    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.18, t + 0.05);
    gain.gain.setValueAtTime(0.18, t + 0.35);
    gain.gain.linearRampToValueAtTime(0, t + 0.5);

    osc.connect(gain);
    gain.connect(ac.destination);

    lfo.start(t);
    osc.start(t);
    osc.stop(t + 0.5);
    lfo.stop(t + 0.5);
  }, [ctx]);

  const playHappyMeow = useCallback(() => {
    const ac = ctx();
    if (!ac) return;
    const t = ac.currentTime;

    const osc = ac.createOscillator();
    const gain = ac.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(650, t);
    osc.frequency.linearRampToValueAtTime(1050, t + 0.12);
    osc.frequency.linearRampToValueAtTime(820, t + 0.28);
    osc.frequency.linearRampToValueAtTime(1100, t + 0.4);
    osc.frequency.linearRampToValueAtTime(700, t + 0.55);

    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.22, t + 0.06);
    gain.gain.setValueAtTime(0.2, t + 0.35);
    gain.gain.linearRampToValueAtTime(0, t + 0.6);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.65);
  }, [ctx]);

  const playSadMeow = useCallback(() => {
    const ac = ctx();
    if (!ac) return;
    const t = ac.currentTime;

    const osc = ac.createOscillator();
    const gain = ac.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.linearRampToValueAtTime(380, t + 0.3);
    osc.frequency.linearRampToValueAtTime(220, t + 0.7);

    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.18, t + 0.08);
    gain.gain.setValueAtTime(0.15, t + 0.5);
    gain.gain.linearRampToValueAtTime(0, t + 0.75);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.8);
  }, [ctx]);

  const playAngryHiss = useCallback(() => {
    const ac = ctx();
    if (!ac) return;
    const t = ac.currentTime;

    const bufSize = ac.sampleRate * 0.4;
    const buffer = ac.createBuffer(1, bufSize, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.6;
    }
    const noise = ac.createBufferSource();
    noise.buffer = buffer;

    const filter = ac.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(2200, t);
    filter.Q.setValueAtTime(1.5, t);

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.35, t);
    gain.gain.linearRampToValueAtTime(0, t + 0.4);

    const osc = ac.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(180, t);
    osc.frequency.linearRampToValueAtTime(80, t + 0.35);

    const oscGain = ac.createGain();
    oscGain.gain.setValueAtTime(0.15, t);
    oscGain.gain.linearRampToValueAtTime(0, t + 0.35);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);

    osc.connect(oscGain);
    oscGain.connect(ac.destination);

    noise.start(t);
    osc.start(t);
    osc.stop(t + 0.4);
  }, [ctx]);

  const playSleepyYawn = useCallback(() => {
    const ac = ctx();
    if (!ac) return;
    const t = ac.currentTime;

    const osc = ac.createOscillator();
    const gain = ac.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(300, t);
    osc.frequency.linearRampToValueAtTime(480, t + 0.3);
    osc.frequency.linearRampToValueAtTime(200, t + 0.9);
    osc.frequency.linearRampToValueAtTime(150, t + 1.1);

    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.16, t + 0.15);
    gain.gain.setValueAtTime(0.14, t + 0.7);
    gain.gain.linearRampToValueAtTime(0, t + 1.15);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + 1.2);
  }, [ctx]);

  const playNormalMeow = useCallback(() => {
    const ac = ctx();
    if (!ac) return;
    const t = ac.currentTime;

    const osc = ac.createOscillator();
    const gain = ac.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(480, t);
    osc.frequency.linearRampToValueAtTime(680, t + 0.14);
    osc.frequency.linearRampToValueAtTime(500, t + 0.32);

    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.2, t + 0.07);
    gain.gain.setValueAtTime(0.18, t + 0.2);
    gain.gain.linearRampToValueAtTime(0, t + 0.38);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + 0.4);
  }, [ctx]);

  const playFeedChirp = useCallback(() => {
    const ac = ctx();
    if (!ac) return;

    const chirpFreqs = [900, 1100, 1300, 1000];
    chirpFreqs.forEach((freq, i) => {
      const t = ac.currentTime + i * 0.1;
      const osc = ac.createOscillator();
      const gain = ac.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.linearRampToValueAtTime(freq * 1.15, t + 0.07);

      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.02);
      gain.gain.linearRampToValueAtTime(0, t + 0.09);

      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t);
      osc.stop(t + 0.12);
    });
  }, [ctx]);

  const playMoodSound = useCallback(
    (mood: Mood) => {
      switch (mood) {
        case "happy":
          playHappyMeow();
          break;
        case "sad":
          playSadMeow();
          break;
        case "angry":
          playAngryHiss();
          break;
        case "sleepy":
          playSleepyYawn();
          break;
        case "normal":
          playNormalMeow();
          break;
      }
    },
    [playHappyMeow, playSadMeow, playAngryHiss, playSleepyYawn, playNormalMeow],
  );

  return {
    playPurr,
    playFeedChirp,
    playAngryHiss,
    playMoodSound,
  };
}
