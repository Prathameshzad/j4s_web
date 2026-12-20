'use client';

import React, { useState, useRef, useEffect } from 'react';

export const DropdownMenu = ({ children, className = '' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggle = () => setIsOpen((prev) => !prev);
  const close = () => setIsOpen(false);

  return (
    <div className={`relative text-left ${className}`} ref={containerRef}>
      {React.Children.map(children, (child) => {
        if (!child) return null;

        // Robust matching for DropdownMenuTrigger and DropdownMenuContent
        const isTrigger = 
          child.type === DropdownMenuTrigger || 
          child.type?.isDropdownTrigger ||
          child.type?.name === 'DropdownMenuTrigger';

        const isContent = 
          child.type === DropdownMenuContent || 
          child.type?.isDropdownContent ||
          child.type?.name === 'DropdownMenuContent';

        if (isTrigger) {
          return React.cloneElement(child, {
            onClick: (e) => {
              child.props?.onClick?.(e);
              toggle();
            }
          });
        }

        if (isContent) {
          if (!isOpen) return null;
          return React.cloneElement(child, {
            align: child.props.align,
            onClick: (e) => {
              child.props?.onClick?.(e);
              // Auto-close menu when clicking a dropdown item unless explicitly prevented
              if (!e.defaultPrevented) {
                close();
              }
            }
          });
        }

        return child;
      })}
    </div>
  );
};

/**
 * @param {Object} props
 * @param {React.ReactNode} [props.children]
 * @param {React.ReactElement} [props.render]
 * @param {() => void} [props.onClick] injected by DropdownMenu
 */
export const DropdownMenuTrigger = ({ children, render, onClick }) => {
  const props = { onClick, ...(children?.props || {}) };
  if (render) return React.cloneElement(render, props);
  return <div className="cursor-pointer" onClick={onClick}>{children}</div>;
};
DropdownMenuTrigger.isDropdownTrigger = true;

export const DropdownMenuContent = ({ children, className = '', align, ...props }) => {
  const alignmentClass = align === 'end' ? 'right-0' : 'left-0';
  const hasPos = className.includes('top-') || className.includes('bottom-');
  const defaultPos = hasPos ? '' : 'top-full mt-2';

  return (
    <div className={`absolute z-50 rounded-xl bg-white shadow-lg border border-line-strong focus:outline-none dark:border-slate-800 dark:bg-slate-900 ${alignmentClass} ${defaultPos} ${className}`} {...props}>
      {children}
    </div>
  );
};
DropdownMenuContent.isDropdownContent = true;

/**
 * @param {Object} props
 * @param {React.ReactNode} [props.children]
 * @param {() => void} [props.onClick]
 * @param {string} [props.className]
 */
export const DropdownMenuItem = ({ children, onClick, className = '', ...props }) => {
  const hasCustomBg = className.includes('bg-') || className.includes('hover:bg-');
  const defaultStyle = hasCustomBg ? '' : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white';

  return (
    <div 
      onClick={onClick} 
      className={`flex items-center px-4 py-2 text-sm cursor-pointer transition-colors duration-150 rounded-xl ${defaultStyle} ${className}`} 
      {...props}
    >
      {children}
    </div>
  );
};

/**
 * @param {Object} props
 * @param {React.ReactNode} [props.children]
 * @param {string} [props.className]
 */
export const DropdownMenuLabel = ({ children, className = '', ...props }) => <div className={`px-4 py-2 text-xs font-bold text-muted-ink ${className}`} {...props}>{children}</div>;

/**
 * @param {Object} props
 * @param {string} [props.className]
 */
export const DropdownMenuSeparator = ({ className = '' }) => <div className={`h-px bg-gray-200 dark:bg-slate-700 my-1 ${className}`} />;

/**
 * @param {Object} props
 * @param {React.ReactNode} [props.children]
 */
export const DropdownMenuGroup = ({ children, ...props }) => <div {...props}>{children}</div>;
