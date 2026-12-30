type CommentFieldProps = {
  name: string;
  label: string;
  placeholder: string;
  value: string;
  max: number;
  onChange: (value: string) => void;
  onFocus: () => void;
  multiline?: boolean;
  required?: boolean;
  minLength?: number;
  error?: string;
};

const CONTROL_CLASSES =
  "w-full border-2 bg-bg-primary px-5 text-text-primary focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-accent";

export function CommentField(props: CommentFieldProps) {
  const { name, label, value, max, onChange, multiline = false, error } = props;
  const counterId = `${name}-counter`;
  const errorId = `${name}-error`;
  const controlProps = {
    id: name,
    name,
    value,
    maxLength: max,
    minLength: props.minLength,
    required: props.required,
    placeholder: props.placeholder,
    onFocus: props.onFocus,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${counterId} ${errorId}` : counterId,
  };
  const border = error ? "border-danger" : "border-field";

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-4 text-base text-text-secondary">
        <label htmlFor={name}>{label}</label>
        <span id={counterId} className={value.length >= max ? "text-danger" : ""} aria-live="polite">
          {value.length}/{max}
        </span>
      </div>

      {multiline ? (
        <textarea
          {...controlProps}
          rows={5}
          onChange={(event) => onChange(event.target.value)}
          className={`${CONTROL_CLASSES} ${border} rounded-[28px] py-4`}
        />
      ) : (
        <input
          {...controlProps}
          type="text"
          onChange={(event) => onChange(event.target.value)}
          className={`${CONTROL_CLASSES} ${border} min-h-12 rounded-full`}
        />
      )}

      {error && (
        <p id={errorId} role="alert" className="mt-2 text-base text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
