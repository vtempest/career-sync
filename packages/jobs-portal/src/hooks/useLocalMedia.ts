import { useCallback, useEffect, useRef, useState } from "react";

export interface UseLocalMediaOptions {
  audio?: boolean;
  video?: boolean;
  autoStart?: boolean;
}

export interface UseLocalMediaResult {
  stream: MediaStream | null;
  error: string | null;
  cameraOn: boolean;
  micOn: boolean;
  starting: boolean;
  start: () => Promise<void>;
  stop: () => void;
  toggleCamera: () => void;
  toggleMic: () => void;
}

export function useLocalMedia(
  options: UseLocalMediaOptions = {},
): UseLocalMediaResult {
  const { audio = true, video = true, autoStart = false } = options;
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cameraOn, setCameraOn] = useState(video);
  const [micOn, setMicOn] = useState(audio);
  const [starting, setStarting] = useState(false);
  const streamRef = useRef<MediaStream | null>(null);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setStream(null);
  }, []);

  const start = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setError("Camera/mic are not available in this environment.");
      return;
    }

    setStarting(true);
    setError(null);
    try {
      stop();
      const next = await navigator.mediaDevices.getUserMedia({
        audio,
        video: video
          ? {
              facingMode: "user",
              width: { ideal: 1280 },
              height: { ideal: 720 },
            }
          : false,
      });
      streamRef.current = next;
      setStream(next);
      setCameraOn(video);
      setMicOn(audio);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to access camera or microphone.",
      );
    } finally {
      setStarting(false);
    }
  }, [audio, stop, video]);

  const toggleCamera = useCallback(() => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setCameraOn(track.enabled);
  }, []);

  const toggleMic = useCallback(() => {
    const track = streamRef.current?.getAudioTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setMicOn(track.enabled);
  }, []);

  useEffect(() => {
    if (autoStart) {
      void start();
    }
    return () => {
      stop();
    };
  }, [autoStart, start, stop]);

  return {
    stream,
    error,
    cameraOn,
    micOn,
    starting,
    start,
    stop,
    toggleCamera,
    toggleMic,
  };
}
