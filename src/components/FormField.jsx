// فیلد فرم بوت‌استرپ با نمایش خطای اعتبارسنجی.
// خطا فقط بعد از اینکه کاربر فیلد را لمس کرده یا فرم را ارسال کرده نمایش داده می‌شود.
export default function FormField({ id, label, error, show, hint, as = 'input', children, ...inputProps }) {
  const invalid = show && !!error
  const className = `${as === 'select' ? 'form-select' : 'form-control'} ${invalid ? 'is-invalid' : ''} ${
    show && !error ? 'is-valid' : ''
  }`
  const describedBy = [hint ? `${id}-hint` : null, invalid ? `${id}-error` : null].filter(Boolean).join(' ') || undefined
  const Tag = as
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      <Tag id={id} name={id} className={className} aria-invalid={invalid} aria-describedby={describedBy} {...inputProps}>
        {children}
      </Tag>
      {hint && !invalid && (
        <div id={`${id}-hint`} className="form-text">
          {hint}
        </div>
      )}
      {invalid && (
        <div id={`${id}-error`} className="invalid-feedback">
          {error}
        </div>
      )}
    </div>
  )
}
