/** Smooth vertical S-seam (white panel color over hero) — reliable vs broken clip-path. */
export function AuthCurveSeam() {
  return (
    <div className="auth-curve-seam" aria-hidden>
      <svg viewBox="0 0 100 1000" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <path
          fill="#f6f4fb"
          d="M 34 0 C 62 280 62 720 34 1000 L 100 1000 L 100 0 Z"
        />
      </svg>
    </div>
  );
}