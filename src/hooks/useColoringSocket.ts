import { useEffect, useRef, useState, useCallback } from "react";

export type Side = "left" | "right";

export type ColoringEvent = {
  type: "fill" | "stroke" | "eraser" | "reset";
  side?: Side;
  x?: number;
  y?: number;
  color?: string;
  size?: number;
  points?: { x: number; y: number }[];
};

type SocketStatus =
  | "connecting"
  | "connected"
  | "waiting"
  | "matched"
  | "closed";

type UseColoringSocketArgs = {
  url: string;
  onRemoteEvent: (event: ColoringEvent) => void;
  onPartnerLeft?: () => void;
};

export function useColoringSocket({
  url,
  onRemoteEvent,
  onPartnerLeft,
}: UseColoringSocketArgs) {
  const socketRef = useRef<WebSocket | null>(null);

  const onRemoteEventRef = useRef(onRemoteEvent);
  const onPartnerLeftRef = useRef(onPartnerLeft);

  onRemoteEventRef.current = onRemoteEvent;
  onPartnerLeftRef.current = onPartnerLeft;

  const [status, setStatus] =
    useState<SocketStatus>("connecting");

  const [side, setSide] =
    useState<Side | null>(null);

  const [imageId, setImageId] =
    useState<string | null>(null);

  const [partnerPresent, setPartnerPresent] =
    useState(false);

  useEffect(() => {
    if (!url) {
      console.warn(
        "useColoringSocket: no URL provided."
      );

      setStatus("closed");
      return;
    }

    const socket = new WebSocket(url);

    socketRef.current = socket;

    socket.onopen = () => {
      setStatus("connected");
    };

    socket.onmessage = (event) => {
      let data: any;

      try {
        data = JSON.parse(event.data);
      } catch {
        return;
      }

      switch (data.type) {
        case "connected": {
          setStatus("connected");
          break;
        }

        case "waiting": {
          setStatus("waiting");

          setSide(null);
          setImageId(null);
          setPartnerPresent(false);

          break;
        }

        case "matched": {
          /*
           * IMPORTANT:
           * The server must send:
           *
           * {
           *   type: "matched",
           *   side: "left",
           *   image_id: "a1"
           * }
           */

          if (
            data.side !== "left" &&
            data.side !== "right"
          ) {
            console.error(
              "Matched message missing valid side:",
              data
            );

            return;
          }

          if (typeof data.image_id !== "string") {
            console.error(
              "Matched message missing image_id:",
              data
            );

            return;
          }

          setSide(data.side);
          setImageId(data.image_id);

          setStatus("matched");
          setPartnerPresent(true);

          break;
        }

        case "partner_left": {
          /*
           * Completely reset the match.
           * The user goes back to the waiting screen.
           */

          setStatus("waiting");
          setSide(null);
          setImageId(null);
          setPartnerPresent(false);

          onPartnerLeftRef.current?.();

          break;
        }

        case "fill":
        case "stroke":
        case "eraser":
        case "reset": {
          onRemoteEventRef.current(
            data as ColoringEvent
          );

          break;
        }

        default:
          break;
      }
    };

    socket.onclose = () => {
      setStatus("closed");
      setSide(null);
      setImageId(null);
      setPartnerPresent(false);
    };

    socket.onerror = () => {
      setStatus("closed");
    };

    return () => {
      socket.close();
    };
  }, [url]);

  const sendEvent = useCallback(
    (event: ColoringEvent) => {
      const socket = socketRef.current;

      if (
        !socket ||
        socket.readyState !== WebSocket.OPEN
      ) {
        return;
      }

      socket.send(JSON.stringify(event));
    },
    []
  );

  const leaveRoom = useCallback(() => {
    const socket = socketRef.current;

    if (
      !socket ||
      socket.readyState !== WebSocket.OPEN
    ) {
      return;
    }

    socket.send(
      JSON.stringify({
        type: "leave",
      })
    );
  }, []);

  return {
    status,
    side,
    imageId,
    partnerPresent,
    sendEvent,
    leaveRoom,
  };
}
