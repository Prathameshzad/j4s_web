import React from 'react';
import '../ui.css';

export const Table = ({ children, className = '', ...props }) => (
  <div className="w-full overflow-auto scrollbar-hide">
    <table className={`w-full border-collapse text-left ${className}`} {...props}>{children}</table>
  </div>
);

export const TableHeader = ({ children, className = '', ...props }) => (
  <thead className={`bg-muted/30 border-b border-border/50 ${className}`} {...props}>{children}</thead>
);

export const TableBody = ({ children, className = '', ...props }) => (
  <tbody className={`divide-y divide-border/30 ${className}`} {...props}>{children}</tbody>
);

export const TableRow = ({ children, className = '', ...props }) => (
  <tr className={`transition-colors duration-200 hover:bg-primary/[0.02] group/row ${className}`} {...props}>
    {children}
  </tr>
);

export const TableHead = ({ children, className = '', ...props }) => (
  <th className={`px-8 py-6 text-[10px] font-black text-muted-foreground uppercase tracking-[2px] align-middle ${className}`} {...props}>
    {children}
  </th>
);

export const TableCell = ({ children, className = '', ...props }) => (
  <td className={`px-8 py-5 text-sm font-bold text-foreground/80 align-middle tracking-tight ${className}`} {...props}>
    {children}
  </td>
);

