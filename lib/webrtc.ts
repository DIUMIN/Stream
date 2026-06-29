// WebRTC signaling via Supabase Realtime broadcast
// Teacher broadcasts canvas stream; each student gets a P2P connection to teacher.

import { supabase } from "./supabase";
import type { RealtimeChannel } from "@supabase/supabase-js";

export type SignalMessage =
  | { type: "offer"; from: string; to: string; sdp: RTCSessionDescriptionInit }
  | { type: "answer"; from: string; to: string; sdp: RTCSessionDescriptionInit }
  | { type: "ice"; from: string; to: string; candidate: RTCIceCandidateInit }
  | { type: "join"; from: string; name: string }
  | { type: "leave"; from: string };

const ICE_SERVERS: RTCIceServer[] = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
];

export function createPeerConnection(): RTCPeerConnection {
  return new RTCPeerConnection({ iceServers: ICE_SERVERS });
}

export function joinChannel(roomCode: string): RealtimeChannel {
  return supabase.channel(`room:${roomCode}`, {
    config: { broadcast: { self: false } },
  });
}

export async function sendSignal(channel: RealtimeChannel, msg: SignalMessage) {
  await channel.send({ type: "broadcast", event: "signal", payload: msg });
}
