"use client";

// Student side: sends join, waits for offer, replies with answer, receives stream.

import { useEffect, useRef, useState } from "react";
import {
  createPeerConnection,
  joinChannel,
  sendSignal,
  type SignalMessage,
} from "@/lib/webrtc";

export function useStudentRTC(roomCode: string, studentName: string) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState("");
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const studentId = useRef(`student-${Math.random().toString(36).slice(2)}`);

  useEffect(() => {
    if (!studentName || !roomCode) return;

    const channel = joinChannel(roomCode);

    channel
      .on("broadcast", { event: "signal" }, async ({ payload }) => {
        const msg = payload as SignalMessage;
        const myId = studentId.current;

        if (msg.type === "offer" && msg.to === myId) {
          const pc = createPeerConnection();
          pcRef.current = pc;

          pc.ontrack = (e) => {
            setStream(e.streams[0] ?? null);
            setConnected(true);
          };

          pc.onicecandidate = ({ candidate }) => {
            if (candidate) {
              sendSignal(channel, {
                type: "ice",
                from: myId,
                to: msg.from,
                candidate: candidate.toJSON(),
              });
            }
          };

          await pc.setRemoteDescription(msg.sdp);
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          await sendSignal(channel, {
            type: "answer",
            from: myId,
            to: msg.from,
            sdp: answer,
          });
        } else if (msg.type === "ice" && msg.to === myId) {
          await pcRef.current?.addIceCandidate(msg.candidate).catch(() => {});
        }
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          // Tell teacher we're here
          await sendSignal(channel, {
            type: "join",
            from: studentId.current,
            name: studentName,
          });
        } else if (status === "CHANNEL_ERROR") {
          setError("Ошибка соединения с комнатой");
        }
      });

    return () => {
      sendSignal(channel, { type: "leave", from: studentId.current });
      channel.unsubscribe();
      pcRef.current?.close();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomCode, studentName]);

  return { stream, connected, error, studentId: studentId.current };
}
