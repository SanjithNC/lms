import React, { useState, useEffect, useRef } from 'react';

interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    onSearch: (value: string) => void;
    debounceMs?: number; // Optional debounce delay in milliseconds
}

export const SearchInput = ({ onSearch, style, placeholder, debounceMs = 300, ...props }: SearchInputProps) => {
    const [inputValue, setInputValue] = useState('');
    const onSearchRef = useRef(onSearch);

    // Update ref when onSearch changes
    useEffect(() => {
        onSearchRef.current = onSearch;
    }, [onSearch]);

    // Debounce the search
    useEffect(() => {
        const timer = setTimeout(() => {
            onSearchRef.current(inputValue);
        }, debounceMs);

        // Cleanup function to cancel the timer if inputValue changes
        return () => clearTimeout(timer);
    }, [inputValue, debounceMs]); // Removed onSearch from dependencies

    return (
        <input
            type="text"
            placeholder={placeholder || "Search..."}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            style={{
                padding: '8px 12px',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.9rem',
                width: '100%',
                marginBottom: '16px',
                ...style
            }}
            {...props}
        />
    );
};
