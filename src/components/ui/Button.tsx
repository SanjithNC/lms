import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
}

export const Button = ({ variant = 'primary', className, style, ...props }: ButtonProps) => {
    let bg = 'var(--gov-accent)';
    let color = 'white';
    let border = 'none';

    if (variant === 'secondary') {
        bg = 'white';
        color = 'var(--gov-text)';
        border = '1px solid var(--border-light)';
    } else if (variant === 'danger') {
        bg = 'var(--gov-danger)';
    } else if (variant === 'ghost') {
        bg = 'transparent';
        color = 'var(--gov-text-muted)';
    }

    return (
        <button
            style={{
                padding: '8px 16px',
                backgroundColor: bg,
                color: color,
                border: border,
                borderRadius: 'var(--radius-sm)',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.9rem',
                transition: 'opacity 0.2s',
                ...style
            }}
            onMouseOver={e => e.currentTarget.style.opacity = '0.9'}
            onMouseOut={e => e.currentTarget.style.opacity = '1'}
            {...props}
        />
    );
};
