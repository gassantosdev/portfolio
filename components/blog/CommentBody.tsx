type CommentBodyProps = {
  body: string;
  className?: string;
};

export function CommentBody({ body, className = "" }: CommentBodyProps) {
  return <p className={`whitespace-pre-wrap ${className}`.trim()}>{body}</p>;
}
