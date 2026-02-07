import React from 'react';

export const Card = ({ children, title }: { children: React.ReactNode, title?: string }) => {
    return (
        <div style={{
            backgroundColor: 'var(--gov-surface)',
            border: '1px solid var(--border-light)',
            borderRadius: 'var(--radius-md)',
            padding: 'var(--space-md)',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
        }}>
            {title && <h2 style={{ fontSize: '1.2rem', marginBottom: 'var(--space-md)', borderBottom: '1px solid var(--border-light)', paddingBottom: 'var(--space-sm)' }}>{title}</h2>}
            {children}
        </div>
    );
};
