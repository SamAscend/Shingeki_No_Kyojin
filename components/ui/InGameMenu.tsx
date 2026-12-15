"use client";

import { getMessages, type Language } from "../../systems/Localization";

type Props = {
  open: boolean;
  language: Language;
  onOpenChange: (open: boolean) => void;
  onResume: () => void;
  onControls: () => void;
  onExit: () => void;
};

export default function InGameMenu({
  open,
  language,
  onOpenChange,
  onResume,
  onControls,
  onExit,
}: Props) {
  const copy = getMessages(language).pause;

  return (
    <>
      <button
        className="pause-menu-trigger"
        type="button"
        onClick={() => onOpenChange(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <span className="pause-menu-icon" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        {copy.trigger}
        <kbd>ESC</kbd>
      </button>

      {open && (
        <div
          className="pause-menu-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onOpenChange(false);
          }}
        >
          <section
            className="pause-menu-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pause-menu-title"
          >
            <button
              className="pause-menu-close"
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label={copy.closeLabel}
            >
              ×
            </button>
            <p className="pause-menu-eyebrow">{copy.eyebrow}</p>
            <h2 id="pause-menu-title">{copy.title}</h2>
            <p className="pause-menu-description">{copy.description}</p>
            <div className="pause-menu-actions">
              <button
                type="button"
                className="pause-resume-button"
                onClick={onResume}
              >
                <span aria-hidden="true">▶</span>
                {copy.resume}
              </button>
              <button
                type="button"
                className="pause-secondary-button"
                onClick={onControls}
              >
                {copy.controls}
                <span aria-hidden="true">↗</span>
              </button>
              <button
                type="button"
                className="pause-exit-button"
                onClick={onExit}
              >
                {copy.exit}
              </button>
            </div>
            <p className="pause-menu-note">{copy.exitNote}</p>
          </section>
        </div>
      )}
    </>
  );
}
