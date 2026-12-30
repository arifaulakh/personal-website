import Link from "next/link";
import LivedStreet from "../components/LivedStreet";

export default function HomePage() {
  return (
    <>
      <section className="intro" id="about">
        <h1>Hi, I’m Arif.</h1>
        <div className="intro-copy">
          <p>
            I’m a software engineer at <a href="https://clasp.ai">Clasp</a>,
            based in New York and originally from Toronto.
          </p>
          <p>
            Before that, I worked at{" "}
            <a href="https://eng.comulate.com/">Comulate</a>,{" "}
            <a href="https://checkhq.com">Check</a>, OpenStore, and Microsoft,
            across insurance and payroll infrastructure, LLM applications for
            e-commerce, and front-end and infrastructure projects.
          </p>
          <p>
            I studied math, computer science, and history at the University of
            Toronto. These days, I’m interested in AI-enabled services, vertical
            software, and technology-enabled rollups.
          </p>
          <p>
            Outside of work, I enjoy running, travelling, reading about history,
            trying new restaurants, playing basketball, watching the NFL, and
            spending time with friends. I enjoy listening to{" "}
            <a href="https://podcasts.apple.com/ca/podcast/invest-like-the-best-with-patrick-oshaughnessy/id1154105909">
              Invest Like the Best
            </a>{" "}
            and <a href="https://www.acquired.fm/">Acquired</a>.
          </p>
        </div>
      </section>

      <section className="home-section" id="lived">
        <h2>Where I’ve lived</h2>
        <LivedStreet />
      </section>

      <section className="home-section" id="writing">
        <h2>Posts</h2>
        <div className="text-list">
          <Link href="/posts/where-do-coding-agents-struggle">
            Where do coding agents struggle?
          </Link>
          <Link href="/posts/what-does-good-technical-judgment-actually-look-like">
            What does good technical judgment actually look like?
          </Link>
          <Link href="/posts/reflections-2024">
            Reflecting on 2024 &amp; Looking Ahead to 2025
          </Link>
          <Link href="/posts/combining-interests">Combining Interests</Link>
        </div>
      </section>

      <section className="home-section projects-section" id="projects">
        <h2>Projects</h2>
        <div className="text-list">
          <div className="project-item">
            <a className="post-preview" href="https://x.com/arifaulakh/status/2138120534567354512">
              <span>
                Bedroom Planner <span className="external" aria-hidden="true">↗</span>
              </span>
              <span className="meta">My new room in 3D, built from an apartment tour, floor plan and IKEA receipts</span>
            </a>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="project-preview" src="/projects/bedroom.webp" alt="" width={1264} height={632} loading="lazy" decoding="async" />
          </div>
          <div className="project-item">
            <a className="post-preview" href="https://running.aaulakh.com">
              <span>
                Running Wrapped <span className="external" aria-hidden="true">↗</span>
              </span>
              <span className="meta">Every run I’ve done, mapped across Toronto, New York, and San Francisco</span>
            </a>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="project-preview" src="/projects/running-wrapped.webp" alt="" width={1264} height={632} loading="lazy" decoding="async" />
          </div>
        </div>
      </section>

    </>
  );
}
