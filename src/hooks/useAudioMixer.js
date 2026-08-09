'use client';
import { useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import { sounds } from '../data/sounds';

export function useAudioMixer() {
  const masterVolume = useStore(state => state.audioMasterVolume);
  const setMasterVolume = useStore(state => state.setAudioMasterVolume);
  const volumes = useStore(state => state.audioVolumes);
  const playing = useStore(state => state.audioPlaying);
  const setAudioVolume = useStore(state => state.setAudioVolume);
  const toggleAudio = useStore(state => state.toggleAudio);

  // Web Audio API context and nodes
  const audioCtxRef = useRef(null);
  const gainNodesRef = useRef({});
  const sourceNodesRef = useRef({});
  const audioBuffersRef = useRef({});

  // Initialize AudioContext on first user interaction
  useEffect(() => {
    const initAudioContext = () => {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
    };
    window.addEventListener('click', initAudioContext, { once: true });
    return () => window.removeEventListener('click', initAudioContext);
  }, []);

  // Sync volumes
  useEffect(() => {
    Object.keys(gainNodesRef.current).forEach(id => {
      const gainNode = gainNodesRef.current[id];
      if (gainNode && audioCtxRef.current) {
        const localVol = volumes[id] ?? sounds.find(s => s.id === id)?.volume ?? 0.5;
        // Smooth transition
        gainNode.gain.setTargetAtTime(localVol * masterVolume, audioCtxRef.current.currentTime, 0.1);
      }
    });
  }, [masterVolume, volumes]);

  const loadAudioBuffer = async (id, url) => {
    if (audioBuffersRef.current[id]) return audioBuffersRef.current[id];
    
    try {
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await audioCtxRef.current.decodeAudioData(arrayBuffer);
      audioBuffersRef.current[id] = audioBuffer;
      return audioBuffer;
    } catch (error) {
      console.error(`Failed to load audio ${id}:`, error);
      return null;
    }
  };

  const toggleSound = async (soundId) => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    const soundData = sounds.find(s => s.id === soundId);
    if (!soundData) return;

    // We toggle state in Zustand FIRST for UI responsiveness
    toggleAudio(soundId);
    // The actual playing state boolean is computed based on what it WAS before toggling
    const isNowPlaying = !playing[soundId];

    if (!isNowPlaying) {
      // Stop
      const source = sourceNodesRef.current[soundId];
      if (source) {
        // Fade out slightly to avoid click
        const gainNode = gainNodesRef.current[soundId];
        if (gainNode) {
          gainNode.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.05);
          setTimeout(() => {
            try { source.stop(); } catch(e){}
            source.disconnect();
          }, 100);
        } else {
           try { source.stop(); } catch(e){}
        }
      }
    } else {
      // Play
      const buffer = await loadAudioBuffer(soundId, soundData.url);
      if (!buffer) return;

      // Create nodes
      const source = audioCtxRef.current.createBufferSource();
      const gainNode = audioCtxRef.current.createGain();

      source.buffer = buffer;
      source.loop = true; // Gapless looping via Web Audio API

      const localVol = volumes[soundId] ?? soundData.volume;
      gainNode.gain.value = localVol * masterVolume;

      source.connect(gainNode);
      gainNode.connect(audioCtxRef.current.destination);

      source.start(0);

      sourceNodesRef.current[soundId] = source;
      gainNodesRef.current[soundId] = gainNode;
    }
  };

  const changeVolume = (soundId, value) => {
    setAudioVolume(soundId, value);
  };

  // Cleanup
  useEffect(() => {
    return () => {
      Object.values(sourceNodesRef.current).forEach(source => {
        try { source.stop(); source.disconnect(); } catch (e) {}
      });
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close();
      }
    };
  }, []);

  return {
    masterVolume,
    setMasterVolume,
    volumes,
    changeVolume,
    playing,
    toggleSound
  };
}
