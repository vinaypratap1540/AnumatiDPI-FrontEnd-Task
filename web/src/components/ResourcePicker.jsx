import { useState } from 'react';
import Modal from './Modal.jsx';

export default function ResourcePicker({ obligation, resources, onSelect, onClose }) {
  const [choice, setChoice] = useState(obligation.selectedResourceId);
  const [openId, setOpenId] = useState(null);

  return (
    <Modal
      title={`Select resource for ${obligation.name}`}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="button" className="btn btn-primary" disabled={!choice} onClick={() => onSelect(choice)}>
            Use this resource
          </button>
        </>
      }
    >
      <ul className="resources">
        {resources.map((r) => (
          <li key={r.id} className={choice === r.id ? 'resource is-chosen' : 'resource'}>
            <label>
              <input type="radio" name="resource" checked={choice === r.id} onChange={() => setChoice(r.id)} />
              <span>{r.name}</span>
            </label>
            <button
              type="button"
              className="btn btn-small"
              aria-expanded={openId === r.id}
              aria-label={`${openId === r.id ? 'Hide' : 'View'} details of ${r.name}`}
              onClick={() => setOpenId(openId === r.id ? null : r.id)}
            >
              {openId === r.id ? 'Hide' : 'View'}
            </button>
            {openId === r.id && (
              <p className="resource-meta">
                {r.type}, last updated {r.updated}. Only a token is shared. The file stays in your locker.
              </p>
            )}
          </li>
        ))}
      </ul>
    </Modal>
  );
}
