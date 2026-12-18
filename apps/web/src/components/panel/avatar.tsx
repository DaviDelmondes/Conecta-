/** Iniciais do nome até haver foto (a foto real virá do cadastro, em bucket privado). */
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');

export function Avatar({ name, className = 'size-10' }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={`${className} bg-brand-gradient grid shrink-0 place-items-center rounded-full font-semibold text-white`}
    >
      {initials(name)}
    </span>
  );
}
