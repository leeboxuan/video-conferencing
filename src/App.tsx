import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import VideoRoomPage from "./pages/VideoRoomPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing page to create or join rooms */}
        <Route path="/" element={<LandingPage />} />

        {/* Video room page */}
        <Route path="/room/:roomId" element={<VideoRoomPage />} />
        <Route path="*" element={<h1 className="text-center mt-20 text-white">Page not found</h1>} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
