import { Icon } from '@/components/icons';

export function Pager({
  page,
  pages,
  total,
  onChange,
}: {
  page: number;
  pages: number;
  total: number;
  onChange: (page: number) => void;
}) {
  const buttonClass =
    'inline-flex min-h-10 items-center gap-1 rounded-lg border border-line bg-surface px-3 font-semibold transition-colors hover:border-brand disabled:cursor-not-allowed disabled:opacity-40';
  return (
    <nav
      aria-label="Paginação"
      className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm"
    >
      <p className="text-muted">
        {total} {total === 1 ? 'registro' : 'registros'} · página {page} de {pages}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          className={buttonClass}
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          <Icon name="chevronRight" className="size-4 rotate-180" /> Anterior
        </button>
        <button
          type="button"
          className={buttonClass}
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
        >
          Próxima <Icon name="chevronRight" className="size-4" />
        </button>
      </div>
    </nav>
  );
}

export function SearchField({
  value,
  onChange,
  label,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder: string;
}) {
  return (
    <label className="relative block w-full min-w-0 sm:w-auto sm:flex-1 sm:max-w-sm">
      <span className="sr-only">{label}</span>
      <Icon
        name="search"
        className="pointer-events-none absolute top-1/2 left-3.5 z-10 size-5 -translate-y-1/2 text-muted"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-11 w-full rounded-xl border border-line bg-surface pr-3 pl-11 placeholder:text-muted hover:border-brand/50"
      />
    </label>
  );
}
