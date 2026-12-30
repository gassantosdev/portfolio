export function BlogNotice({ message }: { message: string }) {
  return (
    <div className="rounded-[28px] bg-bg-secondary px-6 py-10 text-center">
      <p className="m-0 text-text-secondary">{message}</p>
    </div>
  );
}
