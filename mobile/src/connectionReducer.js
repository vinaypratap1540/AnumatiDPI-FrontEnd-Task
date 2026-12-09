// All business rules live here, so the UI cannot break them by accident.

export const otherRole = (role) => (role === 'host' ? 'guest' : 'host');

/** Obligations where `role` has picked a resource that is not yet submitted. */
export const readyToSubmit = (state, role) =>
  state.obligations.filter(
    (o) =>
      o.sharer === role &&
      o.selectedResourceId &&
      o.selectedResourceId !== o.submitted?.resourceId,
  );

/** Obligations where `role` has chosen Approve/Reject but not saved. */
export const readyToSave = (state, role) =>
  state.obligations.filter((o) => o.sharer !== role && o.draftDecision);

export const createToken = () => {
  const hex = () =>
    Math.floor(Math.random() * 0x10000).toString(16).padStart(4, '0').toUpperCase();
  return `ANM-${hex()}-${hex()}-${hex()}`;
};

const update = (state, id, change) => ({
  ...state,
  obligations: state.obligations.map((o) => (o.id === id ? { ...o, ...change(o) } : o)),
});

export function connectionReducer(state, action) {
  if (action.type === 'RESET') return action.state;
  // A revoked connection is final: no data flows without an active connection.
  if (state.status === 'revoked') return state;

  switch (action.type) {
    case 'SELECT_RESOURCE':
      return update(state, action.id, (o) =>
        o.sharer === action.role ? { selectedResourceId: action.resourceId } : {},
      );

    case 'SUBMIT': {
      const ids = new Set(readyToSubmit(state, action.role).map((o) => o.id));
      return {
        ...state,
        obligations: state.obligations.map((o) =>
          ids.has(o.id)
            ? {
                ...o,
                submitted: {
                  resourceId: o.selectedResourceId,
                  token: action.tokens[o.id],
                  at: action.at,
                },
                // A new resource needs a fresh decision from the receiver.
                decision: 'pending',
                draftDecision: null,
              }
            : o,
        ),
      };
    }

    case 'CHOOSE_DECISION':
      return update(state, action.id, (o) =>
        o.sharer !== action.role && o.submitted
          ? { draftDecision: action.decision === o.decision ? null : action.decision }
          : {},
      );

    case 'SAVE_DECISIONS':
      return {
        ...state,
        obligations: state.obligations.map((o) =>
          o.sharer !== action.role && o.draftDecision
            ? { ...o, decision: o.draftDecision, draftDecision: null }
            : o,
        ),
      };

    case 'REVOKE':
      return {
        ...state,
        status: 'revoked',
        revoked: { by: action.role, at: action.at },
        // Unsaved choices are discarded.
        obligations: state.obligations.map((o) => ({
          ...o,
          selectedResourceId: o.submitted?.resourceId ?? null,
          draftDecision: null,
        })),
      };

    default:
      return state;
  }
}
