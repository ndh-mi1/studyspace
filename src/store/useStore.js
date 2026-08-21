import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { backgrounds } from '../data/backgrounds';
import { methods } from '../data/methods';
import { sounds } from '../data/sounds';

// Trả về ngày hiện tại dạng string "2024-01-15" để làm key
const todayKey = () => new Date().toISOString().slice(0, 10);

export const useStore = create(
  persist(
    (set, get) => ({
      // ── Note State ─────────────────────────────────────────────────────
      noteContent: '',
      noteUpdatedAt: Date.now(),
      setNoteContent: (content) => set({ noteContent: content, noteUpdatedAt: Date.now() }),

      // Checklist items: [{ id, text, done }]
      checklistItems: [],
      addChecklistItem: (text) => set((state) => ({
        checklistItems: [
          ...state.checklistItems,
          { id: Date.now().toString(), text, done: false, updated_at: Date.now() }
        ]
      })),
      toggleChecklistItem: (id) => set((state) => ({
        checklistItems: state.checklistItems.map(item =>
          item.id === id ? { ...item, done: !item.done, updated_at: Date.now() } : item
        )
      })),
      deleteChecklistItem: (id) => set((state) => ({
        checklistItems: state.checklistItems.filter(item => item.id !== id)
      })),
      updateChecklistItem: (id, text) => set((state) => ({
        checklistItems: state.checklistItems.map(item =>
          item.id === id ? { ...item, text, updated_at: Date.now() } : item
        )
      })),
      reorderChecklistItems: (items) => set({ checklistItems: items }),
      clearChecklist: () => set({ checklistItems: [] }),

      // ── Background State ────────────────────────────────────────────────
      activeBackgroundId: backgrounds[0].id,
      setActiveBackgroundId: (id) => set({ activeBackgroundId: id }),
      bgVolume: 100,
      setBgVolume: (vol) => set({ bgVolume: vol }),

      // ── Music State (nhạc nền) ──────────────────────────────────────────
      musicVolume: 50,
      setMusicVolume: (vol) => set({ musicVolume: vol }),
      activeMusicId: sounds[0].id,
      setActiveMusicId: (id) => set({ activeMusicId: id }),
      isMusicPlaying: false,
      setIsMusicPlaying: (isPlaying) => set({ isMusicPlaying: isPlaying }),

      // Custom music uploads: [{ id, name, icon, url, filePath }]
      customMusicTracks: [],
      addCustomMusicTrack: (track) => set((state) => ({
        customMusicTracks: [...state.customMusicTracks, track],
      })),
      deleteCustomMusicTrack: (id) => set((state) => ({
        customMusicTracks: state.customMusicTracks.filter((t) => t.id !== id),
        activeMusicId: state.activeMusicId === id ? sounds[0].id : state.activeMusicId,
        playlists: (state.playlists || []).map((pl) => ({
          ...pl,
          trackIds: (pl.trackIds || []).filter((tid) => tid !== id),
        })),
      })),

      // Playlists: [{ id, name, trackIds: string[] }]
      playlists: [],
      activePlaylistId: null,
      setActivePlaylistId: (id) => set({ activePlaylistId: id }),
      musicShuffle: true,
      setMusicShuffle: (v) => set({ musicShuffle: !!v }),
      lastPlayedTrackId: null,
      setLastPlayedTrackId: (id) => set({ lastPlayedTrackId: id }),
      addPlaylist: (name, trackIds = []) => set((state) => ({
        playlists: [
          ...state.playlists,
          {
            id: crypto.randomUUID(),
            name: (name || 'Playlist').slice(0, 32),
            trackIds: trackIds || [],
          },
        ],
      })),
      updatePlaylistTracks: (id, trackIds) => set((state) => ({
        playlists: state.playlists.map((pl) =>
          pl.id === id ? { ...pl, trackIds } : pl
        ),
      })),
      deletePlaylist: (id) => set((state) => ({
        playlists: state.playlists.filter((pl) => pl.id !== id),
        activePlaylistId: state.activePlaylistId === id ? null : state.activePlaylistId,
      })),
      toggleTrackInPlaylist: (playlistId, trackId) => set((state) => ({
        playlists: state.playlists.map((pl) => {
          if (pl.id !== playlistId) return pl
          const has = pl.trackIds.includes(trackId)
          return {
            ...pl,
            trackIds: has
              ? pl.trackIds.filter((t) => t !== trackId)
              : [...pl.trackIds, trackId],
          }
        }),
      })),

      // ── Method State ────────────────────────────────────────────────────
      activeMethodId: methods[0].id,
      setActiveMethodId: (id) => set({ activeMethodId: id }),
      isTimerVisible: true,
      setIsTimerVisible: (visible) => set({ isTimerVisible: visible }),

      // Custom methods tạo bởi user: [{ id, name, workMinutes, breakMinutes, longBreakMinutes, rounds, type, icon }]
      customMethods: [],
      addCustomMethod: (method) => set((state) => ({
        customMethods: [
          ...state.customMethods,
          { ...method, id: crypto.randomUUID(), type: 'timer', icon: '⚙️' }
        ]
      })),
      deleteCustomMethod: (id) => set((state) => ({
        customMethods: state.customMethods.filter(m => m.id !== id),
        activeMethodId: state.activeMethodId === id ? methods[0].id : state.activeMethodId,
      })),

      // ── Custom Backgrounds ──────────────────────────────────────────────
      customBackgrounds: [],
      addCustomBackground: (bg) => set((state) => ({
        customBackgrounds: [
          ...state.customBackgrounds,
          bg
        ]
      })),
      deleteCustomBackground: (id) => set((state) => ({
        customBackgrounds: state.customBackgrounds.filter(b => b.id !== id),
        activeBackgroundId: state.activeBackgroundId === id ? backgrounds[0].id : state.activeBackgroundId,
      })),

      // ── Focus Time Tracking (theo ngày) ────────────────────────────────
      dailyFocusTime: {},
      addFocusTime: (seconds) => {
        const key = todayKey();
        set((state) => ({
          dailyFocusTime: {
            ...state.dailyFocusTime,
            [key]: (state.dailyFocusTime[key] || 0) + seconds,
          }
        }));
      },
      getTodayFocusTime: () => {
        const key = todayKey();
        return get().dailyFocusTime[key] || 0;
      },

      // ── Daily Pomodoro goal (F5) ───────────────────────────────────────
      dailyPomodoroGoal: 4,
      setDailyPomodoroGoal: (n) => set({
        dailyPomodoroGoal: Math.max(1, Math.min(20, parseInt(n, 10) || 4)),
      }),
      // { 'YYYY-MM-DD': count }
      dailyPomodoroCount: {},
      incrementTodayPomodoro: () => {
        const key = todayKey();
        set((state) => ({
          dailyPomodoroCount: {
            ...state.dailyPomodoroCount,
            [key]: (state.dailyPomodoroCount[key] || 0) + 1,
          },
        }));
      },
      getTodayPomodoroCount: () => {
        const key = todayKey();
        return get().dailyPomodoroCount[key] || 0;
      },

      // ── UX / onboarding ────────────────────────────────────────────────
      hasSeenSpaceTips: false,
      setHasSeenSpaceTips: (v) => set({ hasSeenSpaceTips: !!v }),
      uiSoundEnabled: true,
      setUiSoundEnabled: (v) => set({ uiSoundEnabled: !!v }),
    }),
    {
      name: 'studyspace-storage',
      partialize: (state) => ({
        noteContent: state.noteContent,
        noteUpdatedAt: state.noteUpdatedAt,
        checklistItems: state.checklistItems,
        activeBackgroundId: state.activeBackgroundId,
        bgVolume: state.bgVolume,
        musicVolume: state.musicVolume,
        activeMusicId: state.activeMusicId,
        activeMethodId: state.activeMethodId,
        isTimerVisible: state.isTimerVisible,
        customMethods: state.customMethods,
        customBackgrounds: state.customBackgrounds,
        customMusicTracks: state.customMusicTracks,
        playlists: state.playlists,
        activePlaylistId: state.activePlaylistId,
        musicShuffle: state.musicShuffle,
        dailyFocusTime: state.dailyFocusTime,
        dailyPomodoroGoal: state.dailyPomodoroGoal,
        dailyPomodoroCount: state.dailyPomodoroCount,
        hasSeenSpaceTips: state.hasSeenSpaceTips,
        uiSoundEnabled: state.uiSoundEnabled,
      }),
    }
  )
);
