import { useState, useEffect, useRef, useCallback } from "react";
import { usePetSounds } from "@/hooks/usePetSounds";

type Mood = "happy" | "sad" | "angry" | "sleepy" | "normal";

interface PetState {
  name: string;
  energy: number;
  mood: Mood;
  lastInteraction: number;
}

const MOOD_CONFIG: Record<
  Mood,
  {
    image: string;
    label: string;
    description: string;
    bg: string;
    cardBg: string;
    textColor: string;
    accent: string;
  }
> = {
  happy: {
    image: "/pet-happy.jpg",
    label: "Happy",
    description: "is feeling great! \u2728",
    bg: "from-yellow-100 via-pink-100 to-orange-100",
    cardBg: "bg-yellow-50/80",
    textColor: "text-yellow-700",
    accent: "bg-yellow-400",
  },
  sad: {
    image: "/pet-sad.jpg",
    label: "Sad",
    description: "needs some love... \ud83d\udc99",
    bg: "from-blue-100 via-indigo-100 to-blue-200",
    cardBg: "bg-blue-50/80",
    textColor: "text-blue-600",
    accent: "bg-blue-400",
  },
  angry: {
    image: "/pet-angry.jpg",
    label: "Angry",
    description: "is grumpy! Give some space \ud83d\udd25",
    bg: "from-red-100 via-orange-100 to-red-200",
    cardBg: "bg-red-50/80",
    textColor: "text-red-600",
    accent: "bg-red-400",
  },
  sleepy: {
    image: "/pet-sleepy.jpg",
    label: "Sleepy",
    description: "is very tired... \ud83d\udca4",
    bg: "from-purple-100 via-indigo-100 to-purple-200",
    cardBg: "bg-purple-50/80",
    textColor: "text-purple-600",
    accent: "bg-purple-400",
  },
  normal: {
    image: "/pet-normal.jpg",
    label: "Normal",
    description: "is chillin' \ud83c\udf3f",
    bg: "from-green-100 via-teal-100 to-cyan-100",
    cardBg: "bg-green-50/80",
    textColor: "text-green-700",
    accent: "bg-green-400",
  },
};

const STORAGE_KEY = "mood-pet-state";

function loadState(): PetState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved) as PetState;
  } catch {
    /* ignore */
  }
  return { name: "Mochi", energy: 70, mood: "normal", lastInteraction: Date.now() };
}

function saveState(state: PetState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function computeMood(energy: number, rapidClick: boolean): Mood {
  if (rapidClick) return "angry";
  if (energy >= 75) return "happy";
  if (energy >= 45) return "normal";
  if (energy >= 20) return "sad";
  return "sleepy";
}

export default function MoodPet() {
  const [pet, setPet] = useState<PetState>(loadState);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(pet.name);
  const [bounce, setBounce] = useState(false);
  const [shake, setShake] = useState(false);
  const [floatText, setFloatText] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);

  const clickTimestamps = useRef<number[]>([]);
  const angryCooldown = useRef(false);
  const prevMood = useRef<Mood>(pet.mood);

  const sounds = usePetSounds();

  const play = useCallback(
    (fn: () => void) => {
      if (!muted) fn();
    },
    [muted],
  );

  const triggerBounce = () => {
    setBounce(true);
    setTimeout(() => setBounce(false), 600);
  };

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const showFloat = (text: string) => {
    setFloatText(text);
    setTimeout(() => setFloatText(null), 1200);
  };

  const updatePet = useCallback((updater: (prev: PetState) => PetState) => {
    setPet((prev) => {
      const next = updater(prev);
      saveState(next);
      return next;
    });
  }, []);

  useEffect(() => {
    if (pet.mood !== prevMood.current) {
      prevMood.current = pet.mood;
      if (!muted) {
        setTimeout(() => sounds.playMoodSound(pet.mood), 200);
      }
    }
  }, [pet.mood, muted, sounds]);

  const handlePet = () => {
    const now = Date.now();
    clickTimestamps.current = [
      ...clickTimestamps.current.filter((t) => now - t < 2000),
      now,
    ];
    const rapidClick = clickTimestamps.current.length >= 5;

    if (rapidClick && !angryCooldown.current) {
      angryCooldown.current = true;
      triggerShake();
      showFloat("Stop it! \ud83d\ude21");
      play(sounds.playAngryHiss);
      updatePet((prev) => ({ ...prev, mood: "angry", lastInteraction: now }));
      setTimeout(() => {
        angryCooldown.current = false;
        clickTimestamps.current = [];
        updatePet((prev) => ({ ...prev, mood: computeMood(prev.energy, false) }));
      }, 3000);
      return;
    }

    if (angryCooldown.current) return;

    triggerBounce();
    showFloat("+5 love \u2665");
    play(sounds.playPurr);
    updatePet((prev) => {
      const energy = Math.min(100, prev.energy + 3);
      return { ...prev, energy, mood: computeMood(energy, false), lastInteraction: now };
    });
  };

  const handleFeed = () => {
    if (angryCooldown.current) return;
    triggerBounce();
    showFloat("+20 energy \ud83c\udf5a");
    play(sounds.playFeedChirp);
    updatePet((prev) => {
      const energy = Math.min(100, prev.energy + 20);
      return { ...prev, energy, mood: "happy", lastInteraction: Date.now() };
    });
    setTimeout(() => {
      updatePet((prev) => ({ ...prev, mood: computeMood(prev.energy, false) }));
    }, 4000);
  };

  const handleNameSave = () => {
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    setEditingName(false);
    updatePet((prev) => ({ ...prev, name: trimmed }));
  };

  useEffect(() => {
    const interval = setInterval(() => {
      updatePet((prev) => {
        const timeSince = (Date.now() - prev.lastInteraction) / 1000;
        if (timeSince < 10) return prev;
        const drain = timeSince > 60 ? 3 : 1;
        const energy = Math.max(0, prev.energy - drain);
        return { ...prev, energy, mood: computeMood(energy, false) };
      });
    }, 5000);
    return () => clearInterval(interval);
  }, [updatePet]);

  const config = MOOD_CONFIG[pet.mood];
  const energyColor =
    pet.energy > 65 ? "bg-green-400" : pet.energy > 35 ? "bg-yellow-400" : "bg-red-400";

  return (
    <div
      className={`min-h-screen bg-gradient-to-br ${config.bg} transition-all duration-1000 flex flex-col items-center justify-center p-4`}
    >
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center relative mb-1">
          <h1 className="text-4xl font-bold text-gray-800 drop-shadow-sm">Mood Pet</h1>
          <button
            onClick={() => setMuted((m) => !m)}
            className="absolute right-0 w-9 h-9 rounded-full flex items-center justify-center bg-white/70 hover:bg-white/90 border border-white/60 shadow-sm transition-all text-lg"
            title={muted ? "Unmute sounds" : "Mute sounds"}
          >
            {muted ? "🔇" : "🔊"}
          </button>
        </div>
        <p className="text-center text-sm text-gray-500 mb-6">Your little virtual companion</p>

        <div
          className={`rounded-3xl shadow-xl p-6 backdrop-blur-sm ${config.cardBg} border border-white/60 relative overflow-hidden`}
        >
          <div className="flex items-center justify-center gap-2 mb-3">
            {editingName ? (
              <div className="flex gap-2 items-center">
                <input
                  autoFocus
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleNameSave()}
                  className="border border-gray-300 rounded-xl px-3 py-1 text-lg font-semibold text-gray-800 outline-none focus:ring-2 focus:ring-pink-300 w-36 text-center bg-white/80"
                  maxLength={20}
                />
                <button
                  onClick={handleNameSave}
                  className="text-sm px-2 py-1 rounded-lg bg-pink-400 text-white font-medium hover:bg-pink-500 transition-colors"
                >
                  Save
                </button>
              </div>
            ) : (
              <button
                onClick={() => { setNameInput(pet.name); setEditingName(true); }}
                className="text-xl font-bold text-gray-800 hover:text-pink-500 transition-colors border-b-2 border-dashed border-gray-300 hover:border-pink-400 px-2"
                title="Click to rename"
              >
                {pet.name}
              </button>
            )}
          </div>

          <div className="relative flex justify-center items-center mb-4">
            {floatText && (
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-10 animate-bounce text-sm font-bold text-gray-700 bg-white/90 px-3 py-1 rounded-full shadow-md whitespace-nowrap">
                {floatText}
              </div>
            )}
            <div
              className={`
                w-48 h-48 rounded-full overflow-hidden border-4 border-white shadow-lg cursor-pointer select-none
                transition-transform duration-300
                ${bounce ? "scale-110" : "scale-100"}
                ${shake ? "animate-[wiggle_0.5s_ease-in-out]" : ""}
              `}
              onClick={handlePet}
              title="Click to pet!"
            >
              <img
                src={config.image}
                alt={`Pet is ${config.label}`}
                className="w-full h-full object-cover transition-opacity duration-500"
                draggable={false}
              />
            </div>
          </div>

          <div className="text-center mb-5">
            <span className={`inline-block px-4 py-1 rounded-full text-sm font-bold text-white ${config.accent} shadow-sm`}>
              {config.label}
            </span>
            <p className="mt-1 text-gray-600 text-sm">
              <span className="font-semibold text-gray-800">{pet.name}</span>{" "}
              {config.description}
            </p>
          </div>

          <div className="mb-5">
            <div className="flex justify-between text-xs text-gray-500 mb-1 font-medium">
              <span>Energy</span>
              <span>{pet.energy}%</span>
            </div>
            <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${energyColor}`}
                style={{ width: `${pet.energy}%` }}
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handlePet}
              className="flex-1 py-3 rounded-2xl font-bold text-white bg-pink-400 hover:bg-pink-500 active:scale-95 transition-all duration-150 shadow-md text-base"
            >
              Pet Me
            </button>
            <button
              onClick={handleFeed}
              className="flex-1 py-3 rounded-2xl font-bold text-white bg-orange-400 hover:bg-orange-500 active:scale-95 transition-all duration-150 shadow-md text-base"
            >
              Feed Me
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-4">
          Tap the cat or use the buttons to interact!
        </p>
      </div>

      <style>{`
        @keyframes wiggle {
          0%, 100% { transform: rotate(0deg); }
          20% { transform: rotate(-8deg); }
          40% { transform: rotate(8deg); }
          60% { transform: rotate(-5deg); }
          80% { transform: rotate(5deg); }
        }
      `}</style>
    </div>
  );
}
