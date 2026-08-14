export function Five05Animation() {
  return (
    <div className="drill-anim">
      <div className="label">Bird’s-eye view</div>

      <div className="pitch-505" aria-label="Top-down 5-0-5 animation">
        <div className="path-grey" />
        <div className="path-orange-out" />

        <div className="cone cone-a">
          <span>A</span>
          <small>Start</small>
        </div>
        <div className="cone cone-b">
          <span>B</span>
          <small>Time</small>
        </div>
        <div className="cone cone-c">
          <span>C</span>
          <small>Turn</small>
        </div>
        <div className="player-dot" />
      </div>

      <div className="anim-step" aria-live="polite">
        <span className="step step-1">1 · Accelerate A → B</span>
        <span className="step step-2">2 · START at B</span>
        <span className="step step-3">3 · Turn at C</span>
        <span className="step step-4">4 · Sprint back · STOP at B</span>
      </div>

      <div className="anim-legend">
        <span>
          <i className="swatch grey" /> Grey · accelerate to sprint (not timed)
        </span>
        <span>
          <i className="swatch orange" /> Orange · same sprint speed out and back
        </span>
      </div>
    </div>
  );
}
