import RowStepper from "./RowStepper";

export default function Pager({ position, total, onChange, onRandom }) {
  return (
    <>
      <nav className="pager" aria-label="Row navigation">
        <button className="btn pager__btn" onClick={() => onChange(position - 1)} disabled={position <= 0}>
          <span aria-hidden="true">←</span> Previous
        </button>
        <div className="pager__mid">
          <RowStepper position={position} total={total} onChange={onChange} />
          <button className="btn btn--ghost" onClick={onRandom} disabled={total < 2} title="Random row (X)">
            Random
          </button>
        </div>
        <button
          className="btn btn--primary pager__btn"
          onClick={() => onChange(position + 1)}
          disabled={position >= total - 1}
        >
          Next <span aria-hidden="true">→</span>
        </button>
      </nav>
      <p className="note hint">
        <kbd>←</kbd> <kbd>→</kbd> move · <kbd>R</kbd> reviewed · <kbd>B</kbd> star · <kbd>X</kbd> random ·{" "}
        <kbd>?</kbd> all shortcuts
      </p>
    </>
  );
}
