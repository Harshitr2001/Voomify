import { useState } from "react";
import sendIcon from "../../assets/send.svg";
import { MAX_MESSAGE_LENGTH } from "../../utils/chatMessage";

/** onSend may return a promise; if it fails, the text stays in the input. */
const MessageForm = ({ label, onSend, disabled = false }) => {
  const [text, setText] = useState("");
  const [error, setError] = useState(null);
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const content = text.trim();
    if (!content || isSending) return;

    setError(null);
    setIsSending(true);
    try {
      await onSend(content);
      setText("");
    } catch (sendError) {
      setError(sendError.message);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <form className="message-form" onSubmit={handleSubmit}>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="message-form__row">
        <input
          className="input"
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-label={label}
          placeholder="Type your message…"
          maxLength={MAX_MESSAGE_LENGTH}
          autoComplete="off"
          disabled={disabled}
        />
        <button
          className="message-form__send"
          type="submit"
          aria-label="Send message"
          disabled={disabled || !text.trim()}
        >
          <img src={sendIcon} alt="" width="18" height="18" />
        </button>
      </div>
    </form>
  );
};

export default MessageForm;
