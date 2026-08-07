import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const MAX_INTRO_WAIT_MS = 12000;

export default function IntroGate({ assets, label, onStart, onComplete }) {
  const videoRef = useRef(null);
  const fallbackTimerRef = useRef(null);
  const completedRef = useRef(false);
  const openingRef = useRef(false);
  const [opening, setOpening] = useState(false);
  const [playing, setPlaying] = useState(false);

  const clearFallback = useCallback(() => {
    if (fallbackTimerRef.current) {
      window.clearTimeout(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  }, []);

  const finishIntro = useCallback(() => {
    if (!openingRef.current || completedRef.current) return;
    completedRef.current = true;
    clearFallback();
    onComplete?.();
  }, [clearFallback, onComplete]);

  const armFallback = useCallback(
    (milliseconds = MAX_INTRO_WAIT_MS) => {
      clearFallback();
      fallbackTimerRef.current = window.setTimeout(finishIntro, milliseconds);
    },
    [clearFallback, finishIntro]
  );

  useEffect(() => () => clearFallback(), [clearFallback]);

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!openingRef.current || !video || !Number.isFinite(video.duration) || video.duration <= 0) return;

    // Allow a little loading/decoding time beyond the real media duration.
    const durationBasedTimeout = Math.min(
      MAX_INTRO_WAIT_MS,
      Math.max(3000, Math.ceil(video.duration * 1000) + 1800)
    );
    armFallback(durationBasedTimeout);
  };

  const start = async () => {
    if (opening || completedRef.current) return;

    openingRef.current = true;
    setOpening(true);
    onStart?.();
    armFallback();

    const video = videoRef.current;
    if (!video) {
      window.setTimeout(finishIntro, 350);
      return;
    }

    try {
      video.pause();
      video.currentTime = 0;
      video.muted = true;
      await video.play();
    } catch {
      // Never leave the visitor trapped on the opening screen if playback is
      // blocked or the remote media cannot load.
      window.setTimeout(finishIntro, 650);
    }
  };

  return (
    <motion.div
      className="intro-overlay"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.55, ease: "easeInOut" }}
      onAnimationComplete={(definition) => {
        if (definition?.opacity === 0) clearFallback();
      }}
    >
      <div className={`intro-frame ${opening ? "is-opening" : ""}`}>
        <video
          ref={videoRef}
          className="intro-video"
          poster={assets.introPoster}
          playsInline
          preload="auto"
          muted
          controls={false}
          disablePictureInPicture
          onLoadedMetadata={handleLoadedMetadata}
          onPlaying={() => setPlaying(true)}
          onEnded={finishIntro}
          onError={() => window.setTimeout(finishIntro, 350)}
          onTimeUpdate={(event) => {
            const video = event.currentTarget;
            if (
              Number.isFinite(video.duration) &&
              video.duration > 0 &&
              video.duration - video.currentTime < 0.08
            ) {
              finishIntro();
            }
          }}
        >
          <source src={assets.introMp4} type="video/mp4" />
          <source src={assets.introWebm} type="video/webm" />
          Your browser does not support video.
        </video>

        <AnimatePresence>
          {!opening && (
            <motion.button
              key="poster"
              type="button"
              className="intro-poster-button"
              onClick={start}
              initial={{ opacity: 0, scale: 1.012 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.012 }}
              transition={{ duration: 0.45 }}
              aria-label={label}
            >
              <img
                src={assets.introPoster}
                alt="Wedding invitation envelope"
                className="intro-poster"
              />
              <span className="intro-open-label">{label}</span>
            </motion.button>
          )}
        </AnimatePresence>

        {opening && !playing && <span className="intro-loader" aria-hidden="true" />}
      </div>
    </motion.div>
  );
}
