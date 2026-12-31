type FormFieldProps = {
  name: string;
  /** Só quando o nome do campo não serve de id na página. */
  id?: string;
  label: string;
  placeholder?: string;
  value: string;
  max: number;
  onChange: (value: string) => void;
  onFocus?: () => void;
  type?: "text" | "email";
  autoComplete?: string;
  multiline?: boolean;
  required?: boolean;
  minLength?: number;
  hideCounter?: boolean;
  error?: string;
};

const CONTROL_CLASSES =
  "w-full border-2 bg-bg-primary px-5 text-text-primary focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-accent";

export function FormField(props: FormFieldProps) {
  const { name, id = name, label, value, max, onChange, multiline = false, error } = props;
  const counterId = props.hideCounter ? undefined : `${id}-counter`;
  const errorId = error ? `${id}-error` : undefined;
  const controlProps = {
    id,
    name,
    value,
    maxLength: max,
    minLength: props.minLength,
    required: props.required,
    placeholder: props.placeholder,
    autoComplete: props.autoComplete,
    onFocus: props.onFocus,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": [counterId, errorId].filter(Boolean).join(" ") || undefined,
  };
  const border = error ? "border-danger" : "border-field";

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-4 text-base text-text-secondary">
        <label htmlFor={id}>{label}</label>
        {counterId && (
          <span id={counterId} className={value.length >= max ? "text-danger" : ""} aria-live="polite">
            {value.length}/{max}
          </span>
        )}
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
          type={props.type ?? "text"}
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
