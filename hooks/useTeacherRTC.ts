"use client";

// Teacher side: captures canvas stream, sends offer to each student who joins.

import { useEffect, useRef, useState } from "react";
import {
  createPeerConnection,
  joinChannel,
  sendSignal,
  type SignalMessage,
} from "@/lib/webrtc";
import type { RealtimeChannel } from "@supabase/supabase-js";

export interface Student {
  id: string;
  name: string;
  pc: RTCPeerConnection;
}

export function useTeacherRTC(roomCode: string, stream: MediaStream | null) {
  const channelRef = useRef<RealtimeChannel | null>(null);
  const peersRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const [students, setStudents] = useState<{ id: string; name: string }[]>([]);
  const teacherId = useRef(`teacher-${Math.random().toString(36).slice(2)}`);

  useEffect(() => {
    if (!stream) return;

    const channel = joinChannel(roomCode);
    channelRef.current = channel;

    channel
      .on("broadcast", { event: "signal" }, async ({ payload }) => {
        const msg = payload as SignalMessage;

        if (msg.type === "join") {
          await handleJoin(msg.from, msg.name, channel, stream);
        } else if (msg.type === "leave") {
          peersRef.current.get(msg.from)?.close();
          peersRef.current.delete(msg.from);
          setStudents((prev) => prev.filter((s) => s.id !== msg.from));
        } else if (msg.type === "answer" && msg.to === teacherId.current) {
          const pc = peersRef.current.get(msg.from);
          if (pc && pc.signalingState === "have-local-offer") {
            await pc.setRemoteDescription(msg.sdp);
          }
        } else if (msg.type === "ice" && msg.to === teacherId.current) {
          const pc = peersRef.current.get(msg.from);
          if (pc) await pc.addIceCandidate(msg.candidate).catch(() => {});
        }
      })
      .subscribe();

    return () => {
      channel.unsubscribe();
      peersRef.current.forEach((pc) => pc.close());
      peersRef.current.clear();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomCode, stream]);

  async function handleJoin(
    studentId: string,
    name: string,
    channel: RealtimeChannel,
    stream: MediaStream
  ) {
    const pc = createPeerConnection();
    peersRef.current.set(studentId, pc);
    setStudents((prev) =>
      prev.find((s) => s.id === studentId) ? prev : [...prev, { id: studentId, name }]
    );

    // Add all tracks from canvas stream
    stream.getTracks().forEach((t) => pc.addTrack(t, stream));

    pc.onicecandidate = ({ candidate }) => {
      if (candidate) {
        sendSignal(channel, {
          type: "ice",
          from: teacherId.current,
          to: studentId,
          candidate: candidate.toJSON(),
        });
      }
    };

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    await sendSignal(channel, {
      type: "offer",
      from: teacherId.current,
      to: studentId,
      sdp: offer,
    });
  }

  return { students, teacherId: teacherId.current };
}
