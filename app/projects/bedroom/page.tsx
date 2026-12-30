import type { Metadata } from "next";
import Link from "next/link";
import ProjectVideo from "../../../components/ProjectVideo";

const title = "My new bedroom in 3D";
const description = "A 3D version of my new bedroom, for trying furniture before I buy it";
const shareImage = "/projects/bedroom-share.jpg";

// Add the X post or the app here when there is one, and it shows up under the text:
// { label: "Post on X", href: "https://x.com/..." },
const links: { label: string; href: string }[] = [];

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title,
    description,
    images: [{ url: shareImage, width: 1200, height: 630, alt: title }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [shareImage],
  },
};

export default function BedroomPage() {
  return (
    <div className="post-page project-page">
      <header>
        <h1>{title}</h1>
      </header>
      <ProjectVideo
        src="/projects/bedroom.mp4"
        srcSmall="/projects/bedroom-720p.mp4"
        poster="/projects/bedroom-poster.webp"
        width={1920}
        height={1080}
        label="Screen recording of the 3D bedroom: furniture goes in, then a bookcase and a lamp, then the view moves inside the room and switches from day to night. No sound."
      />
      <div className="prose">
        <p>
          I’m moving to a new apartment in NYC and wanted to plan out my
          bedroom. I gave Opus 5.6 a video of the empty room, the floor plan
          with dimensions and my IKEA receipts. It built the room in 3D with my
          existing furniture, and now I can try new pieces before I buy them.
        </p>
        <p>
          You can move furniture around, add new pieces with real prices, step
          inside the room and switch between day and night.
        </p>
        <p>
          The first simple version took about 12 minutes. It was then redesigned
          over about a week. Several agents each designed their own version, and
          the best parts were kept.
        </p>
        {links.length > 0 && (
          <p className="project-links">
            {links.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </p>
        )}
      </div>
      <Link className="back-link" href="/#projects">← Back to projects</Link>
    </div>
  );
}
