import { useSelector } from "react-redux";
import { selectMeeting } from "../../store/meetingSlice";

/** Full page shown while connecting and when the meeting cannot start. */
const MeetingNotice = ({ onRetry, onLeave }) => {
  const { status, error } = useSelector(selectMeeting);

  if (status !== "failed") {
    return (
      <main className="page">
        <div className="card card--center" role="status">
          <span className="spinner" />
          <p className="card__text">
            Starting your meeting. Allow microphone and camera access if the
            browser asks.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      <div className="card card--center" role="alert">
        <h1 className="card__title">Could not connect</h1>
        <p className="card__text">{error}</p>
        <div className="button-row">
          <button className="button" type="button" onClick={onLeave}>
            Back to home
          </button>
          <button
            className="button button--primary"
            type="button"
            onClick={onRetry}
          >
            Try again
          </button>
        </div>
      </div>
    </main>
  );
};

export default MeetingNotice;
