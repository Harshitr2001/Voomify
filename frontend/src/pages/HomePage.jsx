import { Link } from "react-router";

const HomePage = () => (
  <main className="page">
    <section className="card card--center">
      <img src="/favicon.svg" alt="" width="64" height="64" />
      <h1 className="card__title">Welcome to Voomify</h1>
      <p className="card__text">
        Video meetings for up to four people, with chat and screen sharing.
        No account needed.
      </p>
      <div className="stack">
        <Link className="button button--primary" to="/join-room">
          Join a meeting
        </Link>
        <Link className="button" to="/join-room?host=true">
          Host a meeting
        </Link>
      </div>
    </section>
  </main>
);

export default HomePage;
