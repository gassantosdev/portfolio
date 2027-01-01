type UnderlinedTextProps = {
  children: string;
  className?: string;
};

/**
 * Texto de link com o sublinhado que se redesenha. O <span> de fora impede que o de
 * dentro vire bloco em um link flexível: a posição da linha conta com ele em linha.
 */
export function UnderlinedText({ children, className }: UnderlinedTextProps) {
  return (
    <span className={className}>
      <span className="link-redraw">{children}</span>
    </span>
  );
}
