import { useReducer, useState } from 'react';
import { CONNECTION, RESOURCES, createInitialState } from './state/mockData.js';
import { connectionReducer, createToken, otherRole, readyToSave, readyToSubmit } from './state/connectionReducer.js';
import ObligationCard from './components/ObligationCard.jsx';
import ResourcePicker from './components/ResourcePicker.jsx';
import ArtefactModal from './components/ArtefactModal.jsx';
import Modal from './components/Modal.jsx';
import StatusBadge from './components/StatusBadge.jsx';

const ROLE_LABEL = { host: 'Host', guest: 'Guest' };
const today = () => new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export default function App() {
  const [state, dispatch] = useReducer(connectionReducer, undefined, createInitialState);
  const [role, setRole] = useState('host');
  // Both roles open on Host Obligations: the host to share, the guest to review.
  const [owner, setOwner] = useState('host');
  const [dialog, setDialog] = useState(null); // { kind: 'pick' | 'view' | 'revoke', id }
  const [notice, setNotice] = useState('');

  const revoked = state.status === 'revoked';
  const { host, guest } = CONNECTION.parties;
  const me = CONNECTION.parties[role];
  const them = CONNECTION.parties[otherRole(role)];
  const mine = owner === role;
  const items = state.obligations.filter((o) => o.sharer === owner);
  const pending = (mine ? readyToSubmit(state, role) : readyToSave(state, role)).length;
  const active = state.obligations.find((o) => o.id === dialog?.id);
  const close = () => setDialog(null);

  const switchRole = (next) => {
    setRole(next);
    setOwner('host');
    setNotice('');
  };

  const submit = () => {
    const ready = readyToSubmit(state, role);
    const tokens = Object.fromEntries(ready.map((o) => [o.id, createToken()]));
    dispatch({ type: 'SUBMIT', role, tokens, at: today() });
    setNotice(`Submitted ${plural(ready.length, 'consent artefact')} to ${them.name}.`);
  };

  const save = () => {
    const count = readyToSave(state, role).length;
    dispatch({ type: 'SAVE_DECISIONS', role });
    setNotice(`Saved ${plural(count, 'decision')}.`);
  };

  const revoke = () => {
    dispatch({ type: 'REVOKE', role, at: today() });
    setNotice('');
    close();
  };

  const reset = () => {
    dispatch({ type: 'RESET', state: createInitialState() });
    switchRole('host');
  };

  const progress = (sharer) => {
    const all = state.obligations.filter((o) => o.sharer === sharer);
    return `${all.filter((o) => o.submitted).length}/${all.length}`;
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <strong>AnumatiDPI</strong>
          <span>Signed in as {me.name}</span>
        </div>
        <div className="switch" role="group" aria-label="View as">
          {['host', 'guest'].map((r) => (
            <button key={r} type="button" aria-pressed={role === r} onClick={() => switchRole(r)}>
              {ROLE_LABEL[r]}
            </button>
          ))}
        </div>
      </header>

      <main>
        <section className="connection" aria-labelledby="connection-name">
          <div className="connection-title">
            <h1 id="connection-name">{CONNECTION.name}</h1>
            <StatusBadge status={state.status} />
          </div>

          <div className="direction" aria-label={`Direction: from guest ${guest.name} to host ${host.name}`}>
            <div className="party">
              <span className="label">Guest</span>
              <strong>{guest.name}</strong>
              <span className="muted">{guest.locker}</span>
            </div>
            <span className="arrow" aria-hidden="true">→</span>
            <div className="party">
              <span className="label">Host</span>
              <strong>{host.name}</strong>
              <span className="muted">{host.locker}</span>
            </div>
          </div>

          <button type="button" className="btn btn-danger" disabled={revoked} onClick={() => setDialog({ kind: 'revoke' })}>
            {revoked ? 'Connection revoked' : 'Revoke connection'}
          </button>
        </section>

        {revoked && (
          <p className="banner" role="alert">
            Revoked by {CONNECTION.parties[state.revoked.by].name} on {state.revoked.at}. All actions are disabled.
          </p>
        )}

        <nav className="tabs" aria-label="Obligations">
          {[role, otherRole(role)].map((sharer) => (
            <button
              key={sharer}
              type="button"
              aria-current={owner === sharer ? 'page' : undefined}
              onClick={() => {
                setOwner(sharer);
                setNotice('');
              }}
            >
              {sharer === role ? 'Shared by me' : `${them.name}'s data`}
              <span className="count" title="Submitted">{progress(sharer)}</span>
            </button>
          ))}
        </nav>

        <section aria-labelledby="list-title">
          <h2 id="list-title">{ROLE_LABEL[owner]} Obligations</h2>
          <p className="muted lead">
            {mine
              ? 'Select a resource for each obligation, then submit.'
              : `Review each consent artefact from ${them.name}, approve or reject it, then save.`}
          </p>

          <ul className="cards">
            {items.map((o, index) => (
              <ObligationCard
                key={o.id}
                obligation={o}
                index={index}
                mine={mine}
                disabled={revoked}
                onPick={() => setDialog({ kind: 'pick', id: o.id })}
                onView={() => setDialog({ kind: 'view', id: o.id })}
                onDecide={(decision) => {
                  setNotice('');
                  dispatch({ type: 'CHOOSE_DECISION', role, id: o.id, decision });
                }}
              />
            ))}
          </ul>
        </section>

        <div className="actionbar">
          <p role="status">
            {notice || (pending ? `${plural(pending, 'change')} ready` : '')}
          </p>
          <button type="button" className="btn btn-primary" disabled={revoked || !pending} onClick={mine ? submit : save}>
            {mine ? 'Submit' : 'Save'}
          </button>
        </div>

        <button type="button" className="reset" onClick={reset}>Reset demo data</button>
      </main>

      {dialog?.kind === 'pick' && (
        <ResourcePicker
          obligation={active}
          resources={RESOURCES[active.sharer]}
          onClose={close}
          onSelect={(resourceId) => {
            dispatch({ type: 'SELECT_RESOURCE', role, id: active.id, resourceId });
            setNotice('');
            close();
          }}
        />
      )}

      {dialog?.kind === 'view' && <ArtefactModal obligation={active} onClose={close} />}

      {dialog?.kind === 'revoke' && (
        <Modal
          title="Revoke this connection?"
          onClose={close}
          footer={
            <>
              <button type="button" className="btn" onClick={close}>Keep connection</button>
              <button type="button" className="btn btn-danger-solid" onClick={revoke}>Yes, revoke</button>
            </>
          }
        >
          <p>
            This ends the connection with <strong>{them.name}</strong> for both parties. All actions will be
            disabled and unsaved changes will be lost. This cannot be undone.
          </p>
        </Modal>
      )}
    </div>
  );
}
