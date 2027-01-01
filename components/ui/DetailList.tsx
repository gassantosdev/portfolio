type Detail = { term: string; text: string; isHighlighted?: boolean };

export function DetailList({ details }: { details: Detail[] }) {
  return (
    <dl className="m-0 flex flex-col gap-3.5">
      {details.map(({ term, text, isHighlighted }) => (
        <div data-reveal key={term}className="sm:flex sm:gap-8">
          <dt className="font-semibold sm:w-[130px] sm:flex-none">{term}</dt>
          <dd
            className={`m-0 min-w-0 sm:flex-1 ${isHighlighted ? "text-text-primary" : "text-text-secondary"}`}
          >
            {text}
          </dd>
        </div>
      ))}
    </dl>
  );
}
