"use client";

import { useState, useEffect, useRef, useCallback } from "react";

interface AudioMeterState {
  decibel: number;
  isListening: boolean;
  error: string | null;
}

export function useAudioMeter() {
  const [state, setState] = useState<AudioMeterState>({
    decibel: 0,
    isListening: false,
    error: null,
  });

  // Audio Context refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const requestRef = useRef<number | null>(null);

  const stopListening = useCallback(() => {
    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
      requestRef.current = null;
    }

    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }

    if (analyserRef.current) {
      analyserRef.current.disconnect();
      analyserRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    setState((prev) => ({ ...prev, isListening: false, decibel: 0 }));
  }, []);

  const startListening = useCallback(async () => {
    try {
      if (state.isListening) return;

      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioContextClass = (window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext) as typeof AudioContext;
      const audioContext = new AudioContextClass();
      audioContextRef.current = audioContext;

      const analyser = audioContext.createAnalyser();
      analyserRef.current = analyser;
      analyser.fftSize = 2048;

      const source = audioContext.createMediaStreamSource(stream);
      sourceRef.current = source;
      source.connect(analyser);

      // Buffer for data
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Float32Array(bufferLength);

      const updateDecibel = () => {
        if (!analyserRef.current) return;

        analyserRef.current.getFloatTimeDomainData(dataArray);

        // Calculate RMS (Root Mean Square)
        let sumSquares = 0;
        for (let i = 0; i < bufferLength; i++) {
          sumSquares += dataArray[i] * dataArray[i];
        }
        const rms = Math.sqrt(sumSquares / bufferLength);

        // Calculate dB
        // Reference value calculation
        let db = 20 * Math.log10(rms);
        // Avoid -Infinity
        if (!isFinite(db)) db = -100;

        // Offset to simulate SPL (approximate calibration)
        const calibratedDb = Math.max(0, db + 100);

        setState((prev) => ({
          ...prev,
          decibel: calibratedDb,
          isListening: true,
          error: null,
        }));

        requestRef.current = requestAnimationFrame(updateDecibel);
      };

      updateDecibel();
    } catch (err) {
      console.error("Error accessing microphone:", err);
      setState((prev) => ({
        ...prev,
        isListening: false,
        error: "마이크 접근 권한이 필요합니다. 설정에서 권한을 허용해주세요.",
      }));
    }
  }, [state.isListening]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  return {
    ...state,
    startListening,
    stopListening,
  };
}
