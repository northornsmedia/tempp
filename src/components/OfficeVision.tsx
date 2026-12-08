import React, { useState } from 'react';
import { launchConfetti, playPopSound } from '../utils/celebration';

interface OfficeVisionProps {
  soundEnabled: boolean;
}

export const OfficeVision: React.FC<OfficeVisionProps> = ({ soundEnabled }) => {
  const [dreamToast, setDreamToast] = useState(false);

  const handlePhotoTap = () => {
    playPopSound(soundEnabled);
    launchConfetti(0.5, 0.55, 65);
    setDreamToast(true);
  };

  return (
    <section className="section-block office-section" id="office">
      <div className="section-inner">
        <div className="office-header">
          <span className="eyebrow-clean">One Studio · One Roof</span>
          <h2 className="section-title">
            What If We Were Together in This Big Office?
          </h2>
          <p className="section-subtitle office-sub">
            No 7,202 km gap, no time-zone math — just Carlos, Aman, Hetanshi, Dhruva &amp; Kushraj building Northons Media side by side.
          </p>
        </div>

        <button
          type="button"
          className="office-photo-frame"
          onClick={handlePhotoTap}
          title="Tap to celebrate the team together"
          aria-label="Northons Media team together in one big office — tap to celebrate"
        >
          <img
            src="/northons-office.jpg"
            alt="Carlos Northon with Aman, Hetanshi, Dhruva, and Kushraj inside the Northons Media office"
            className="office-photo-img"
            loading="lazy"
          />
          <div className="office-photo-vignette" aria-hidden="true" />
        </button>

        <p className="office-caption" role="status" aria-live="polite">
          {dreamToast
            ? 'One day soon — all five of us building Northons Media under the same roof.'
            : 'Carlos Northon · Aman · Hetanshi · Dhruva · Kushraj — Northons Media'}
        </p>
      </div>
    </section>
  );
};
