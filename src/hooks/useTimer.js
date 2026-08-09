'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useStore } from '../store/useStore';

export function useTimer(method) {
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState('work'); // 'work' | 'break' | 'longBreak'
  const [currentRound, setCurrentRound] = useState(1);
  
  const getInitialTime = useCallback(() => {
    return method.type === 'stopwatch' ? 0 : method.workMinutes * 60;
  }, [method]);
  
  const [time, setTime] = useState(getInitialTime());
  
  const targetTimeRef = useRef(null);
  const intervalRef = useRef(null);
  const addFocusTime = useStore(state => state.addFocusTime);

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
      if (currentRound >= method.rounds) {
        setMode('longBreak');
        setTime(method.longBreakMinutes * 60);
        setCurrentRound(1);
      } else {
        setMode('break');
        setTime(method.breakMinutes * 60);
      }
    } else {
      setMode('work');
      setTime(method.workMinutes * 60);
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
          addFocusTime(elapsed - prevTime);
        }
        return elapsed;
      } else {
        if (!targetTimeRef.current) {
          targetTimeRef.current = now + (prevTime * 1000);
        }
        const remaining = Math.max(0, Math.ceil((targetTimeRef.current - now) / 1000));
        
        if (mode === 'work' && prevTime > remaining) {
          addFocusTime(prevTime - remaining);
        }
        
        if (remaining <= 0) {
          // Use setTimeout to avoid updating state of another component while rendering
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
        targetTimeRef.current = null; // force recalculation on resume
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
    skipPhase
  };
}
