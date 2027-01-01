/** An expected problem whose message is safe to show to the user. */
export class MeetingError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}
