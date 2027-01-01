import twilio from "twilio";

const TOKEN_TTL_SECONDS = 24 * 60 * 60;
const CACHE_MS = 60 * 60 * 1000;

const createTwilioToken = ({ accountSid, authToken }) =>
  twilio(accountSid, authToken, { timeout: 5000 }).tokens.create({
    ttl: TOKEN_TTL_SECONDS,
  });

/**
 * Returns a function giving the ICE servers for a new participant: STUN always,
 * plus Twilio TURN when keys are set. One Twilio token is shared for an hour.
 */
export const createIceServerProvider = (
  { stunUrls, twilio: credentials },
  createToken = createTwilioToken
) => {
  const stunServers = stunUrls.map((urls) => ({ urls }));
  let cached = null;

  return async () => {
    if (!credentials) return stunServers;

    if (!cached || Date.now() > cached.refreshAt) {
      try {
        const token = await createToken(credentials);
        cached = {
          refreshAt: Date.now() + CACHE_MS,
          // `url` is a deprecated duplicate of `urls` in Twilio's answer.
          servers: token.iceServers.map(({ urls, username, credential }) => ({
            urls,
            username,
            credential,
          })),
        };
      } catch (error) {
        console.error(`Twilio TURN is unavailable, using STUN only: ${error.message}`);
        return stunServers;
      }
    }
    return [...stunServers, ...cached.servers];
  };
};
