// Same shape as the web app, with host obligations already submitted so the
// review screen has something to approve.
// All data in the app is mocked here. No raw file contents exist anywhere:
// a resource is only a name and metadata, and sharing it issues a token.

export const CONNECTION = {
  name: 'Felicitation between Kaveri and LIC Insurance',
  parties: {
    host: { name: 'LIC Insurance', locker: 'Kaveri Hospital Insurance Claims' },
    guest: { name: 'Kaveri Hospital', locker: 'Health Records Locker' },
  },
};

export const RESOURCES = {
  host: [
    { id: 'h-r1', name: 'Insurance Claim Receipt', type: 'PDF document', updated: '02 Dec 2026' },
    { id: 'h-r2', name: 'Policy Coverage Letter', type: 'PDF document', updated: '18 Nov 2026' },
    { id: 'h-r3', name: 'Claim Settlement Statement', type: 'PDF document', updated: '27 Nov 2026' },
    { id: 'h-r4', name: 'Premium Payment Certificate', type: 'PDF document', updated: '05 Oct 2026' },
  ],
  guest: [
    { id: 'g-r1', name: 'Discharge Summary', type: 'PDF document', updated: '29 Nov 2026' },
    { id: 'g-r2', name: 'Chest X-Ray Report', type: 'Scan image', updated: '24 Nov 2026' },
    { id: 'g-r3', name: 'CBC Blood Test Report', type: 'Lab report', updated: '23 Nov 2026' },
    { id: 'g-r4', name: 'Treatment Summary', type: 'PDF document', updated: '30 Nov 2026' },
    { id: 'g-r5', name: 'Final Hospital Bill', type: 'PDF document', updated: '30 Nov 2026' },
  ],
};

const terms = {
  transaction: 'Share',
  validTill: '31 Mar 2027',
  conditions: ['Use only for the stated purpose', 'No onward sharing', 'No download or copy'],
};

// `sharer` is the party that owns the data. The other party approves or rejects.
const obligation = (id, sharer, name, purpose, extra = {}) => ({
  id,
  sharer,
  name,
  purpose,
  ...terms,
  selectedResourceId: null,
  submitted: null,
  decision: 'pending',
  draftDecision: null,
  ...extra,
});

const submitted = (resourceId, token) => ({
  selectedResourceId: resourceId,
  submitted: { resourceId, token, at: '01 Dec 2026' },
});

export const createInitialState = () => ({
  status: 'established',
  revoked: null,
  obligations: [
    obligation('h1', 'host', 'Insurance Claim Receipt', 'Claiming insurance for patient data',
      submitted('h-r1', 'ANM-5D21-8BC4-19EF')),
    obligation('h2', 'host', 'Policy Coverage Letter', 'Confirming cover before treatment billing',
      submitted('h-r2', 'ANM-A6E0-2F57-C3B9')),
    obligation('g1', 'guest', 'Discharge Summary', 'Verifying the hospitalisation claim',
      submitted('g-r1', 'ANM-7F3A-91C2-D4E8')),
    obligation('g2', 'guest', 'Diagnostic Report', 'Assessing medical necessity',
      submitted('g-r3', 'ANM-2B9D-46AF-0C71')),
    obligation('g3', 'guest', 'Hospital Bill', 'Calculating the settlement amount',
      submitted('g-r5', 'ANM-C815-3E6B-A9F0')),
  ],
});
