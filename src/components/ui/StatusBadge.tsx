import { StudentState, BookState } from '../../types/governance';

type StatusType = StudentState | BookState | string;

export const StatusBadge = ({ status }: { status: StatusType }) => {
    let color = 'var(--gov-text-muted)';
    let bg = '#F1F5F9';

    switch (status) {
        case 'Active':
        case 'Available':
        case 'Returned':
            color = 'var(--gov-success)';
            bg = '#DCFCE7';
            break;
        case 'Waiting':
        case 'Reserved':
            color = 'var(--gov-warning)';
            bg = '#FEF3C7';
            break;
        case 'Borrowing':
        case 'Issued':
            color = 'var(--gov-accent)';
            bg = '#E0F2FE';
            break;
        case 'Overdue':
            color = 'var(--gov-danger)';
            bg = '#FEE2E2';
            break;
    }

    return (
        <span style={{
            backgroundColor: bg,
            color: color,
            padding: '2px 8px',
            borderRadius: '12px',
            fontSize: '0.75rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
        }}>
            {status}
        </span>
    );
};
