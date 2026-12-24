import { useToasts } from './toasts';

export function Toasts() {
  const toasts = useToasts();
  if (toasts.length === 0) return null;
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((x) => (
        <p key={x.id} className={`toast toast-${x.kind}`}>
          {x.text}
        </p>
      ))}
    </div>
  );
}
