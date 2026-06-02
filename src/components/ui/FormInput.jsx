import React from 'react';

export default function FormInput({ label, type = 'text', value, onChange, name, required = false, placeholder = '', className = '' }) {
  const inputClass = `form-control bg-dark text-light border-secondary ${className}`.trim();
  return (
    <div className="mb-3">
      {label && <label className="form-label">{label}</label>}
      <input
        className={inputClass}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        placeholder={placeholder}
      />
    </div>
  );
}
