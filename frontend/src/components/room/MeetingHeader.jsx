import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { selectMeeting } from "../../store/meetingSlice";
import { buildInviteLink } from "../../utils/meetingLink";

const CopyButton = ({ label, text }) => {
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!result) return undefined;
    const timer = setTimeout(() => setResult(null), 2000);
    return () => clearTimeout(timer);
  }, [result]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setResult("Copied");
    } catch {
      setResult("Copy failed");
    }
  };

  return (
    <button className="button button--small" type="button" onClick={copy}>
      <span aria-live="polite">{result ?? label}</span>
    </button>
  );
};

const MeetingHeader = () => {
  const { roomId, status } = useSelector(selectMeeting);

  return (
    <header className="room-header">
      <h1 className="room-header__title">Voomify</h1>
      <p className="room-header__id" title={roomId}>
        ID: {roomId}
      </p>
      <CopyButton label="Copy ID" text={roomId} />
      <CopyButton
        label="Copy link"
        text={buildInviteLink(window.location.origin, roomId)}
      />
      {status === "reconnecting" && (
        <p className="room-header__warning" role="status">
          Connection lost. Reconnecting…
        </p>
      )}
    </header>
  );
};

export default MeetingHeader;
