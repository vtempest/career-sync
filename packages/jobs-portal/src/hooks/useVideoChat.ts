import { useCallback, useState } from "react";
import type { VideoChatSession, VideoChatStatus } from "../types";

export interface UseVideoChatResult {
  session: VideoChatSession;
  remoteConnected: boolean;
  setStatus: (status: VideoChatStatus) => void;
  connectRemote: () => void;
  disconnectRemote: () => void;
  endCall: () => VideoChatSession;
}

export function useVideoChat(initial: VideoChatSession): UseVideoChatResult {
  const [session, setSession] = useState(initial);
  const [remoteConnected, setRemoteConnected] = useState(
    initial.status === "live",
  );

  const setStatus = useCallback((status: VideoChatStatus) => {
    setSession((prev) => ({
      ...prev,
      status,
      startedAt:
        status === "live" && !prev.startedAt
          ? new Date().toISOString()
          : prev.startedAt,
      endedAt: status === "ended" ? new Date().toISOString() : prev.endedAt,
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const connectRemote = useCallback(() => {
    setRemoteConnected(true);
    setStatus("live");
  }, [setStatus]);

  const disconnectRemote = useCallback(() => {
    setRemoteConnected(false);
  }, []);

  const endCall = useCallback(() => {
    const ended: VideoChatSession = {
      ...session,
      status: "ended",
      endedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setRemoteConnected(false);
    setSession(ended);
    return ended;
  }, [session]);

  return {
    session,
    remoteConnected,
    setStatus,
    connectRemote,
    disconnectRemote,
    endCall,
  };
}
