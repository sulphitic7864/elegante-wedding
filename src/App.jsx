import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { EVENT, copy } from "./content";
import IntroGate from "./components/IntroGate";
import LanguageToggle from "./components/LanguageToggle";
import MusicToggle from "./components/MusicToggle";
import Reveal from "./components/Reveal";

const palette = [
  "#f3dfbb",
  "#dfb889",
  "#aeb5a4",
  "#626a3f",
  "#9b826e",
  "#6d4d38",
  "#201713",
];

function useCountdown(targetDate) {
  const calculate = () =>
    Math.max(0, new Date(targetDate).getTime() - Date.now());
  const [distance, setDistance] = useState(calculate);

  useEffect(() => {
    const id = window.setInterval(() => setDistance(calculate()), 1000);
    return () => window.clearInterval(id);
  }, [targetDate]);

  return {
    days: Math.floor(distance / 86_400_000),
    hours: Math.floor((distance / 3_600_000) % 24),
    minutes: Math.floor((distance / 60_000) % 60),
    seconds: Math.floor((distance / 1000) % 60),
  };
}

function SectionTitle({ eyebrow, title, light = false }) {
  return (
    <div className={`section-title ${light ? "is-light" : ""}`}>
      {eyebrow && <p className="section-eyebrow">{eyebrow}</p>}
      <h2>{title}</h2>
    </div>
  );
}

function Heart({ color }) {
  return (
    <svg viewBox="0 0 32 29" className="palette-heart" aria-hidden="true">
      <path
        d="M16 28S1.5 19.7 1.5 9.5A8 8 0 0 1 16 4.8 8 8 0 0 1 30.5 9.5C30.5 19.7 16 28 16 28Z"
        fill={color}
      />
    </svg>
  );
}

function App() {
  const [language, setLanguage] = useState(() => {
    const saved = localStorage.getItem("wedding-language");
    return saved === "ru" || saved === "kg" ? saved : "ru";
  });
  const [entered, setEntered] = useState(false);
  const [introStarted, setIntroStarted] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState("");
  const [guestCount, setGuestCount] = useState(1);
  const audioRef = useRef(null);
  const heroVideoRef = useRef(null);
  const t = copy[language];
  const countdown = useCountdown(EVENT.dateISO);

  useEffect(() => {
    document.documentElement.lang = language === "kg" ? "ky" : "ru";
    localStorage.setItem("wedding-language", language);
  }, [language]);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;

    html.classList.toggle("intro-scroll-lock", !entered);
    body.classList.toggle("intro-scroll-lock", !entered);

    return () => {
      html.classList.remove("intro-scroll-lock");
      body.classList.remove("intro-scroll-lock");
    };
  }, [entered]);

  useEffect(() => {
    if (!entered || !heroVideoRef.current) return;
    const video = heroVideoRef.current;
    video.currentTime = 0;
    video.play().catch(() => {});
  }, [entered]);

  const dateParts = useMemo(
    () => [
      [String(countdown.days).padStart(2, "0"), t.days],
      [String(countdown.hours).padStart(2, "0"), t.hours],
      [String(countdown.minutes).padStart(2, "0"), t.minutes],
      [String(countdown.seconds).padStart(2, "0"), t.seconds],
    ],
    [countdown, t],
  );

  const startMusic = async () => {
    if (!audioRef.current) return;
    try {
      audioRef.current.volume = 0.45;
      await audioRef.current.play();
      setMusicPlaying(true);
    } catch {
      setMusicPlaying(false);
    }
  };

  const handleIntroStart = () => {
    setIntroStarted(true);
    void startMusic();
  };

  const handleIntroComplete = useCallback(() => {
    setEntered(true);
    window.requestAnimationFrame(() => window.scrollTo({ top: 0, left: 0 }));
  }, []);

  const toggleMusic = async () => {
    if (!audioRef.current) return;
    if (audioRef.current.paused) {
      await startMusic();
    } else {
      audioRef.current.pause();
      setMusicPlaying(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!data.get("fullName") || !data.get("attendance")) {
      setFormError(t.required);
      return;
    }
    setFormError("");
    setSubmitted(true);
  };

  return (
    <div className="site-root">
      <audio ref={audioRef} src={EVENT.assets.music} loop preload="auto" />

      <div className="fixed-language-control">
        <LanguageToggle language={language} onChange={setLanguage} />
      </div>

      <AnimatePresence>
        {!entered && (
          <IntroGate
            key="intro"
            assets={EVENT.assets}
            label={t.open}
            onStart={handleIntroStart}
            onComplete={handleIntroComplete}
          />
        )}
      </AnimatePresence>

      <main className="invite-shell" aria-hidden={!entered}>
        <section id="hero" className="hero-section">
          <video
            ref={heroVideoRef}
            className="hero-video"
            src={EVENT.assets.heroVideo}
            muted
            loop
            autoPlay
            playsInline
            preload="auto"
            onCanPlay={(event) => {
              if (entered) event.currentTarget.play().catch(() => {});
            }}
          />
          <div className="hero-overlay" />
          <div className="hero-content">
            <motion.div
              key={language}
              initial={{ opacity: 0, y: 22 }}
              animate={entered ? { opacity: 1, y: 0 } : {}}
              transition={{
                duration: 1,
                delay: 0.18,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="hero-copy"
            >
              <p class="hero-eyebrow">
                {/* <span class="lang-ru">
                      We are getting married
                </span> */}
                <span class="lang-ky" lang="ky">
                      {EVENT.heroEyebrow[language]}
                </span>
              </p>
              <h1 className="hero-title">
                <span>{EVENT.heroFirstName}</span>
                <span className="hero-ampersand">&</span>
                <span>{EVENT.heroSecondName}</span>
              </h1>
              <div className="hero-date-block">
                <p>{EVENT.shortDate[language]}</p>
                <a href="#welcome">{t.openInvitation}</a>
              </div>
            </motion.div>
          </div>
        </section>

        <section id="welcome" className="paper-section welcome section-pad">
          <Reveal>
            <img
              src={EVENT.assets.locket}
              alt=""
              className="locket-illustration"
            />
            <p className="save-date">
              <span>{t.saveDate}</span>
            </p>
            <p className="date-display">{EVENT.displayDate[language]}</p>
            <span className="gold-rule" />
          </Reveal>

          <Reveal className="welcome-message" delay={0.08}>
            <h2>{t.dearGuests}</h2>
            <p className="welcome-copy">{t.welcome}</p>
          </Reveal>

          <Reveal className="parents-block" delay={0.12}>
            <p className="parents-label">{t.parents}</p>
            <div className="parents-grid">
              <div>
                <p className="parent-role">{t.groomFamily}</p>
                <p className="parent-names">{t.groomParents}</p>
              </div>
              <div>
                <p className="parent-role">{t.brideFamily}</p>
                <p className="parent-names">{t.brideParents}</p>
              </div>
            </div>
          </Reveal>

          <Reveal id="countdown" className="countdown-block" delay={0.16}>
            <SectionTitle
              eyebrow={EVENT.monthYear[language]}
              title={t.beforeWedding}
            />
            <div className="countdown-grid">
              {dateParts.map(([value, label]) => (
                <div key={label} className="countdown-item">
                  <span className="countdown-number">{value}</span>
                  <span className="countdown-label">{label}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        <section id="venue" className="warm-section section-pad venue-section">
          <Reveal>
            <SectionTitle title={t.venue} light />
          </Reveal>

          <Reveal className="venue-card" delay={0.08}>
            <img
              src={EVENT.assets.venueDrawing}
              alt=""
              className="venue-drawing"
            />
            <p className="venue-intro">{t.venueIntro}</p>
            <h3>{EVENT.venueName[language]}</h3>
            <p className="venue-date">
              {EVENT.monthYear[language]} · {EVENT.time}
            </p>
            <p className="venue-address">{EVENT.venueAddress[language]}</p>
            <a
              href={EVENT.mapUrl}
              target="_blank"
              rel="noreferrer"
              className="text-link"
            >
              {t.openMap}
            </a>
          </Reveal>

          <Reveal className="venue-card directions-card" delay={0.14}>
            <img
              src={EVENT.assets.cupid}
              alt=""
              className="cupid-illustration"
            />
            <h3>{t.directions}</h3>
            <p>{t.directionsText}</p>
          </Reveal>
        </section>

        <section
          id="photos"
          className="paper-section section-pad photo-section"
        >
          <Reveal>
            <img
              src={EVENT.assets.champagne}
              alt=""
              className="champagne-illustration"
            />
            <SectionTitle eyebrow={t.photosEyebrow} title={t.sharePhotos} />
            <p className="section-copy">{t.sharePhotosText}</p>
            <a
              href={EVENT.telegramUrl}
              target="_blank"
              rel="noreferrer"
              className="primary-button"
            >
              <span aria-hidden="true">↗</span>
              {t.uploadPhotos}
            </a>
          </Reveal>
        </section>

        <section id="dress-code" className="dress-section">
          <div className="dress-backdrop" />
          <Reveal className="dress-card">
            <img src={EVENT.assets.bow} alt="" className="bow-illustration" />
            <SectionTitle eyebrow={t.dressCodeSubtitle} title={t.dressCode} />
            <span className="gold-rule" />
            <div className="dress-option">
              <h3>{t.women}</h3>
              <p>{t.womenText}</p>
            </div>
            <div className="dress-option">
              <h3>{t.men}</h3>
              <p>{t.menText}</p>
            </div>
            <div className="heart-palette" aria-label={t.dressCodeSubtitle}>
              {palette.map((color) => (
                <Heart key={color} color={color} />
              ))}
            </div>
            <p className="palette-copy">{t.paletteText}</p>
          </Reveal>
        </section>

        <section id="rsvp" className="warm-section section-pad rsvp-section">
          <Reveal>
            <SectionTitle title={t.rsvp} light />
          </Reveal>
          <Reveal className="rsvp-card" delay={0.08}>
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="rsvp-success"
                >
                  <img src={EVENT.assets.rings} alt="" />
                  <h3>{t.submittedTitle}</h3>
                  <p>{t.submittedText}</p>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={handleSubmit}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <label className="field-group">
                    <span className="field-label">{t.fullName}</span>
                    <input
                      name="fullName"
                      type="text"
                      placeholder={t.fullNamePlaceholder}
                      className="field-input"
                    />
                  </label>

                  <fieldset className="field-group">
                    <legend className="field-label">{t.attendance} *</legend>
                    <label className="radio-row">
                      <input type="radio" name="attendance" value="yes" />
                      <span>{t.yes}</span>
                    </label>
                    <label className="radio-row">
                      <input type="radio" name="attendance" value="no" />
                      <span>{t.no}</span>
                    </label>
                  </fieldset>

                  <div className="field-group">
                    <span className="field-label">{t.guests}</span>
                    <div className="guest-counter">
                      <button
                        type="button"
                        onClick={() =>
                          setGuestCount((value) => Math.max(1, value - 1))
                        }
                        aria-label="Decrease guests"
                      >
                        −
                      </button>
                      <output>{guestCount}</output>
                      <button
                        type="button"
                        onClick={() =>
                          setGuestCount((value) => Math.min(10, value + 1))
                        }
                        aria-label="Increase guests"
                      >
                        +
                      </button>
                    </div>
                    <input type="hidden" name="guests" value={guestCount} />
                  </div>

                  {formError && <p className="form-error">{formError}</p>}
                  <button type="submit" className="submit-button">
                    {t.send}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </Reveal>
        </section>

        <footer
          id="footer"
          className="paper-section footer-section section-pad"
        >
          <Reveal>
            <img
              src={EVENT.assets.rings}
              alt=""
              className="rings-illustration"
            />
            <p className="footer-eyebrow">{t.seeYou}</p>
            <h2>{EVENT.couple[language]}</h2>
            <p className="footer-date">{EVENT.monthYear[language]}</p>
            <p className="footer-love">{t.withLove}</p>
          </Reveal>
        </footer>
      </main>

      {introStarted && (
        <MusicToggle
          playing={musicPlaying}
          onClick={toggleMusic}
          label={musicPlaying ? t.musicPause : t.musicPlay}
        />
      )}
    </div>
  );
}

export default App;
