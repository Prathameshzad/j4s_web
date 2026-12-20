'use client';
import React, { createContext, useContext, useState } from 'react';

const TabsContext = createContext();

/**
 * Tabs. Uncontrolled with `defaultValue`, or controlled with `value` + `onValueChange`.
 * @param {Object} props
 * @param {React.ReactNode} [props.children]
 * @param {string} [props.defaultValue]
 * @param {string} [props.value]
 * @param {(value: string) => void} [props.onValueChange]
 * @param {string} [props.className]
 */
export const Tabs = ({ children, defaultValue, value, onValueChange, className = '' }) => {
  const [internal, setInternal] = useState(defaultValue);
  // A new defaultValue from the parent resets the tab (derived during render, not in an effect).
  const [prevDefault, setPrevDefault] = useState(defaultValue);
  if (defaultValue !== prevDefault) {
    setPrevDefault(defaultValue);
    if (defaultValue) setInternal(defaultValue);
  }
  const activeTab = value !== undefined ? value : internal;

  const handleTabChange = (val) => {
    setInternal(val);
    if (onValueChange) onValueChange(val);
  };

  return (
    <TabsContext.Provider value={{ activeTab, handleTabChange }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  );
};

export const TabsList = ({ children, className = '' }) => (
  <div className={`inline-flex gap-1 p-1 bg-surface-alt rounded-xl ${className}`}>
    {children}
  </div>
);

export const TabsTrigger = ({ value, children, className = '' }) => {
  const { activeTab, handleTabChange } = useContext(TabsContext);
  const isActive = activeTab === value;

  return (
    <button 
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={() => handleTabChange(value)}
      className={`px-4 py-2 rounded-md font-medium text-sm transition-colors duration-200 ${
        isActive 
          ? 'bg-white text-ink border border-line-strong' 
          : 'text-muted-ink hover:text-ink'
      } ${className}`}
    >
      {children}
    </button>
  );
};

export const TabsContent = ({ value, children, className = '' }) => {
  const { activeTab } = useContext(TabsContext);
  
  if (activeTab !== value) return null;

  return (
    <div className={`mt-6 ${className}`}>
      {children}
    </div>
  );
};
