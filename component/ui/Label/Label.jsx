import React from 'react';

export const Label = ({ children, className = '', ...props }) => (
  <label className={`text-sm font-medium text-ink mb-1.5 block ${className}`} {...props}>
    {children}
  </label>
);
