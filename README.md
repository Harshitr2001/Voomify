# Voomify

Video meetings in the browser for up to four people. Host a meeting, share the link, and talk, chat or share your
screen. No account and no database: a meeting exists for as long as somebody is in it.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2-764ABC?logo=redux&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![WebRTC](https://img.shields.io/badge/WebRTC-simple--peer-333333?logo=webrtc&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4-010101?logo=socketdotio&logoColor=white)

Demo video of the original version: https://www.youtube.com/watch?v=JtW5GU3VK_I&t=6s

![A meeting with four people, private chat on the left and group chat on the right](screenshots/meeting.png)

## Features

- Host a meeting, or join one with its ID or invite link
- Video and audio between up to four people; a fifth person is told the meeting is full
- Audio-only mode
- Turn the microphone and camera on and off
- Screen sharing, also visible to people who join while it is running
- Group chat, and private chat with one participant with an unread count
- Click a video to enlarge it
- Automatic rejoin after a short network drop

## Screenshots

| Home | Join |
| --- | --- |
| ![Home page](screenshots/home.png) | ![Join form](screenshots/join.png) |

| Meeting on a phone | Group chat | Private chat |
| --- | --- | --- |
| ![Meeting on a phone](screenshots/meeting-mobile.png) | ![Group chat on a phone](screenshots/chat-mobile.png) | ![Private chat on a phone](screenshots/private-chat-mobile.png) |

The people in the screenshots are drawn test videos used in place of a camera.

## Tech stack

React 19, Redux Toolkit, React Router and plain CSS, built with Vite. simple-peer handles WebRTC in the browser. The
server is Node.js with Express 5 and Socket.IO; Twilio's TURN relay is optional.

## How it works

```
Browser A  <---- video, audio, group chat (WebRTC) ---->  Browser B
    \                                                       /
     `---- join/leave, WebRTC signals, private chat -------'
                     Node server (Socket.IO)
```

- Every browser connects directly to every other one, so the server never sees video, audio or group chat.
- The server keeps the list of meetings in memory. It enforces the size limit and passes signals and private messages
  on only when both people are in the same meeting.

```
backend/
  src/
    server.js         starts the app
    config.js         reads and checks the environment
    createServer.js   wires HTTP and sockets together
    app.js            HTTP routes
    signalling.js     socket events
    roomRegistry.js   meetings, members and their rules
    iceServers.js     STUN and Twilio TURN
  test/
frontend/
  src/
    pages/            Home, Join, Room
    components/room/  parts of the meeting screen
    services/         meeting session, peer connections, media streams, HTTP calls
    store/            Redux slices: meeting and chat
    utils/            invite links, chat messages, device errors
  test/
```

## Run it locally

You need Git, Node.js 20.19 or newer (check with `node --version`) and a current browser. No account, key or database
is needed, so there is nothing to seed and no login.

1. Get the code

   ```bash
   git clone https://github.com/Harshitr2001/Voomify.git
   cd Voomify
   ```

2. Start the server on http://localhost:4141

   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm run dev
   ```

3. In a second terminal, from the `Voomify` folder, start the web app

   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```

4. Open http://localhost:4142, choose **Host a meeting** and allow the camera and microphone. Use **Copy link** and open
   the link in a second browser window to join your own meeting.

Browsers allow camera access only on `localhost` or HTTPS. To test from another device, serve both parts over HTTPS
and set `CLIENT_ORIGIN` and `VITE_SERVER_URL` to those addresses.

## Environment variables

| File | Name | Needed | Meaning |
| --- | --- | --- | --- |
| backend | `NODE_ENV` | no | `development` or `production` |
| backend | `PORT` | no | Server port, default 4141 |
| backend | `CLIENT_ORIGIN` | in production | Web app address(es) allowed to connect, comma separated |
| backend | `STUN_URLS` | no | STUN server(s), comma separated; empty means none |
| backend | `TWILIO_ACCOUNT_SID`, `TWILIO_ACCOUNT_AUTH_TOKEN` | no | Turns on Twilio's TURN relay; set both or neither |
| frontend | `VITE_SERVER_URL` | yes | Address of the backend; read when the app is built |

## Scripts

| Command | backend | frontend |
| --- | --- | --- |
| `npm run dev` | server with reload | Vite dev server |
| `npm start` | server | |
| `npm run build` | | production build in `dist/` |
| `npm run preview` | | serve the build on port 4142 |
| `npm run lint` | ESLint | ESLint |
| `npm test` | meeting rules, access checks, settings | invite links, chat message parsing |

The web app uses client-side routes, so a static host must answer unknown paths with `index.html`.

## Known limits

- Without a TURN relay, people behind strict firewalls or some mobile networks cannot connect to each other.
- Meetings live in the memory of one server process. Restarting it ends them, and it cannot be scaled to several
  processes without a shared store.
- Anyone who has the meeting ID can join; there is no waiting room or password.
- Group chat is sent to the people connected at that moment; later joiners do not see earlier messages.
- Screen sharing is not available in phone browsers.
