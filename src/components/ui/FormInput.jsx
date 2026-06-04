import React from 'react';

export default function FormInput({ label, type = 'text', value, onChange, name, required = false, placeholder = '', className = '', min, max, step, ...rest }) {
  const inputClass = `form-control form-control-dark ${className}`.trim();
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
        min={min}
        max={max}
        step={step}
        {...rest}
      />
    </div>
  );
}
