import { motion } from "motion/react";

export default function MusicToggle({ playing, onClick, label }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.9 }}
      whileHover={{ scale: 1.04 }}
      className="music-toggle"
      aria-label={label}
      title={label}
    >
      <span className="sr-only">{label}</span>
      {playing ? (
        <svg className="music-icon" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="7" y="5" width="3.2" height="14" rx="1.4" fill="currentColor" />
          <rect x="13.8" y="5" width="3.2" height="14" rx="1.4" fill="currentColor" />
        </svg>
      ) : (
        <svg className="music-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M10 18.1V6.4l8-1.8v10.6" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="7.3" cy="18.1" r="2.7" fill="currentColor" />
          <circle cx="15.3" cy="15.2" r="2.7" fill="currentColor" />
        </svg>
      )}
    </motion.button>
  );
}
