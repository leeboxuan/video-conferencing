import { JSX, useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import io from "socket.io-client";
import Peer, { MediaConnection } from "peerjs";
import {
  FaMicrophone,
  FaMicrophoneSlash,
  FaVideo,
  FaVideoSlash,
  FaDesktop,
} from "react-icons/fa";

const SERVER_URL = "http://localhost:5000";

type RemoteUser = {
  id: string;
  stream: MediaStream;
  micMuted: boolean;
  videoOff: boolean;
};

export default function VideoRoomPage() {
  const { roomId } = useParams<{ roomId: string }>();
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const [remoteUsers, setRemoteUsers] = useState<RemoteUser[]>([]);
  const socketRef = useRef<any>(null);
  const peersRef = useRef<{ [id: string]: MediaConnection }>({});

  const [micMuted, setMicMuted] = useState(false);
  const [videoOff, setVideoOff] = useState(false);
  const localStreamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    socketRef.current = io(SERVER_URL);

    navigator.mediaDevices
      .getUserMedia({ video: true, audio: true })
      .then((stream) => {
        localStreamRef.current = stream;

        if (localVideoRef.current) localVideoRef.current.srcObject = stream;

        const peer = new Peer({ host: "/", port: 9000 });

        peer.on("open", (id) => {
          socketRef.current.emit("join-room", roomId, id);
        });

        peer.on("call", (call) => {
          call.answer(stream);
          call.on("stream", (remoteStream) => {
            setRemoteUsers((prev) => [
              ...prev,
              {
                id: call.peer,
                stream: remoteStream,
                micMuted: false,
                videoOff: false,
              },
            ]);
          });
        });

        socketRef.current.on("user-connected", (userId: string) => {
          const call = peer.call(userId, stream);
          call.on("stream", (remoteStream) => {
            setRemoteUsers((prev) => [
              ...prev,
              {
                id: userId,
                stream: remoteStream,
                micMuted: false,
                videoOff: false,
              },
            ]);
          });
          peersRef.current[userId] = call;
        });

        socketRef.current.on("user-disconnected", (userId: string) => {
          if (peersRef.current[userId]) {
            peersRef.current[userId].close();
            delete peersRef.current[userId];
            setRemoteUsers((prev) => prev.filter((u) => u.id !== userId));
          }
        });
      })
      .catch((err) => console.error("Failed to get media:", err));

    return () => socketRef.current.disconnect();
  }, [roomId]);

  const [fullscreenStream, setFullscreenStream] = useState<MediaStream | null>(
    null
  );
  const handleVideoClick = (stream: MediaStream) => {
    if (fullscreenStream === stream) {
      setFullscreenStream(null); // toggle off
    } else {
      setFullscreenStream(stream); // set as fullscreen
    }
  };
  const toggleMic = () => {
    if (!localStreamRef.current) return;
    localStreamRef.current.getAudioTracks().forEach((track) => {
      track.enabled = !track.enabled;
    });
    setMicMuted(!micMuted);
  };

  const toggleVideo = () => {
    if (!localStreamRef.current || !localVideoRef.current) return;

    localStreamRef.current.getVideoTracks().forEach((track) => {
      track.enabled = !track.enabled; // enable/disable track
    });

    setVideoOff(!videoOff);

    // re-assign the stream to the video element
    localVideoRef.current.srcObject = localStreamRef.current;
  };

  const shareScreen = async () => {
    try {
      const screenStream = await (
        navigator.mediaDevices as any
      ).getDisplayMedia({ video: true });
      if (localVideoRef.current) localVideoRef.current.srcObject = screenStream;
      // TODO: replace stream in PeerJS calls for everyone
    } catch (err) {
      console.error("Screen share failed:", err);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="flex items-center justify-between p-4 border-b border-gray-700">
        <h2 className="text-xl font-semibold">Room ID: {roomId}</h2>
        <button
          onClick={() => (window.location.href = "/")}
          className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-xl font-semibold"
        >
          Leave
        </button>
      </header>

      {/* Video Grid */}
      <main className="flex-1 grid grid-cols-2 md:grid-cols-3 gap-2 p-4 overflow-auto">
        {/* Local Video */}
        <div className="relative bg-gray-800 rounded-2xl overflow-hidden">
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover ${
              videoOff ? "opacity-40" : ""
            }`}
          />
          {videoOff && (
            <div className="absolute inset-0 flex items-center justify-center text-white text-xl">
              Video Off
            </div>
          )}
          <div className="absolute bottom-2 left-2 flex items-center gap-2">
            <p className="bg-black/60 px-2 py-1 rounded-md text-sm">You</p>
            {micMuted && <FaMicrophoneSlash className="text-red-500" />}
          </div>
        </div>

        {/* Remote Videos */}
        {remoteUsers.map((user) => (
          <div
            key={user.id}
            className="relative bg-gray-800 rounded-2xl overflow-hidden"
          >
            {user.videoOff ? (
              <div className="w-full h-full flex items-center justify-center bg-gray-900 text-white text-xl">
                Video Off
              </div>
            ) : (
              <video
                autoPlay
                playsInline
                ref={(video) => {
                  if (video) video.srcObject = user.stream;
                }}
                className="w-full h-full object-cover"
              />
            )}
            <div className="absolute bottom-2 left-2 flex items-center gap-2">
              <p className="bg-black/60 px-2 py-1 rounded-md text-sm">
                {user.id}
              </p>
              {user.micMuted && <FaMicrophoneSlash className="text-red-500" />}
            </div>
          </div>
        ))}
      </main>

      {/* Controls */}
      <footer className="flex justify-center gap-4 p-4 border-t border-gray-700">
        <button
          onClick={toggleMic}
          className={`flex items-center gap-2 px-4 py-2 rounded-full font-semibold transition-colors ${
            micMuted
              ? "bg-red-600 hover:bg-red-700"
              : "bg-green-500 hover:bg-green-600"
          }`}
        >
          {micMuted ? <FaMicrophoneSlash /> : <FaMicrophone />}
          {micMuted ? "Unmute" : "Mute"}
        </button>

        <button
          onClick={toggleVideo}
          className={`flex items-center gap-2 px-4 py-2 rounded-full font-semibold transition-colors ${
            videoOff
              ? "bg-red-600 hover:bg-red-700"
              : "bg-green-500 hover:bg-green-600"
          }`}
        >
          {videoOff ? <FaVideoSlash /> : <FaVideo />}
          {videoOff ? "Start Video" : "Stop Video"}
        </button>

        <button
          onClick={shareScreen}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500 hover:bg-blue-600 font-semibold transition-colors"
        >
          <FaDesktop />
          Share Screen
        </button>
      </footer>
    </div>
  );
}
