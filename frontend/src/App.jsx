import { Navigate, Route, Routes } from "react-router";
import HomePage from "./pages/HomePage";
import JoinPage from "./pages/JoinPage";
import RoomPage from "./pages/RoomPage";

const App = () => (
  <Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/join-room" element={<JoinPage />} />
    <Route path="/room" element={<RoomPage />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default App;
