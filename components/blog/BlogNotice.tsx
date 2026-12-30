export function BlogNotice({ message }: { message: string }) {
  return (
    <div className="glass-panel rounded-2xl p-10 text-center">
      <p className="font-mono text-sm tracking-widest text-text-secondary uppercase">{message}</p>
    </div>
  );
}
