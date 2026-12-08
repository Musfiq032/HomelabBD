// src/hooks/useSocket.ts
import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";

export function useSocket(namespace = "/") {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    // only connect in the browser
    if (typeof window === "undefined") return;

    // initialize
    socketRef.current = io(process.env.NEXT_PUBLIC_SOCKET_URL as string, {
      path: "/socket.io", // if custom path is used in backend
      transports: ["websocket"], // recommended for production
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  return socketRef.current;
}
