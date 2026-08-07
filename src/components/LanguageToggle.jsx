import { motion } from "motion/react";

export default function LanguageToggle({ language, onChange }) {
  return (
    <div className="language-toggle" role="group" aria-label="Language selection">
      {["ru", "kg"].map((item) => {
        const active = language === item;
        return (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            className={`language-option ${active ? "is-active" : ""}`}
            aria-pressed={active}
          >
            {active && (
              <motion.span
                layoutId="language-pill"
                className="language-pill"
                transition={{ type: "spring", stiffness: 430, damping: 34 }}
              />
            )}
            <span className="language-label">{item.toUpperCase()}</span>
          </button>
        );
      })}
    </div>
  );
}
