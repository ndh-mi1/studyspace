'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useStore } from '../store/useStore';
import { createClient } from '../lib/supabase/client';
import { playUiTick, playUiRoundClear, playUiPhaseEnd } from '../lib/uiSounds';
import { refreshStreakAndBadges } from '../lib/streaks';

export function useTimer(method) {
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState('work'); // 'work' | 'break' | 'longBreak'
  const [currentRound, setCurrentRound] = useState(1);
  const [waterReminder, setWaterReminder] = useState(false);

  const getInitialTime = useCallback(() => {
    return method.type === 'stopwatch' ? 0 : (method.workMinutes || 0) * 60;
  }, [method]);

  const [time, setTime] = useState(getInitialTime());

  const targetTimeRef = useRef(null);
  const intervalRef = useRef(null);
  const sessionFocusTimeRef = useRef(0);
  const nextWaterReminderRef = useRef(45 * 60); // 45 phút
  const stopwatchLoggedRef = useRef(false);
  const addFocusTime = useStore(state => state.addFocusTime);
  const incrementTodayPomodoro = useStore(state => state.incrementTodayPomodoro);
  const uiSoundEnabled = useStore(state => state.uiSoundEnabled);

  const clearWaterReminder = useCallback(() => setWaterReminder(false), []);

  const playNotification = useCallback(() => {
    if (useStore.getState().uiSoundEnabled) {
      playUiPhaseEnd();
    }
    try {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
      audio.volume = 0.35;
      audio.play().catch(() => {});
    } catch (e) {}
  }, []);

  const handlePhaseEnd = useCallback(() => {
    playNotification();

    if (mode === 'work') {
      if (useStore.getState().uiSoundEnabled) {
        playUiRoundClear();
      }

      if (method.type !== 'stopwatch') {
        incrementTodayPomodoro();
        const supabase = createClient();
        supabase.auth.getUser().then(({ data: { user } }) => {
          if (user) {
            supabase.from('focus_logs').insert({
              user_id: user.id,
              duration_minutes: parseInt(method.workMinutes || 25, 10)
            }).then((res) => {
              if (res.error) {
                console.error("Lỗi ghi log học tập:", res.error);
              } else {
                refreshStreakAndBadges(supabase, user.id).catch(() => {});
              }
            }).catch(err => {
              console.error("Lỗi Promise ghi log:", err);
            });
          }
        });
      }

      const rounds = method.rounds || 4;
      const longBreakMinutes = method.longBreakMinutes || method.breakMinutes || 15;
      if (currentRound >= rounds) {
        setMode('longBreak');
        setTime(longBreakMinutes * 60);
        setCurrentRound(1);
      } else {
        setMode('break');
        setTime((method.breakMinutes || 5) * 60);
      }
    } else {
      setMode('work');
      setTime((method.workMinutes || 25) * 60);
      if (mode === 'break') {
        setCurrentRound(prev => prev + 1);
      }
    }
    setIsRunning(false);
    targetTimeRef.current = null;
  }, [mode, currentRound, method, playNotification, incrementTodayPomodoro]);

  const tick = useCallback(() => {
    const now = Date.now();

    setTime(prevTime => {
      if (method.type === 'stopwatch') {
        if (!targetTimeRef.current) {
          targetTimeRef.current = now - (prevTime * 1000);
        }
        const elapsed = Math.floor((now - targetTimeRef.current) / 1000);

        if (mode === 'work' && elapsed > prevTime) {
          const diff = elapsed - prevTime;
          addFocusTime(diff);
          sessionFocusTimeRef.current += diff;
          if (sessionFocusTimeRef.current >= nextWaterReminderRef.current) {
            setWaterReminder(true);
            nextWaterReminderRef.current += 45 * 60;
          }
        }
        return elapsed;
      } else {
        if (!targetTimeRef.current) {
          targetTimeRef.current = now + (prevTime * 1000);
        }
        const remaining = Math.max(0, Math.ceil((targetTimeRef.current - now) / 1000));

        if (mode === 'work' && prevTime > remaining) {
          const diff = prevTime - remaining;
          addFocusTime(diff);
          sessionFocusTimeRef.current += diff;
          if (sessionFocusTimeRef.current >= nextWaterReminderRef.current) {
            setWaterReminder(true);
            nextWaterReminderRef.current += 45 * 60;
          }
        }

        if (remaining <= 0) {
          setTimeout(() => handlePhaseEnd(), 0);
          return 0;
        }
        return remaining;
      }
    });
  }, [method.type, mode, handlePhaseEnd, addFocusTime]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(tick, 250);
    } else {
      clearInterval(intervalRef.current);
      targetTimeRef.current = null;
    }
    return () => {
      clearInterval(intervalRef.current);
    };
  }, [isRunning, tick]);

  const toggleTimer = () => {
    if (uiSoundEnabled) playUiTick();
    setIsRunning(prev => {
      if (!prev) {
        targetTimeRef.current = null;
      }
      return !prev;
    });
  };

  const resetTimer = useCallback(() => {
    setIsRunning(false);
    setMode('work');
    setCurrentRound(1);
    setTime(getInitialTime());
    targetTimeRef.current = null;
    stopwatchLoggedRef.current = false;
  }, [getInitialTime]);

  const MIN_STOPWATCH_MINUTES = 5;

  const endStopwatchSession = useCallback(async () => {
    if (method.type !== 'stopwatch') {
      return { ok: false, reason: 'not_stopwatch' };
    }
    if (stopwatchLoggedRef.current) {
      return { ok: false, reason: 'already_logged' };
    }

    const elapsed = time;
    const minutes = Math.floor(elapsed / 60);
    if (minutes < MIN_STOPWATCH_MINUTES) {
      return { ok: false, reason: 'too_short', seconds: elapsed, minutes };
    }

    stopwatchLoggedRef.current = true;
    setIsRunning(false);
    targetTimeRef.current = null;

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase.from('focus_logs').insert({
          user_id: user.id,
          duration_minutes: minutes,
        });
        if (error) {
          stopwatchLoggedRef.current = false;
          console.error('Stopwatch focus log:', error);
          return { ok: false, reason: 'db_error', message: error.message };
        }
        refreshStreakAndBadges(supabase, user.id).catch(() => {});
      }
    } catch (e) {
      stopwatchLoggedRef.current = false;
      return { ok: false, reason: 'db_error', message: e?.message };
    }

    if (useStore.getState().uiSoundEnabled) {
      playUiRoundClear();
    }

    setMode('work');
    setCurrentRound(1);
    setTime(0);
    stopwatchLoggedRef.current = false;
    return { ok: true, minutes };
  }, [method.type, time]);

  useEffect(() => {
    resetTimer();
  }, [method.id, resetTimer]);

  return {
    time,
    isRunning,
    mode,
    currentRound,
    toggleTimer,
    resetTimer,
    endStopwatchSession,
    waterReminder,
    clearWaterReminder,
  };
}
