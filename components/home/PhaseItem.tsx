// Uma cor por fase, na ordem. O último trecho da linha termina arredondado e o último ponto é laranja.
// `data-step` vem de PhaseList; sem ele, a linha fica inteira e o destaque, em Produção.
const emptyWhenAhead = "group-data-[step=ahead]:bg-none group-data-[step=ahead]:bg-bg-control";
const emptyFromCurrent = `group-data-[step=current]:bg-none group-data-[step=current]:bg-bg-control ${emptyWhenAhead}`;
const highlight = "group-data-[step=current]:border-action";

const phaseStyles = [
  { line: `from-phase-1 to-phase-2 -bottom-[18px] ${emptyFromCurrent}`, dot: `border-phase-1 ${highlight}` },
  { line: `from-phase-2 to-phase-3 -bottom-[18px] ${emptyFromCurrent}`, dot: `border-phase-2 ${highlight}` },
  { line: `from-phase-3 to-phase-4 -bottom-[18px] ${emptyFromCurrent}`, dot: `border-phase-3 ${highlight}` },
  { line: `from-phase-4 to-phase-5 -bottom-[18px] ${emptyFromCurrent}`, dot: `border-phase-4 ${highlight}` },
  { line: `from-phase-5 to-phase-6 -bottom-[18px] ${emptyFromCurrent}`, dot: `border-phase-5 ${highlight}` },
  // O trecho de Produção é o fim da linha: continua cheio quando ela é a fase atual.
  {
    line: `from-phase-6 to-phase-7 bottom-0 rounded-b-full ${emptyWhenAhead}`,
    dot: "border-action group-data-[step=ahead]:border-phase-6",
  },
];

type PhaseItemProps = {
  position: number;
  name: string;
  text: string;
  delivery: string;
  deliveryLabel: string;
};

export function PhaseItem({ position, name, text, delivery, deliveryLabel }: PhaseItemProps) {
  const style = phaseStyles[position];

  return (
    <li data-reveal className="group relative pb-14 pl-12 last:pb-2 sm:pl-17">
      <span
        aria-hidden="true"
        data-phase-line
        className={`absolute top-[18px] left-2.5 w-3 bg-linear-to-b ${style.line}`}
      />
      <span
        aria-hidden="true"
        data-phase-dot
        className={`absolute top-0.5 left-0 size-8 rounded-full border-8 bg-bg-primary motion-safe:transition-[scale,border-color] motion-safe:duration-300 motion-safe:group-data-[step=current]:scale-115 ${style.dot}`}
      />
      {/* Em colunas, o nome parte de 220 px, o texto de 480 px, e a sobra se divide em 1:3. */}
      <div className="grid gap-2.5 lg:flex lg:gap-12">
        <h3 className="font-display m-0 min-w-0 text-[22px] leading-[1.25] tracking-[-0.025em] wrap-break-word sm:text-[28px] lg:flex-[1_1_220px]">
          {name}
        </h3>
        <div className="min-w-0 lg:flex-[3_1_480px]">
          <p className="mt-1 text-pretty">{text}</p>
          <p className="mt-2.5 text-pretty text-text-secondary">
            <span className="font-semibold text-text-primary">{deliveryLabel}</span> {delivery}
          </p>
        </div>
      </div>
    </li>
  );
}
