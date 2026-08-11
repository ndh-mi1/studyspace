'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useStore } from '../store/useStore';
import { createClient } from '../lib/supabase/client';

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
  const addFocusTime = useStore(state => state.addFocusTime);

  const clearWaterReminder = useCallback(() => setWaterReminder(false), []);

  const playNotification = useCallback(() => {
    try {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
      audio.volume = 0.5;
      audio.play().catch(() => {});
    } catch (e) {}
  }, []);

  const handlePhaseEnd = useCallback(() => {
    playNotification();

    if (mode === 'work') {
      // Ghi log lên Supabase
      if (method.type !== 'stopwatch') {
        const supabase = createClient();
        supabase.auth.getUser().then(({ data: { user } }) => {
          if (user) {
            supabase.from('focus_logs').insert({
              user_id: user.id,
              duration_minutes: parseInt(method.workMinutes || 25, 10)
            }).then((res) => {
              console.log("Supabase Insert Response:", res);
              if (res.error) {
                console.error("Lỗi ghi log học tập (chi tiết):", {
                  message: res.error.message,
                  details: res.error.details,
                  hint: res.error.hint,
                  code: res.error.code,
                  full: res.error
                });
              } else {
                console.log("Ghi log học tập thành công!");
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
  }, [mode, currentRound, method, playNotification]);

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
            console.log("💧 KÍCH HOẠT NHẮC NƯỚC (Stopwatch)!");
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
            console.log("💧 KÍCH HOẠT NHẮC NƯỚC (Timer)!");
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
  }, [getInitialTime]);

  const skipPhase = () => {
    if (method.type === 'stopwatch') return;
    handlePhaseEnd();
  };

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
    skipPhase,
    waterReminder,
    clearWaterReminder,
  };
}
