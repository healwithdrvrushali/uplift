"use client";

import { useEffect, useState } from "react";
import styles from "./hbr-live.module.css";
import {
  DEFAULT_PROGRAM_DATES,
  formatDateLong,
  type ProgramDates,
} from "@/lib/program-date-utils";

const cn = (...names: string[]) => names.map((name) => styles[name] ?? "").join(" ");

const RZP_LINK = "https://rzp.io/rzp/npLjMlx";

export default function HbrLivePage() {
  const [dates, setDates] = useState<ProgramDates>(DEFAULT_PROGRAM_DATES.hbrLive);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/program-dates", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { hbrLive?: Partial<ProgramDates> } | null) => {
        if (cancelled || !data?.hbrLive) return;
        setDates({
          eventDate: data.hbrLive.eventDate || DEFAULT_PROGRAM_DATES.hbrLive.eventDate,
          registrationCloseDate:
            data.hbrLive.registrationCloseDate ||
            DEFAULT_PROGRAM_DATES.hbrLive.registrationCloseDate,
          eventTiming: data.hbrLive.eventTiming || DEFAULT_PROGRAM_DATES.hbrLive.eventTiming,
          eventLocation:
            data.hbrLive.eventLocation || DEFAULT_PROGRAM_DATES.hbrLive.eventLocation,
        });
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const eventDate = formatDateLong(
    dates.eventDate || DEFAULT_PROGRAM_DATES.hbrLive.eventDate
  );
  const registrationClose = formatDateLong(
    dates.registrationCloseDate || DEFAULT_PROGRAM_DATES.hbrLive.registrationCloseDate
  );
  const eventTiming = dates.eventTiming || DEFAULT_PROGRAM_DATES.hbrLive.eventTiming || "";
  const eventLocation =
    dates.eventLocation || DEFAULT_PROGRAM_DATES.hbrLive.eventLocation || "";

  return (
    <div className={styles.page}>
      <link
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap"
        rel="stylesheet"
      />

      <header className={cn("wrap", "header")}>
        <a className={cn("logo")} href="#top">
          HBR <span>LIVE</span>
          <small>HEALTH · BUSINESS · RELATIONSHIPS</small>
        </a>
        <a className={cn("nav")} href="#experience">
          THE EXPERIENCE&nbsp; ↗
        </a>
      </header>

      <main id="top">
        <section className={cn("hero")}>
          <div className={cn("wrap", "heroGrid")}>
            <div>
              <div className={cn("eyebrow")}>A one-day masterclass for MSME owners</div>
              <h1>
                Build a business that thrives. <em>Without losing yourself.</em>
              </h1>
              <p>
                Your health shapes your decisions. Your relationships shape your resilience. And
                both influence the way you lead, create value and grow your business.
              </p>
              <p>
                <strong>
                  HBR LIVE explores the human foundations behind sustainable business success.
                </strong>
              </p>
              <div className={cn("details")}>
                <div>
                  <b>{eventDate}</b>
                  One-day, in-person
                </div>
                <div>
                  <b>{eventTiming}</b>
                  {eventLocation}
                </div>
              </div>
              <a className={cn("btn")} href={RZP_LINK} target="_blank" rel="noopener noreferrer">
                I’m ready to lead differently ↗
              </a>
            </div>
            <div className={cn("portrait")}>
              <img src="/hbr-live-portrait.jpg" alt="Dr. Vrushali Saraswat" />
              <div className={cn("portraitLabel")}>
                <b>Dr. Vrushali Saraswat</b>
                <small>HAPPINESS COACH</small>
              </div>
            </div>
          </div>
        </section>

        <div className={cn("movieLine")}>
          <div className={cn("wrap")}>
            <span>
              <b>THE AMBITION</b> of Guru
            </span>
            <span>·</span>
            <span>
              <b>THE PRESSURE</b> of Corporate
            </span>
            <span>·</span>
            <span>
              <b>THE REMINDER</b> of ZNMD
            </span>
          </div>
        </div>

        <section className={cn("section")} id="experience">
          <div className={cn("wrap")}>
            <div className={cn("intro")}>
              <div className={cn("eyebrow")}>The real business conversation</div>
              <h2>What happens when the person behind the business is doing well?</h2>
              <p>
                Not another business-growth seminar. A perspective shift on the health,
                relationships and inner leadership that help a business owner perform at their
                best.
              </p>
            </div>
            <div className={cn("storyGrid")}>
              <article className={cn("story")}>
                <img src="/story-health.jpg" alt="Modern office at dusk" />
                <div className={cn("storyCopy")}>
                  <small>01 · HEALTH</small>
                  <h3>Your energy is a business asset.</h3>
                  <p>Think clearly. Handle pressure. Make better decisions.</p>
                </div>
              </article>
              <article className={cn("story")}>
                <img
                  src="/story-leadership.jpg"
                  alt="Sunrise over a peaceful landscape"
                />
                <div className={cn("storyCopy")}>
                  <small>02 · SPIRITUAL LEADERSHIP</small>
                  <h3>Lead from alignment, not exhaustion.</h3>
                  <p>Bring intention to the way you live, decide and lead.</p>
                </div>
              </article>
              <article className={cn("story")}>
                <img
                  src="/story-relationships.jpg"
                  alt="Family spending time together"
                />
                <div className={cn("storyCopy")}>
                  <small>03 · RELATIONSHIPS</small>
                  <h3>Success needs people, not just plans.</h3>
                  <p>Build trust at home and in your workplace relationships.</p>
                </div>
              </article>
              
            </div>
          </div>
        </section>

        <section className={cn("truth")}>
          <div className={cn("wrap", "truthGrid")}>
            <blockquote>
              When the leader is well, the business has a <span>stronger foundation</span> to
              thrive.
            </blockquote>
            <div>
              <div className={cn("eyebrow")}>The HBR perspective</div>
              <p>
                HBR LIVE connects personal wellbeing with business performance. Because when your
                health is supported and your relationships are stronger, you have more capacity to
                lead with clarity, build trust and sustain success.
              </p>
              <div className={cn("pillars")}>
                <div className={cn("pillar")}>
                  <b>Health</b>
                  <p>Energy, clarity and resilience.</p>
                </div>
                <div className={cn("pillar")}>
                  <b>Business</b>
                  <p>Better leadership for lasting growth.</p>
                </div>
                <div className={cn("pillar")}>
                  <b>Relationships</b>
                  <p>Trust, connection and support.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={cn("close")} id="register">
          <div className={cn("wrap")}>
            <div>
              <div className={cn("eyebrow")}>
                {eventDate} · {eventLocation}
              </div>
              <h2>Give your success a foundation that can sustain it.</h2>
              <p>One day. A new way to think about the person behind the business.</p>
              {registrationClose ? (
                <p className={cn("closeNote")}>Registration closes {registrationClose}</p>
              ) : null}
            </div>
            <a className={cn("btn")} href={RZP_LINK} target="_blank" rel="noopener noreferrer">
              Count me in ↗
            </a>
          </div>
        </section>
      </main>

      <footer className={cn("footer")}>
        <div className={cn("wrap", "foot")}>
          <b>HBR LIVE · HEALTH · BUSINESS · RELATIONSHIPS</b>
          <span>
            {eventLocation} · {eventTiming}
          </span>
        </div>
      </footer>
    </div>
  );
}
