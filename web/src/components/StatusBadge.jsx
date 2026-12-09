const LABELS = {
  established: ['Established', '●'],
  revoked: ['Revoked', '⊘'],
  pending: ['Pending', '◷'],
  approved: ['Approved', '✓'],
  rejected: ['Rejected', '✕'],
};

export default function StatusBadge({ status }) {
  const [label, icon] = LABELS[status];
  return (
    <span className={`badge badge-${status}`}>
      <span aria-hidden="true">{icon}</span> {label}
    </span>
  );
}
