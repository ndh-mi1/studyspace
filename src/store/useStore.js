import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { backgrounds } from '../data/backgrounds';
import { methods } from '../data/methods';
import { sounds } from '../data/sounds';

export const useStore = create(
  persist(
    (set, get) => ({
      // Note State
      noteContent: '',
      setNoteContent: (content) => set({ noteContent: content }),

      // Background State
      activeBackgroundId: backgrounds[0].id,
      setActiveBackgroundId: (id) => set({ activeBackgroundId: id }),
      bgVolume: 100,
      setBgVolume: (vol) => set({ bgVolume: vol }),

      // Music State
      musicVolume: 50,
      setMusicVolume: (vol) => set({ musicVolume: vol }),
      activeMusicId: sounds[0].id,
      setActiveMusicId: (id) => set({ activeMusicId: id }),
      isMusicPlaying: false,
      setIsMusicPlaying: (isPlaying) => set({ isMusicPlaying: isPlaying }),

      // Method State
      activeMethodId: methods[0].id,
      setActiveMethodId: (id) => set({ activeMethodId: id }),
      isTimerVisible: true,
      setIsTimerVisible: (visible) => set({ isTimerVisible: visible }),

      // Total Focus Time (for stats later)
      totalFocusTime: 0,
      addFocusTime: (seconds) => set((state) => ({ totalFocusTime: state.totalFocusTime + seconds })),

      // Audio Mixer State
      audioMasterVolume: 1.0,
      setAudioMasterVolume: (volume) => set({ audioMasterVolume: volume }),
      
      audioVolumes: {}, // { [soundId]: volume }
      audioPlaying: {}, // { [soundId]: boolean }
      
      setAudioVolume: (id, volume) => set((state) => ({
        audioVolumes: { ...state.audioVolumes, [id]: volume }
      })),
      
      toggleAudio: (id) => set((state) => {
        const isPlaying = !state.audioPlaying[id];
        // Ensure volume has a default if not set
        const currentVolume = state.audioVolumes[id];
        const newVolumes = { ...state.audioVolumes };
        if (currentVolume === undefined) {
          const soundDef = sounds.find(s => s.id === id);
          if (soundDef) {
            newVolumes[id] = soundDef.volume;
          }
        }
        
        return {
          audioPlaying: { ...state.audioPlaying, [id]: isPlaying },
          audioVolumes: newVolumes
        };
      })
    }),
    {
      name: 'studyspace-storage', // key in localStorage
    }
  )
);
