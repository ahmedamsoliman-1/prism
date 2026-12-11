export function BeatLabel({
  n,
  name,
  id,
}: {
  n: string;
  name: string;
  id?: string;
}) {
  return (
    <div id={id} className="flex items-center gap-3">
      <span className="mono-label">{n}</span>
      <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
      <span className="mono-label">{name}</span>
    </div>
  );
}
