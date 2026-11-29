type TextFieldProps = {
  name: string;
  label: string;
  id?: string;
  type?: string;
  error?: string;
  defaultValue?: string;
  autoComplete?: string;
  maxLength?: number;
  className?: string;
  labelAside?: React.ReactNode;
};

export function TextField({
  name,
  label,
  id = name,
  type = "text",
  error,
  defaultValue,
  autoComplete,
  maxLength,
  className = "mb-4",
  labelAside,
}: TextFieldProps) {
  const errorId = `${id}-error`;
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="label">
          {label}
        </label>
        {labelAside && <span className="text-[13px]">{labelAside}</span>}
      </div>
      <input
        id={id}
        name={name}
        type={type}
        className="input"
        defaultValue={defaultValue}
        autoComplete={autoComplete}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
      />
      <FieldError id={errorId} message={error} />
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="field-error">
      {message}
    </p>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="form-error">
      {message}
    </p>
  );
}

export function FormSuccess({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="status" className="form-success">
      {message}
    </p>
  );
}
