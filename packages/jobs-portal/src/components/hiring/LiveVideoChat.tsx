import { useEffect } from "react";
import { Mic, MicOff, PhoneOff, UserPlus, Video, VideoOff } from "lucide-react";
import type { VideoChatSession } from "../../types";
import { cn } from "../../lib/utils";
import { useLocalMedia } from "../../hooks/useLocalMedia";
import { useVideoChat } from "../../hooks/useVideoChat";
import { Button } from "../ui/button";
import { VideoTile } from "./VideoTile";

export interface LiveVideoChatProps {
  session: VideoChatSession;
  localName?: string;
  className?: string;
  autoStartMedia?: boolean;
  /** When true, simulates a remote peer joining after a short delay. */
  simulateRemote?: boolean;
  onEnd?: (session: VideoChatSession) => void;
  onChange?: (session: VideoChatSession) => void;
}

export function LiveVideoChat({
  session: initial,
  localName = "You",
  className,
  autoStartMedia = true,
  simulateRemote = true,
  onEnd,
  onChange,
}: LiveVideoChatProps) {
  const {
    session,
    remoteConnected,
    setStatus,
    connectRemote,
    endCall,
  } = useVideoChat(initial);
  const media = useLocalMedia({ autoStart: autoStartMedia });

  const remote =
    session.participants.find((participant) => participant.role !== "recruiter") ??
    session.participants[0];

  useEffect(() => {
    onChange?.(session);
  }, [onChange, session]);

  useEffect(() => {
    if (!simulateRemote || session.status === "ended" || remoteConnected) return;
    const timer = window.setTimeout(() => {
      connectRemote();
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [connectRemote, remoteConnected, session.status, simulateRemote]);

  return (
    <div className={cn("jl-root jl-hiring", className)}>
      <div className="jl-live-chat">
        <header className="jl-hiring-header">
          <div>
            <p className="jl-eyebrow">Live video chat</p>
            <h2>{session.title}</h2>
            <p>
              {session.jobTitle ? `${session.jobTitle} · ` : ""}
              {session.participants.map((p) => p.name).join(" · ")}
            </p>
          </div>
          <div className="jl-hiring-status">
            <span className={cn("jl-badge", `jl-video-${session.status}`)}>
              {session.status}
            </span>
            {session.joinCode ? (
              <span className="jl-badge jl-badge-muted">Code {session.joinCode}</span>
            ) : null}
          </div>
        </header>

        <div className="jl-live-grid">
          <VideoTile
            stream={media.stream}
            label={localName}
            mirror
            muted
            className="jl-live-local"
          />
          <VideoTile
            label={remote?.name ?? "Waiting for guest"}
            placeholder={remoteConnected ? (remote?.name.slice(0, 1) ?? "R") : "…"}
            className={cn(
              "jl-live-remote",
              remoteConnected && "jl-live-remote-connected",
            )}
          />
        </div>

        {media.error ? <div className="jl-error">{media.error}</div> : null}

        <div className="jl-media-controls jl-live-controls">
          {!media.stream ? (
            <Button
              onClick={() => {
                void media.start();
                setStatus("waiting");
              }}
              disabled={media.starting}
            >
              {media.starting ? "Connecting…" : "Join with camera"}
            </Button>
          ) : (
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={media.toggleMic}
                aria-pressed={media.micOn}
              >
                {media.micOn ? <Mic /> : <MicOff />}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={media.toggleCamera}
                aria-pressed={media.cameraOn}
              >
                {media.cameraOn ? <Video /> : <VideoOff />}
              </Button>
            </>
          )}

          {!remoteConnected && session.status !== "ended" ? (
            <Button variant="outline" size="sm" onClick={connectRemote}>
              <UserPlus />
              Admit guest
            </Button>
          ) : null}

          {session.status !== "ended" ? (
            <Button
              variant="destructive"
              size="sm"
              onClick={() => {
                const ended = endCall();
                media.stop();
                onEnd?.(ended);
              }}
            >
              <PhoneOff />
              End call
            </Button>
          ) : (
            <span className="jl-meta">Call ended</span>
          )}
        </div>
      </div>
    </div>
  );
}
