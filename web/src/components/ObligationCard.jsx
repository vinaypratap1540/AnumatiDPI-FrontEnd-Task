import { RESOURCES } from '../state/mockData.js';
import StatusBadge from './StatusBadge.jsx';

export default function ObligationCard({ obligation: o, index, mine, disabled, onPick, onView, onDecide }) {
  const nameOf = (id) => RESOURCES[o.sharer].find((r) => r.id === id)?.name;
  // The receiver sees only what was submitted, never the owner's unsent pick.
  const shownId = mine ? o.selectedResourceId : o.submitted?.resourceId;
  const unsent = mine && o.selectedResourceId && o.selectedResourceId !== o.submitted?.resourceId;
  const choice = o.draftDecision ?? o.decision;

  return (
    <li className="card" data-testid={`obligation-${o.id}`}>
      <div className="card-head">
        <h3><span className="num">{index + 1}</span> {o.name}</h3>
        <StatusBadge status={o.decision} />
      </div>
      <p className="purpose">{o.purpose}</p>

      <dl className="meta">
        <div><dt>Transaction</dt><dd>{o.transaction}</dd></div>
        <div><dt>Valid till</dt><dd>{o.validTill}</dd></div>
        <div className="wide">
          <dt>Data element</dt>
          <dd>
            {shownId ? nameOf(shownId) : <span className="muted">{mine ? 'No resource selected' : 'Awaiting submission'}</span>}
            {unsent && <span className="chip">Not submitted</span>}
          </dd>
        </div>
      </dl>

      <div className="card-actions">
        <button type="button" className="btn" disabled={disabled} onClick={onView}>
          View consent artefact
        </button>

        {mine ? (
          <button type="button" className="btn btn-outline" disabled={disabled} onClick={onPick}>
            {shownId ? 'Change resource' : 'Select resource'}
          </button>
        ) : (
          <div className="decide" role="group" aria-label={`Decision for ${o.name}`}>
            {[['approved', 'Approve'], ['rejected', 'Reject']].map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={`btn decide-${value}`}
                aria-pressed={choice === value}
                disabled={disabled || !o.submitted}
                onClick={() => onDecide(value)}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      {o.draftDecision && !mine && <p className="hint">Unsaved change. Press Save to confirm.</p>}
    </li>
  );
}
