const splitList = (value = "") =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

/** Reads and validates every setting once, so a bad .env fails at startup. */
export const loadConfig = (env) => {
  const errors = [];
  const isProduction = env.NODE_ENV === "production";

  const port = Number(env.PORT || 4141);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    errors.push("PORT must be a number between 0 and 65535");
  }

  const clientOrigins = splitList(env.CLIENT_ORIGIN);
  if (clientOrigins.length === 0) {
    if (isProduction) errors.push("CLIENT_ORIGIN is required in production");
    else clientOrigins.push("http://localhost:4142");
  }

  const accountSid = env.TWILIO_ACCOUNT_SID;
  const authToken = env.TWILIO_ACCOUNT_AUTH_TOKEN;
  if (Boolean(accountSid) !== Boolean(authToken)) {
    errors.push(
      "Set both TWILIO_ACCOUNT_SID and TWILIO_ACCOUNT_AUTH_TOKEN, or neither"
    );
  }

  if (errors.length > 0) {
    throw new Error(`Invalid configuration:\n- ${errors.join("\n- ")}`);
  }

  return {
    isProduction,
    port,
    clientOrigins,
    stunUrls: splitList(env.STUN_URLS),
    twilio: accountSid ? { accountSid, authToken } : null,
  };
};
