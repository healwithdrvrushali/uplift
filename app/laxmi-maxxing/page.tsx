"use client";

import { useEffect, useState } from "react";
import styles from "./laxmi-maxxing.module.css";
import {
  DEFAULT_PROGRAM_DATES,
  formatDayMonth,
  type ProgramDates,
} from "@/lib/program-date-utils";

const cn = (...names: string[]) => names.map((name) => styles[name] ?? "").join(" ");

const RZP_LINK = "https://rzp.io/rzp/UJ6zBZAg";

const TESTIMONIAL_VIDEO_LINKS = [
  "TESTIMONIAL_VIDEO_URL_1",
  "TESTIMONIAL_VIDEO_URL_2",
];

const INCLUSIONS = [
  {
    num: "01",
    title: "Live sessions",
    description: "Join guided live sessions to reset your money mindset.",
  },
  {
    num: "02",
    title: "Replay on request",
    description: "Miss a session? Get the replay during that 21-days duration.",
  },
  {
    num: "03",
    title: "Gratitude treasure box",
    description: "A curated set of gratitude practices to keep you anchored.",
  },
  {
    num: "04",
    title: "Strong grateful community",
    description: "Grow alongside a supportive community of like-minded people.",
  },
];

export default function LaxmiMaxxingPage() {
  const year = new Date().getFullYear();
  const [dates, setDates] = useState<ProgramDates>(DEFAULT_PROGRAM_DATES.laxmiMaxxing);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/program-dates", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { laxmiMaxxing?: Partial<ProgramDates> } | null) => {
        if (cancelled || !data?.laxmiMaxxing) return;
        setDates({
          eventDate:
            data.laxmiMaxxing.eventDate || DEFAULT_PROGRAM_DATES.laxmiMaxxing.eventDate,
          registrationCloseDate:
            data.laxmiMaxxing.registrationCloseDate ||
            DEFAULT_PROGRAM_DATES.laxmiMaxxing.registrationCloseDate,
        });
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const batchStart = formatDayMonth(
    dates.eventDate || DEFAULT_PROGRAM_DATES.laxmiMaxxing.eventDate
  );
  const registrationClose = formatDayMonth(
    dates.registrationCloseDate || DEFAULT_PROGRAM_DATES.laxmiMaxxing.registrationCloseDate
  );
  const tickerText = `Upcoming batch starts on ${batchStart}`;

  const handleTestimonialClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    videoUrl: string
  ) => {
    if (videoUrl.startsWith("http")) return;
    event.preventDefault();
    alert("Add the actual testimonial video URL in the HTML before publishing.");
  };

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Playfair+Display:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />

      <div className={styles.page}>
        <div className={cn("ticker")} role="marquee" aria-label={tickerText}>
          <div className={cn("ticker-track")}>
            {[0, 1].map((groupIndex) => (
              <div
                className={cn("ticker-group")}
                key={groupIndex}
                aria-hidden={groupIndex === 1 ? true : undefined}
              >
                {[0, 1, 2, 3].map((itemIndex) => (
                  <span className={cn("ticker-item")} key={itemIndex}>
                    {tickerText}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className={cn("regNotice")}>
          Registration closes on <strong>{registrationClose}</strong>
        </div>

        <header className={cn("site-head")} id="top">
          <a className={cn("brand-lockup")} href="#top" aria-label="Laxmi Maxxing — back to top">
            <img
              className={cn("brand-logo")}
              src="/logo_lm.png"
              alt="Laxmi Maxxing"
              width={486}
              height={405}
            />
          </a>
          <div className={cn("topbar")}>A 21-day gratitude & money mindset journey</div>
        </header>

        <section className={cn("hero")} aria-labelledby="hero-title">
          <div className={cn("wrap", "hero-grid")}>
            <div className={cn("hero-copy")}>
              <div className={cn("eyebrow")}> A new relationship with abundance begins here</div>
              <h1 className={cn("brand-gold")} id="hero-title">
                <span>LAXMI</span>
                <span>MAXXING</span>
              </h1>
              <div className={cn("hero-sub")}>
                What if your money story needs a new beginning?
              </div>
              <p className={cn("hero-desc")}>
                I&apos;m inviting you to 21 days of gratitude, reflection and money-mindset
                practices so you can make room for abundance in more areas of your life.
              </p>
              <a
                className={cn("btn")}
                href={RZP_LINK}
                target="_blank"
                rel="noopener noreferrer"
              >
                I&apos;M READY TO BEGIN <span aria-hidden="true">→</span>
              </a>
              <div className={cn("hero-meta")}>
                21 DAYS · GRATITUDE · MONEY MINDSET RESET
              </div>
            </div>
          </div>
        </section>

        <div className={cn("promise")}>
          <div className={cn("wrap", "promise-inner")}>
            <span>21-day guided experience</span>
            <span>Simple daily practices</span>
            <span>A more intentional money mindset</span>
          </div>
        </div>

        <main>
          <section className={cn("section", "learn")}>
            <div className={cn("wrap")}>
              <div className={cn("section-head")}>
                <div className={cn("eyebrow")}>A shift in how you think, feel and act</div>
                <h2>
                  What will you <span>take away?</span>
                </h2>
                <p>
                  Small shifts. A more expansive way of looking at your life, money and
                  possibilities.
                </p>
                <div className={cn("gold-rule")}></div>
              </div>
              <div className={cn("cards")}>
                <article className={cn("learn-card")}>
                  <div className={cn("num")}>01</div>
                  <h3>Notice the stories you tell yourself about money</h3>
                  <p>Recognise the beliefs and habits that may be shaping your choices.</p>
                </article>
                <article className={cn("learn-card")}>
                  <div className={cn("num")}>02</div>
                  <h3>Build a practice of gratitude</h3>
                  <p>
                    Learn to notice what is already working, without giving up on what you want
                    next.
                  </p>
                </article>
                <article className={cn("learn-card")}>
                  <div className={cn("num")}>03</div>
                  <h3>Make room for more meaningful relationships</h3>
                  <p>
                    Explore how your patterns around receiving, giving and self-worth show up in
                    relationships.
                  </p>
                </article>
                <article className={cn("learn-card")}>
                  <div className={cn("num")}>04</div>
                  <h3>Turn intention into aligned action</h3>
                  <p>Bring more clarity to the goals you want to move towards in everyday life.</p>
                </article>
              </div>
              <div className={cn("center-cta")}>
                <a
                  className={cn("btn")}
                  href={RZP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  SAVE MY PLACE <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </section>

          <section className={cn("wealth-story")}>
            <div className={cn("wrap", "wealth-story-grid")}>
              <div className={cn("wealth-story-image")}>
                <img
                  src="/indian-gold-wealth-still-life.png"
                  alt="Indian gold rupee coins, a Lakshmi medallion, brass kalash and Indian currency arranged on rich burgundy fabric"
                />
              </div>
              <div className={cn("wealth-story-copy")}>
                <div className={cn("eyebrow")}>Your relationship with money matters</div>
                <h2>
                  It is time to change the <span>money story</span> you keep repeating.
                </h2>
                <p>
                  Money is not just about what comes in. It is also about what you believe you
                  deserve, how you receive, how you use it and the choices you make every day.
                </p>
                <a
                  className={cn("btn")}
                  href={RZP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  EXPLORE THE 21-DAY RESET <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </section>

          <section className={cn("section", "life-areas")}>
            <div className={cn("wrap")}>
              <div className={cn("section-head")}>
                <div className={cn("eyebrow")}>Abundance is bigger than a bank balance</div>
                <h2>
                  Where are you making <span>room for Laxmi?</span>
                </h2>
                <p>Take a look at the areas of life where you are ready for a shift.</p>
                <div className={cn("gold-rule")}></div>
              </div>
              <div className={cn("lakshmi-visual")}>
                <img
                  src="/goddess-lakshmi.png"
                  alt="Goddess Lakshmi seated on a pink lotus, holding lotus flowers and blessing with a shower of gold coins"
                />
                <div>
                  <span className={cn("eyebrow")}>The spirit of abundance</span>
                  <p>Make room for prosperity in the way you think, choose, create and live.</p>
                </div>
              </div>
              <div className={cn("area-grid")}>
                <article className={cn("area")}>
                  <h3>Health</h3>
                  <p>Make space for energy, care and well-being.</p>
                </article>
                <article className={cn("area")}>
                  <h3>Wealth &amp; Business</h3>
                  <p>Rethink your relationship with money and growth.</p>
                </article>
                <article className={cn("area")}>
                  <h3>Relationships</h3>
                  <p>Make room for connection, trust and reciprocity.</p>
                </article>
                <article className={cn("area")}>
                  <h3>Career</h3>
                  <p>Give your ambitions the attention they deserve.</p>
                </article>
                <article className={cn("area")}>
                  <h3>Desires</h3>
                  <p>Get honest about what you truly want.</p>
                </article>
                <article className={cn("area")}>
                  <h3>Ambition</h3>
                  <p>Stop making your vision smaller than it needs to be.</p>
                </article>
              </div>
              <div className={cn("center-cta")}>
                <a
                  className={cn("btn")}
                  href={RZP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  I WANT TO MAKE ROOM <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </section>

          <section className={cn("section", "journey")}>
            <div className={cn("wrap")}>
              <div className={cn("section-head")}>
                <div className={cn("eyebrow")}>One day at a time</div>
                <h2>
                  Your next 21 days can feel <span>different.</span>
                </h2>
                <p>
                  No complicated routines. Just a guided reset built around intentional daily
                  practice.
                </p>
                <div className={cn("gold-rule")}></div>
              </div>
              <div className={cn("journey-box")}>
                <div className={cn("journey-left")}>
                  <div className={cn("journey-number")}>21</div>
                  <h3>Days to reset your money mindset</h3>
                  <p>
                    I&apos;ll guide you through simple prompts and practices to help you pause,
                    notice your patterns and choose your next steps more consciously.
                  </p>
                </div>
                <div className={cn("inclusion-grid")}>
                  {INCLUSIONS.map((item) => (
                    <div className={cn("inclusion")} key={item.title}>
                      <span className={cn("inclusion-num")}>{item.num}</span>
                      <strong>{item.title}</strong>
                      <small>{item.description}</small>
                    </div>
                  ))}
                </div>
              </div>
              <div className={cn("center-cta")}>
                <a
                  className={cn("btn")}
                  href={RZP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  JOIN THE 21-DAY RESET <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </section>

          <section className={cn("section", "testimonials")}>
            <div className={cn("wrap")}>
              <div className={cn("section-head")}>
                <div className={cn("eyebrow")}>Real voices. Real experiences.</div>
                <h2>
                  Words from people who have <span>taken the journey.</span>
                </h2>
                <p>Hear directly from past participants about their experience.</p>
                <div className={cn("gold-rule")}></div>
              </div>
              <div className={cn("testimonial-grid")}>
                {TESTIMONIAL_VIDEO_LINKS.map((videoUrl, index) => (
                  <article className={cn("video-card")} key={videoUrl}>
                    <div className={cn("video-content")}>
                      <div className={cn("play")}>▶</div>
                      <h3>Participant experience</h3>
                      <p>
                        {index === 0
                          ? "Add your first testimonial video link here."
                          : "Add your second testimonial video link here."}
                      </p>
                      <a
                        href={videoUrl.startsWith("http") ? videoUrl : "#"}
                        target={videoUrl.startsWith("http") ? "_blank" : undefined}
                        rel={videoUrl.startsWith("http") ? "noopener noreferrer" : undefined}
                        onClick={(event) => handleTestimonialClick(event, videoUrl)}
                      >
                        WATCH TESTIMONIAL ↗
                      </a>
                    </div>
                  </article>
                ))}
              </div>
              <p className={cn("testimonial-note")}>
                Replace the sample links with your actual YouTube or video URLs before publishing.
              </p>
              <div className={cn("center-cta")}>
                <a
                  className={cn("btn")}
                  href={RZP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  I WANT MY OWN BREAKTHROUGH <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </section>

          <section className={cn("section", "doctor")}>
            <div className={cn("wrap")}>
              <div className={cn("section-head")}>
                <div className={cn("eyebrow")}>A little about the person guiding you</div>
                <h2 style={{ color: "white" }}>
                  Meet <span style={{ color: "#f4d994" }}>Dr. Vrushali Saraswat</span>
                </h2>
                <div className={cn("gold-rule")}></div>
              </div>
              <div className={cn("doctor-grid")}>
                <div className={cn("doctor-photo")}>
                  <img
                    src="/dr-vrushali-saraswat.webp"
                    alt="Dr. Vrushali Saraswat wearing a yellow saree"
                  />
                </div>
                <div className={cn("doctor-copy")}>
                  <div className={cn("eyebrow")}>
                    A doctor&apos;s perspective. A human approach.
                  </div>
                  <h2>
                    I look beyond the <span>surface.</span>
                  </h2>
                  <p>
                    I&apos;m Dr. Vrushali Saraswat. My work is rooted in understanding people not
                    just what they do, but the thoughts, emotions and patterns that influence the
                    way they live.
                  </p>
                  <p>
                    As a doctor and happiness strategist, I bring a deeper, holistic lens to
                    conversations around well-being, relationships, ambition and the way we relate
                    to money.
                  </p>
                  <p>
                    <span className={cn("brand-gold")}>Laxmi Maxxing</span> is an invitation to
                    pause and look at your relationship with abundance from more than one angle.
                    Because a fuller life is not built by focusing on money alone. It is also
                    shaped by how you care for yourself, connect with others and act on what
                    matters to you.
                  </p>
                  <p>
                    I&apos;m not here to promise overnight miracles. I&apos;m here to help you
                    build awareness, practise gratitude and make more intentional choices.
                  </p>
                  <div className={cn("doctor-signoff")}>
                    I look forward to taking these 21 days with you.
                  </div>
                  <div style={{ marginTop: "25px" }}>
                    <a
                      className={cn("btn", "btn-outline")}
                      href={RZP_LINK}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      BEGIN WITH ME <span aria-hidden="true">→</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className={cn("section", "life-areas")}>
            <div className={cn("wrap")}>
              <div className={cn("section-head")}>
                <div className={cn("eyebrow")}>Your next chapter starts with one decision</div>
                <h2>
                  Ready to make room for <span>Laxmi?</span>
                </h2>
                <p>
                  Tap below to book your place and take your first step towards the 21-day reset.
                </p>
                <div className={cn("gold-rule")}></div>
              </div>
              <div className={cn("center-cta", "register-cta")}>
                <a
                  className={cn("btn")}
                  href={RZP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  REGISTER NOW <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </section>
        </main>

        <footer>
          © <span id="year">{year}</span> <span className={cn("brand-gold")}>Laxmi Maxxing</span> ·
          An experience by Dr. Vrushali Saraswat
        </footer>
      </div>
    </>
  );
}
