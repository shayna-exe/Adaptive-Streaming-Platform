import React from 'react';

export function Card({ title, children, className = '' }) {
  return (
    <div className={`panel overflow-hidden ${className}`}>
      {title && (
        <div className="panel-head">
          <span className="led" aria-hidden="true" />
          <h3 className="text-sm font-semibold tracking-wide text-gray-200">{title}</h3>
        </div>
      )}
      <div className="p-4">{children}</div>
    </div>
  );
}

export default Card;
