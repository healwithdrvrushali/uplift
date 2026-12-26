"use client";

import { useEffect, useState } from "react";
import styles from "./laxmi-maxxing.module.css";
import {
  DEFAULT_PROGRAM_DATES,
  formatDateLong,
  type ProgramDates,
} from "@/lib/program-date-utils";

const cn = (...names: string[]) => names.map((name) => styles[name] ?? "").join(" ");

const RZP_LINK = "https://rzp.io/rzp/UJ6zBZAg";

// Duration (in ms) each participant review stays on screen.
const REVIEW_INTERVAL = 5500;

// 👇 Edit participant reviews here (add / replace quote, name and location).
const TESTIMONIALS = [
  {
    quote:
      "Thank you ma'am for an amazing session today .From the vibrational chart I understood that coming of emotions is natural but how to handle to keep or let go totally depends on me🙏",
    name: "Palak Vaswani ",
    location: "Bilai ",
  },
  {
    quote:
      "It was an amazing session. Just something to ponder over, sit with yourself, and be engrossed in the moment.",
    name: "Sima Agrawal ",
    location: "Kolkata",
  },
  {
    quote:
      "Thank you so much, Ma’am! I've started understanding the true importance of gratitude, and I can feel a massive difference within me and around me. It has made me realise that so many emotions are binding me and pulling me down 🙏",
    name: "Ritu Agrawal",
    location: "Mumbai",
  },
  {
    quote: `Dear Dr. Vrushali Ma’am, ❤️
दिल से आपका बहुत-बहुत धन्यवाद और आभार।
आपने हमें The Magic और The 12 Weeks जैसी किताबों के माध्यम से जिंदगी को देखने का एक नया नजरिया दिया।
आपकी वजह से हमने Gratitude का महत्व, छोटी-छोटी खुशियों को महसूस करना और अपने सपनों पर विश्वास रखना सीखा।
आपने सिर्फ किताबों की सीख नहीं दी, बल्कि हमारी सोच और जीवनशैली में सकारात्मक बदलाव लाने की प्रेरणा दी।
Thank you so much, Ma’am, for changing the way we look at life.
With heartfelt gratitude, love and respect. 🙏❤️`,
name: "Vinod Vaswani",
location: "Bhilai",
  },
  {
    quote: `Thanks, Ma’am, for sharing today's session replay. आप जिस भाव से पैसा देते हैं, उसी भाव से पैसा आपके पास लौटकर आता है। Grateful for the opportunity to reconnect and learn that how we choose to live is our choice, while death is the ultimate truth. Our vibrations shape our emotions, and emotions are energy in motion. A beautiful realisation about the connection between our mind and health. ❤️`,
name: "Bharat Shewale",
location: "Nashik",
  },
  {
    quote: "Today's session was 150 minutes of bliss. I've done this many times, yet this group gave me a completely new perspective on money. Thank you so much!",
    name: "Amit Saraswat ",
    location: "Mumbai",
  },
];

const CHALLENGES = [
  "You earn money, but struggle to save it.",
  "Your business is growing, but so is your stress.",
  "You constantly worry about money and the future.",
  "Fear holds you back from taking important decisions.",
  "You have achieved success but are unable to enjoy it.",
  "You want to give your family a better life but hardly find time for them.",
  "Despite your efforts, you feel you deserve much more.",
  "You keep facing the same money problems, even after trying different solutions.",
  "You find it difficult to switch off from work and take care of your health.",
  "You compare your progress with others and start doubting yourself.",
];

const LESSONS = [
  {
    title: "Overcome your money fears",
    text: "Understand the thoughts and beliefs that may be holding you back financially.",
  },
  {
    title: "Develop a positive money mindset",
    text: "Learn to look at money with confidence instead of fear, guilt or worry.",
  },
  {
    title: "Discover the power of gratitude",
    text: "Appreciate what you have while working towards what you desire.",
  },
  {
    title: "Improve your relationships",
    text: "Understand how your relationship with yourself and others influences your happiness and decisions.",
  },
  {
    title: "Recognise new opportunities",
    text: "Move beyond self-doubt and build the confidence to explore new possibilities.",
  },
  {
    title: "Turn your dreams into action",
    text: "Gain clarity about what you want in life and start taking meaningful steps towards it.",
  },
  {
    title: "Prioritise your health",
    text: "Understand how stress, emotions and daily habits can affect your well-being. Learn simple ways to care for your mind and body alongside your professional goals.",
  },
];

const PILLARS = [
  { title: "Health", text: "Have the energy to enjoy the life you are building." },
  {
    title: "Wealth & Business",
    text: "Develop a healthier approach to money and business decisions.",
  },
  {
    title: "Relationships",
    text: "Build stronger and happier connections with your loved ones.",
  },
  { title: "Career", text: "Move forward with confidence and clarity." },
  { title: "Dreams", text: "Give yourself permission to dream bigger." },
  {
    title: "Peace of Mind",
    text: "Enjoy what you have while working towards what you want.",
  },
];

const KIT_ITEMS = [
  {
    count: "1",
    title: "Beautifully crafted wooden Gratitude Treasure Box",
    text: "A special keepsake for your prosperity journey.",
  },
  {
    count: "9",
    title: "Tools of Prosperity",
    text: "Thoughtfully created by Dr. Vrushali herself.",
  },
  {
    count: "20",
    title: "Individual envelopes",
    text: "Each filled with activity sheets focused on growth.",
  },
  {
    count: "1",
    title: "Guiding journal",
    text: "Reflect, record and celebrate your progress.",
  },
  {
    count: "♡",
    title: "Lots of love and blessings",
    text: "Put together with care for your journey.",
  },
];

const OTHER_INCLUDED = [
  { title: "Live Guided Sessions", text: "Learn directly from Dr. Vrushali." },
  { title: "Daily Exercises", text: "Easy activities for everyday life." },
  {
    title: "Session Recordings",
    text: "Request a replay during the program if you miss a session.",
  },
  {
    title: "A Supportive Community",
    text: "Connect with people who want to improve their lives.",
  },
];

const AUDIENCE = [
  "Business owners and MSME entrepreneurs who want to move to the next level.",
  "Entrepreneurs looking for clarity and confidence.",
  "Professionals who want financial progress and peace of mind.",
  "Life partners and business partners who wish to grow together.",
  "Housewives and homemakers with a growth mindset.",
  "Anyone struggling with HBR — Health, Business or Relationships.",
  "Anyone constantly worried about money or their future.",
  "Anyone who has achieved success but feels something is still missing.",
];

function RazorpayButton({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      className={className ? cn("btn", className) : cn("btn")}
      href={RZP_LINK}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  );
}

export default function LaxmiMaxxingPage() {
  const year = new Date().getFullYear();
  const [dates, setDates] = useState<ProgramDates>(DEFAULT_PROGRAM_DATES.laxmiMaxxing);
  const [reviewIndex, setReviewIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setReviewIndex((current) => (current + 1) % TESTIMONIALS.length);
    }, REVIEW_INTERVAL);
    return () => window.clearInterval(timer);
  }, []);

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

  const batchStart = formatDateLong(
    dates.eventDate || DEFAULT_PROGRAM_DATES.laxmiMaxxing.eventDate
  );
  const registrationClose = formatDateLong(
    dates.registrationCloseDate || DEFAULT_PROGRAM_DATES.laxmiMaxxing.registrationCloseDate
  );

  return (
    <div className={styles.page}>
      <div className={cn("announce")}>
        New batch starts <strong>{batchStart}</strong> &nbsp;·&nbsp; Registration closes{" "}
        <strong>{registrationClose}</strong>
      </div>

      <header className={cn("nav")} id="top">
        <div className={cn("wrap")}>
          <a className={cn("brand")} href="#top" aria-label="Laxmi Maxxing — back to top">
            <img className={cn("brandLogo")} src="/logo_lm.png" alt="" aria-hidden="true" />
            <span className={cn("brandText")}>
              Laxmi Maxxing
              <small>Dr. Vrushali Saraswat</small>
            </span>
          </a>
          <nav className={cn("links")} aria-label="Main navigation">
            <a href="#learn">What you&apos;ll learn</a>
            <a href="#included">What&apos;s included</a>
            <a href="#mentor">Your mentor</a>
            <RazorpayButton className="btnSmall">Join now</RazorpayButton>
          </nav>
        </div>
      </header>

      <main>
        <section className={cn("hero")} aria-labelledby="hero-title">
          <div className={cn("wrap")}>
            <div>
              <div className={cn("eyebrow")}>
                A 21-day journey to happiness &amp; prosperity
              </div>
              <h1 id="hero-title">
                LAXMI
                <br />
                MAXXING
              </h1>
              <h2>
                You work hard to earn money. Now learn to welcome prosperity into your life.
              </h2>
              <p className={cn("lede")}>
                Do you wish to grow your business, enjoy better health, strengthen your
                relationships and live with greater peace of mind? Discover how your thoughts,
                feelings and everyday habits shape the life you are building. Over 21 days,
                learn simple practices to change the way you think about money, overcome inner
                fears and take meaningful steps towards the life you want.
              </p>
              <div className={cn("byline")}>
                Dr. Vrushali Saraswat
                <span>Happiness and Prosperity Coach</span>
              </div>
              <RazorpayButton className="btnGold">Join the 21-Day Program</RazorpayButton>
              <div className={cn("dateNote")}>
                Starting {batchStart} · Registration closes {registrationClose}
              </div>
            </div>
            <div className={cn("deity")}>
              <img
                src="/goddess-lakshmi.png"
                alt="Goddess Laxmi seated on a pink lotus, symbolising prosperity"
                width={1122}
                height={1402}
              />
            </div>
          </div>
        </section>

        <div className={cn("ribbon")}>
          <div className={cn("wrap")}>
            <div>
              <strong>21 Days</strong>
              <span>Guided live sessions</span>
            </div>
            <div>
              <strong>Gratitude Treasure Box</strong>
              <span>Tools for daily practice</span>
            </div>
            <div>
              <strong>Simple Daily Exercises</strong>
              <span>Learn and take action</span>
            </div>
          </div>
        </div>

        <section className={cn("section")} id="challenges">
          <div className={cn("wrap")}>
            <div className={cn("sectionHead")}>
              <div className={cn("eyebrow")}>Does this sound familiar?</div>
              <h2>
                You are working hard.
                <br /> But is <span className={cn("accent")}>something still missing?</span>
              </h2>
            </div>
            <ul className={cn("checklist")}>
              {CHALLENGES.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className={cn("note")}>
              What if working harder is not the only answer?
              <br />
              <strong>
                What if changing the way you think, feel and act could open up new possibilities?
              </strong>
            </div>
            <div className={cn("center")}>
              <RazorpayButton>I am ready for a change</RazorpayButton>
            </div>
          </div>
        </section>

        <section className={cn("section", "what")} id="about">
          <div className={cn("wrap", "split")}>
            <div className={cn("bigquote")}>
              <div className={cn("num")}>21</div>
              <h3>Days to change the way you think about money</h3>
              <p>One simple practice. One day at a time.</p>
            </div>
            <div>
              <div className={cn("eyebrow")}>What is Laxmi Maxxing?</div>
              <h2>
                A new way to think about money.{" "}
                <span className={cn("accent")}>A new way to live.</span>
              </h2>
              <p>
                Laxmi Maxxing is a 21-day guided program that helps you develop a healthier
                relationship with money, success and yourself.
              </p>
              <p>
                Through simple daily exercises, gratitude practices and powerful learnings, you
                will understand how your thoughts, emotions and habits influence your everyday
                decisions.
              </p>
              <p>
                You don&apos;t need any previous knowledge of meditation, spirituality or
                personal development. All you need is a willingness to learn and a desire to
                improve your life.
              </p>
              <RazorpayButton>I am ready to begin</RazorpayButton>
            </div>
          </div>
        </section>

        <section className={cn("section")} id="learn">
          <div className={cn("wrap")}>
            <div className={cn("sectionHead")}>
              <div className={cn("eyebrow")}>What will you learn?</div>
              <h2>
                21 days. <span className={cn("accent")}>7 powerful changes.</span>
              </h2>
              <p>
                Practical learnings that you can use at home, at work and in your everyday life.
              </p>
            </div>
            <div className={cn("learning")}>
              {LESSONS.map((lesson) => (
                <article className={cn("lesson")} key={lesson.title}>
                  <span className={cn("symbol")} aria-hidden="true">
                    ✧
                  </span>
                  <h3>{lesson.title}</h3>
                  <p>{lesson.text}</p>
                </article>
              ))}
            </div>
            <div className={cn("center")}>
              <RazorpayButton>Book my seat</RazorpayButton>
            </div>
          </div>
        </section>

        <section className={cn("section", "dark")} id="prosperity">
          <div className={cn("wrap")}>
            <div className={cn("sectionHead")}>
              <div className={cn("eyebrow")}>The true meaning of Laxmi</div>
              <h2>
                Laxmi is <span className={cn("accent")}>not just money.</span>
              </h2>
              <p>
                True prosperity is when you have money to fulfil your dreams, health to enjoy
                your success, relationships to celebrate it with and peace of mind to experience
                it all.
              </p>
            </div>
            <div className={cn("pillars")}>
              {PILLARS.map((pillar) => (
                <article className={cn("pillar")} key={pillar.title}>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.text}</p>
                </article>
              ))}
            </div>
            <div className={cn("quoteLine")}>
              Being rich and living a rich life are two different things.
            </div>
            <div className={cn("center")}>
              <RazorpayButton className="btnGold">Welcome prosperity into my life</RazorpayButton>
            </div>
          </div>
        </section>

        <section className={cn("section")} id="included">
          <div className={cn("wrap")}>
            <div className={cn("sectionHead")}>
              <div className={cn("eyebrow")}>What is included?</div>
              <h2>
                Your 21-day journey <span className={cn("accent")}>with Dr. Vrushali</span>
              </h2>
              <p>
                More than live sessions. A thoughtfully designed experience with practical tools
                to support your growth every day.
              </p>
            </div>
            <div className={cn("gift")}>
              <div className={cn("giftVisual")}>
  <div className={cn("giftMedia")}>
    <div className={cn("giftMediaItem")}>
      <img
        src="/gratitude-treasure-box.png"
        alt="Gratitude Treasure Box"
        className={cn("giftVisualImage")}
      />
    </div>

    <div className={cn("giftMediaItem")}>
      <video
        className={cn("giftVideo")}
        src="/gtb_video.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
      />
    </div>
  </div>

  <p>
    Beautifully crafted in wood and filled with thoughtfully created treasures.
  </p>
</div>
              <div className={cn("giftBody")}>
                <ul className={cn("kitList")}>
                  {KIT_ITEMS.map((item) => (
                    <li key={item.title}>
                      <div className={cn("count")}>{item.count}</div>
                      <div>
                        <strong>{item.title}</strong>
                        <p>{item.text}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className={cn("otherIncluded")}>
              {OTHER_INCLUDED.map((item) => (
                <div key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              ))}
            </div>
            <div className={cn("center")}>
              <RazorpayButton>Join Laxmi Maxxing</RazorpayButton>
            </div>
          </div>
        </section>

        <section className={cn("section", "what")} id="audience">
          <div className={cn("wrap", "split")}>
            <div className={cn("audienceCard")}>
              <div className={cn("eyebrow")}>Who should join?</div>
              <h2>
                Is Laxmi Maxxing <span className={cn("accent")}>for you?</span>
              </h2>
              <p>
                Whatever your background, age or educational qualification, you can begin this
                journey. You do not need to know complicated theories or have a particular level
                of income.
              </p>
              <p>
                <strong>Come alone, or take this journey with your life or business partner.</strong>
              </p>
              <RazorpayButton>Yes, this is for me</RazorpayButton>
            </div>
            <ul className={cn("audience")}>
              {AUDIENCE.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className={cn("section", "testimonials")} id="stories">
          <div className={cn("wrap")}>
            <div className={cn("sectionHead")}>
              <div className={cn("eyebrow")}>Participant experiences</div>
              <h2>
                Real people. Real stories.
                <br />
                <span className={cn("accent")}>Meaningful changes.</span>
              </h2>
              <p>
                Discover what people who have taken the Laxmi Maxxing journey have to share.
              </p>
            </div>
            <div className={cn("reviewStage")} aria-live="polite">
              <article
                className={cn("reviewSpotlight")}
                key={`${TESTIMONIALS[reviewIndex].name}-${reviewIndex}`}
              >
                <div className={cn("reviewQuoteMark")} aria-hidden="true">
                  “
                </div>
                <p className={cn("reviewText")}>{TESTIMONIALS[reviewIndex].quote}</p>
                <div className={cn("reviewMeta")}>
                  <strong>{TESTIMONIALS[reviewIndex].name}</strong>
                  <span>{TESTIMONIALS[reviewIndex].location}</span>
                </div>
              </article>
            </div>
            <div className={cn("reviewBars")}>
              {TESTIMONIALS.map((review, index) => (
                <button
                  type="button"
                  key={`${review.name}-bar-${index}`}
                  className={cn("reviewBar")}
                  onClick={() => setReviewIndex(index)}
                  aria-label={`Show review ${index + 1}`}
                  aria-current={index === reviewIndex ? "true" : undefined}
                >
                  <span
                    className={
                      index === reviewIndex
                        ? `${cn("reviewBarFill")} ${cn("reviewBarFillActive")}`
                        : cn("reviewBarFill")
                    }
                    style={
                      index === reviewIndex
                        ? { animationDuration: `${REVIEW_INTERVAL}ms` }
                        : undefined
                    }
                  />
                </button>
              ))}
            </div>
            <div className={cn("center")}>
              <RazorpayButton>Begin your own journey</RazorpayButton>
            </div>
          </div>
        </section>

        <section className={cn("section", "dark", "mentor")} id="mentor">
          <div className={cn("wrap", "split")}>
            <div className={cn("portrait")}>
              <img
                src="/dr-vrushali-saraswat.png"
                alt="Dr. Vrushali Saraswat in a blue saree"
                loading="lazy"
              />
            </div>
            <div>
              <div className={cn("eyebrow")}>Meet your mentor</div>
              <h2>Dr. Vrushali Saraswat</h2>
              <div className={cn("role")}>
                Doctor · Happiness and Prosperity Coach · International Speaker
              </div>
              <div className={cn("stats")}>
                <div>
                  <strong>26+</strong>
                  <span>Years of professional experience</span>
                </div>
                <div>
                  <strong>33,000+</strong>
                  <span>Lives impacted</span>
                </div>
                <div>
                  <strong>20+</strong>
                  <span>Countries reached</span>
                </div>
              </div>
              <p>
                With over 26 years of professional experience as a doctor and coach, Dr. Vrushali
                brings together her understanding of human behaviour, emotions and the psychology
                of money and prosperity.
              </p>
              <p>
                She has seen how deeply our beliefs, fears, habits and relationships influence
                the way we work, earn, spend and enjoy life. Through Laxmi Maxxing, she simplifies
                the science behind thoughts, emotions and everyday decisions into practical
                exercises that anyone can follow.
              </p>
              <p>
                Her approach beautifully brings together gratitude, self-awareness and purposeful
                action. She believes prosperity is not just about how much you earn, but how
                beautifully you live.
              </p>
              <p>
                <strong className={cn("mentorQuote")}>
                  “Doctor by profession. Healer by choice.”
                </strong>
              </p>
            </div>
          </div>
        </section>

        <section className={cn("section", "closing")} id="register">
          <div className={cn("wrap")}>
            <div className={cn("eyebrow")}>Your journey begins with you</div>
            <h2>
              You have spent years working for a better life.
              <br />
              <span className={cn("accent")}>
                Give yourself 21 days to discover a better way of living.
              </span>
            </h2>
            <p className={cn("subtitle")}>
              Change your thoughts. Change your habits. Change your relationship with money.
              Take your first step towards a happier and more prosperous life.
            </p>
            <div className={cn("datebox")}>
              <div>
                <span>Batch starts</span>
                <strong>{batchStart}</strong>
              </div>
              <div>
                <span>Registration closes</span>
                <strong>{registrationClose}</strong>
              </div>
            </div>
            <div>
              <RazorpayButton>Register now</RazorpayButton>
            </div>
            <p className={cn("fine")}>
              Secure checkout is handled on Razorpay. Complete your registration to confirm your
              seat.
            </p>
          </div>
        </section>
      </main>

      <footer className={cn("footer")}>
        © {year} Laxmi Maxxing · An experience by Dr. Vrushali Saraswat
      </footer>

      <div className={cn("sticky")}>
        <RazorpayButton className="btnGold">Join the 21-Day Program</RazorpayButton>
      </div>
    </div>
  );
}
