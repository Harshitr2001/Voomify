import { useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate, useSearchParams } from "react-router";
import { getRoomStatus } from "../services/api";
import { meetingActions } from "../store/meetingSlice";
import { parseRoomId } from "../utils/meetingLink";

const MAX_NAME_LENGTH = 40;

/** Returns the reason the meeting cannot be joined, or null when it can. */
const findJoinProblem = async (roomId) => {
  if (!roomId) return "Enter a meeting ID or an invite link.";
  try {
    const { roomExists, full } = await getRoomStatus(roomId);
    if (!roomExists) return "Meeting not found. Check your meeting ID.";
    if (full) return "Meeting is full. Please try again later.";
    return null;
  } catch {
    return "Cannot reach the meeting server. Please try again.";
  }
};

const JoinPage = () => {
  const [searchParams] = useSearchParams();
  const isHost = searchParams.has("host");

  const [meeting, setMeeting] = useState(searchParams.get("room") ?? "");
  const [name, setName] = useState("");
  const [onlyAudio, setOnlyAudio] = useState(false);
  const [error, setError] = useState(null);
  const [isChecking, setIsChecking] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    const identity = name.trim();
    if (!identity) {
      setError("Enter your name.");
      return;
    }

    const roomId = isHost ? null : parseRoomId(meeting);
    if (!isHost) {
      setError(null);
      setIsChecking(true);
      const problem = await findJoinProblem(roomId);
      setIsChecking(false);
      if (problem) {
        setError(problem);
        return;
      }
    }

    dispatch(meetingActions.meetingPrepared({ identity, onlyAudio, roomId }));
    navigate("/room");
  };

  return (
    <main className="page">
      <form className="card" onSubmit={handleSubmit} noValidate>
        <h1 className="card__title">{isHost ? "Host meeting" : "Join meeting"}</h1>

        {!isHost && (
          <label className="field">
            Meeting ID or link
            <input
              className="input"
              value={meeting}
              onChange={(event) => setMeeting(event.target.value)}
              placeholder="Paste the ID or invite link"
              autoComplete="off"
            />
          </label>
        )}

        <label className="field">
          Your name
          <input
            className="input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Shown to the others"
            maxLength={MAX_NAME_LENGTH}
            autoComplete="name"
          />
        </label>

        <label className="checkbox">
          <input
            type="checkbox"
            checked={onlyAudio}
            onChange={(event) => setOnlyAudio(event.target.checked)}
          />
          Audio only
        </label>

        <p className="form-error" role="alert">
          {error}
        </p>

        <div className="button-row">
          <Link className="button" to="/">
            Cancel
          </Link>
          <button
            className="button button--primary"
            type="submit"
            disabled={isChecking}
          >
            {isHost ? "Host" : isChecking ? "Checking…" : "Join"}
          </button>
        </div>
      </form>
    </main>
  );
};

export default JoinPage;
