const MESSAGES = {
  NotAllowedError:
    "Voomify needs permission to use your microphone and camera. Allow access in the browser and try again.",
  NotFoundError:
    "No camera or microphone was found. Connect one, or join with audio only.",
  NotReadableError:
    "Your camera or microphone is being used by another app. Close it and try again.",
};

export const describeMediaError = (error) =>
  MESSAGES[error.name] ?? "Could not start your camera or microphone.";
