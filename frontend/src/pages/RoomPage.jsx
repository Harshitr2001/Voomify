import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useNavigate } from "react-router";
import ChatPanel from "../components/room/ChatPanel";
import MeetingControls from "../components/room/MeetingControls";
import MeetingHeader from "../components/room/MeetingHeader";
import MeetingNotice from "../components/room/MeetingNotice";
import ParticipantsPanel from "../components/room/ParticipantsPanel";
import VideoGrid from "../components/room/VideoGrid";
import { startMeeting, stopMeeting } from "../services/meetingSession";
import { meetingActions, selectMeeting } from "../store/meetingSlice";
import "../styles/room.css";

const RoomPage = () => {
  const { identity, status } = useSelector(selectMeeting);
  // Small screens show one side panel at a time, over the video.
  const [openPanel, setOpenPanel] = useState(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isPrepared = Boolean(identity);

  useEffect(() => {
    if (!isPrepared) return undefined;
    startMeeting();
    return stopMeeting;
  }, [isPrepared]);

  if (!isPrepared) return <Navigate to="/" replace />;

  const leave = () => {
    navigate("/", { replace: true });
    dispatch(meetingActions.meetingLeft());
  };

  if (status !== "connected" && status !== "reconnecting") {
    return <MeetingNotice onRetry={startMeeting} onLeave={leave} />;
  }

  const togglePanel = (panel) =>
    setOpenPanel((current) => (current === panel ? null : panel));
  const closePanel = () => setOpenPanel(null);

  return (
    <div className="room">
      <ParticipantsPanel
        isOpen={openPanel === "participants"}
        onClose={closePanel}
      />
      <main className="room__stage">
        <MeetingHeader />
        <VideoGrid />
        <MeetingControls
          openPanel={openPanel}
          onTogglePanel={togglePanel}
          onLeave={leave}
        />
      </main>
      <ChatPanel isOpen={openPanel === "chat"} onClose={closePanel} />
    </div>
  );
};

export default RoomPage;
