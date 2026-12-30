import { contactFormContent } from "@/lib/contact-form-content";

type ContactOptionsProps = {
  selected: string;
  onSelect: (id: string) => void;
};

/** Botões de opção nativos: Tab entra no grupo e as setas trocam a escolha. */
export function ContactOptions({ selected, onSelect }: ContactOptionsProps) {
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="mb-1.5 p-0 text-base text-text-secondary">{contactFormContent.optionsLabel}</legend>
      <div className="flex flex-wrap gap-2">
        {contactFormContent.options.map(({ id, label }) => (
          <label
            key={id}
            className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-field bg-bg-primary px-4 text-base has-checked:border-accent has-checked:bg-bg-control"
          >
            <input
              type="radio"
              name="option"
              value={id}
              checked={selected === id}
              onChange={() => onSelect(id)}
              className="size-4 accent-accent focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-accent"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
