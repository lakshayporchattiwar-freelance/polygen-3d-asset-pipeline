export default function SelectField({
  label,
  id,
  options = [],
  value,
  onChange,
  hint,
  ...props
}) {
  return (
    <div className="ui-field">
      {label && <label htmlFor={id}>{label}</label>}

      <select
        id={id}
        className="ui-select"
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {hint && <small className="ui-field__hint">{hint}</small>}
    </div>
  );
}
