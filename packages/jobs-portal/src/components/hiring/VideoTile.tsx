import { useEffect, useRef } from "react";
import { cn } from "../../lib/utils";

export interface VideoTileProps {
  stream?: MediaStream | null;
  label: string;
  muted?: boolean;
  placeholder?: string;
  className?: string;
  mirror?: boolean;
}

export function VideoTile({
  stream,
  label,
  muted = true,
  placeholder,
  className,
  mirror = false,
}: VideoTileProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.srcObject = stream ?? null;
  }, [stream]);

  return (
    <div className={cn("jl-video-tile", className)}>
      {stream ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={muted}
          className={cn("jl-video-el", mirror && "jl-video-mirror")}
        />
      ) : (
        <div className="jl-video-placeholder">
          <span>{placeholder ?? label.slice(0, 1).toUpperCase()}</span>
        </div>
      )}
      <div className="jl-video-label">{label}</div>
    </div>
  );
}
