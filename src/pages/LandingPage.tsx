import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";

export default function LandingPage() {
  const [roomCode, setRoomCode] = useState("");
  const navigate = useNavigate();

  const createRoom = () => navigate(`/room/${uuidv4()}`);
  const joinRoom = () => roomCode.trim() && navigate(`/room/${roomCode}`);

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white">
      <h1 className="text-4xl font-bold mb-6">why are we here 💬</h1>

      <div className="bg-gray-800 p-6 rounded-2xl shadow-lg flex flex-col gap-4 w-80">
        <button
          onClick={createRoom}
          className="bg-blue-500 hover:bg-blue-600 rounded-xl py-2 font-semibold"
        >
          Create New Room
        </button>

        <div className="flex gap-2">
          <input
            className="flex-1 px-3 py-2 rounded-xl bg-gray-700 text-white"
            placeholder="Enter room code"
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value)}
          />
          <button
            onClick={joinRoom}
            className="bg-green-500 hover:bg-green-600 px-4 rounded-xl font-semibold"
          >
            Join
          </button>
        </div>
      </div>
    </div>
  );
}
