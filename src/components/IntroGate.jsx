import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

export default function IntroGate({ assets, label, onStart, onComplete }) {
  const videoRef = useRef(null);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    if (!opening || !videoRef.current) return;
    const video = videoRef.current;
    video.currentTime = 0;
    video.play().catch(() => onComplete?.());
  }, [opening]);

  const start = () => {
    if (opening) return;
    setOpening(true);
    onStart?.();
  };

  return (
    <motion.div
      className="intro-overlay"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.75, ease: "easeInOut" }}
    >
      <div className="intro-frame">
        <AnimatePresence mode="wait">
          {!opening ? (
            <motion.button
              key="poster"
              type="button"
              className="intro-poster-button"
              onClick={start}
              initial={{ opacity: 0, scale: 1.015 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.7 }}
              aria-label={label}
            >
              <img src={assets.introPoster} alt="Wedding invitation envelope" className="intro-poster" />
              <span className="intro-open-label">{label}</span>
            </motion.button>
          ) : (
            <motion.video
              key="intro-video"
              ref={videoRef}
              className="intro-video"
              poster={assets.introPoster}
              playsInline
              preload="auto"
              muted
              onEnded={onComplete}
              onError={onComplete}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.25 }}
            >
              <source src={assets.introMp4} type="video/mp4" />
              <source src={assets.introWebm} type="video/webm" />
              Your browser does not support video.
            </motion.video>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
