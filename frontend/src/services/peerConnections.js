// The prebuilt bundle already includes the Node polyfills simple-peer needs.
import Peer from "simple-peer/simplepeer.min.js";

/**
 * One WebRTC connection per other participant. Everybody sends the same local
 * stream; its video track can be swapped for a screen track and back.
 */
export class PeerConnections {
  #peers = new Map();
  #stream;
  #videoTrack; // the track being sent now: camera or screen
  #handlers;
  iceServers = [];

  /** handlers: onSignal, onStream, onData, onStateChange; each gets the id first */
  constructor(stream, handlers) {
    this.#stream = stream;
    this.#videoTrack = stream.getVideoTracks()[0];
    this.#handlers = handlers;
  }

  open(id, { initiator }) {
    const peer = new Peer({
      initiator,
      stream: this.#stream,
      config: { iceServers: this.iceServers },
    });
    this.#peers.set(id, peer);

    const [cameraTrack] = this.#stream.getVideoTracks();
    if (this.#videoTrack !== cameraTrack) {
      peer.replaceTrack(cameraTrack, this.#videoTrack, this.#stream);
    }

    const { onSignal, onStream, onData, onStateChange } = this.#handlers;
    peer.on("signal", (signal) => onSignal(id, signal));
    peer.on("stream", (stream) => onStream(id, stream));
    peer.on("data", (data) => onData(id, data));
    peer.on("connect", () => onStateChange(id, "connected"));
    peer.on("error", (error) => console.warn("Peer connection:", error.message));
    peer.on("close", () => {
      // False when this side closed it on purpose or already replaced it.
      if (this.#peers.get(id) !== peer) return;
      this.#peers.delete(id);
      onStateChange(id, "failed");
    });
  }

  signal(id, signal) {
    this.#peers.get(id)?.signal(signal);
  }

  close(id) {
    const peer = this.#peers.get(id);
    this.#peers.delete(id);
    peer?.destroy();
  }

  closeAll() {
    [...this.#peers.keys()].forEach((id) => this.close(id));
  }

  broadcast(data) {
    for (const peer of this.#peers.values()) {
      if (peer.connected) peer.send(data);
    }
  }

  sendVideoTrack(track) {
    for (const peer of this.#peers.values()) {
      peer.replaceTrack(this.#videoTrack, track, this.#stream);
    }
    this.#videoTrack = track;
  }
}
