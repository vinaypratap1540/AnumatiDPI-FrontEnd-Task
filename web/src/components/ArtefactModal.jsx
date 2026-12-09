import { CONNECTION, RESOURCES } from '../state/mockData.js';
import { otherRole } from '../state/connectionReducer.js';
import Modal from './Modal.jsx';
import StatusBadge from './StatusBadge.jsx';

export default function ArtefactModal({ obligation: o, onClose }) {
  const owner = CONNECTION.parties[o.sharer];
  const receiver = CONNECTION.parties[otherRole(o.sharer)];
  const resource = RESOURCES[o.sharer].find((r) => r.id === o.submitted?.resourceId);

  const rows = [
    ['Data owner', `${owner.name} (${owner.locker})`],
    ['Receiver', `${receiver.name} (${receiver.locker})`],
    ['Data element', resource?.name ?? 'Not submitted yet'],
    ['Purpose', o.purpose],
    ['Transaction type', o.transaction],
    ['Valid till', o.validTill],
  ];

  return (
    <Modal
      title="Consent artefact"
      onClose={onClose}
      footer={<button type="button" className="btn btn-primary" onClick={onClose}>Done</button>}
    >
      <div className="artefact-top">
        <strong>{o.name}</strong>
        <StatusBadge status={o.decision} />
      </div>

      <div className="token">
        <span className="label">Data token</span>
        <code>{o.submitted?.token ?? 'Issued after submission'}</code>
        <small>The token links to the data. The data itself is never shown or exchanged here.</small>
      </div>

      <dl className="details">
        {rows.map(([term, value]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        <div>
          <dt>Conditions</dt>
          <dd>
            <ul>{o.conditions.map((c) => <li key={c}>{c}</li>)}</ul>
          </dd>
        </div>
      </dl>
    </Modal>
  );
}
