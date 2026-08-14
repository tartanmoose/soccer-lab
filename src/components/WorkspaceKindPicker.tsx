import type { WorkspaceKind } from '../types/models';
import {
  WORKSPACE_KINDS,
  workspaceKindHelp,
  workspaceKindLabel,
} from '../utils/workspaceCopy';

export function WorkspaceKindPicker({
  value,
  chosen,
  onChange,
  title = 'Who is this workspace for?',
  hint,
}: {
  value: WorkspaceKind;
  chosen?: boolean;
  onChange: (kind: WorkspaceKind) => void;
  title?: string;
  hint?: string;
}) {
  return (
    <div className="card">
      <div className="label">{title}</div>
      {hint ? <p className="muted" style={{ marginTop: 0 }}>{hint}</p> : null}

      <div className="choice-stack">
        {WORKSPACE_KINDS.map((kind) => {
          const selected = value === kind;
          return (
            <button
              key={kind}
              type="button"
              className={`choice-card${selected ? ' selected' : ''}`}
              onClick={() => onChange(kind)}
              aria-pressed={selected}
            >
              <span className="choice-check" aria-hidden>
                {selected ? '●' : '○'}
              </span>
              <span>
                <strong>{workspaceKindLabel(kind)}</strong>
                <span className="choice-help">{workspaceKindHelp(kind)}</span>
              </span>
              {selected ? <span className="choice-badge">Selected</span> : null}
            </button>
          );
        })}
      </div>

      <div className="choice-confirm">
        {chosen ? (
          <>
            This lab is set to <strong>{workspaceKindLabel(value)}</strong>. Nav and page
            headings now use that language.
          </>
        ) : (
          <>Tap one option above to set how this Soccer Lab is organised.</>
        )}
      </div>
    </div>
  );
}
