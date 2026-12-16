import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import type { Label, Tone } from '@/lib/labels';

type Variant = 'primary' | 'secondary' | 'danger';

const variants: Record<Variant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-dark',
  secondary: 'border border-line bg-white text-ink hover:border-brand hover:text-brand',
  danger: 'border border-danger/40 bg-white text-danger hover:bg-danger hover:text-white',
};

const buttonClass = (variant: Variant, className = '') =>
  `inline-flex min-h-11 items-center justify-center rounded-lg px-4 py-2 text-center font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`;

export function Button({
  variant = 'primary',
  className,
  type = 'button',
  ...props
}: ComponentProps<'button'> & { variant?: Variant }) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />;
}

export function ButtonLink({
  variant = 'primary',
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; className?: string }) {
  return <Link className={buttonClass(variant, className)} {...props} />;
}

const tones: Record<Tone, string> = {
  neutral: 'bg-mist text-muted',
  info: 'bg-sky-100 text-sky-900',
  attention: 'bg-sun/35 text-[#5c4300]',
  success: 'bg-emerald-100 text-emerald-900',
  danger: 'bg-red-100 text-red-900',
};

export function Badge({ label }: { label: Label }) {
  return (
    <span
      className={`inline-block rounded-md px-2 py-0.5 text-sm font-semibold whitespace-nowrap ${tones[label.tone]}`}
    >
      {label.text}
    </span>
  );
}

export function PageHeader({
  title,
  description,
  back,
  children,
}: {
  title: string;
  description?: ReactNode;
  back?: { href: string; label: string };
  children?: ReactNode;
}) {
  return (
    <header className="mb-8">
      {back && (
        <Link href={back.href} className="mb-3 inline-block font-medium text-brand hover:underline">
          Voltar para {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          {description && (
            <div className="mt-2 flex max-w-2xl flex-wrap items-center gap-x-3 gap-y-1 text-muted">
              {description}
            </div>
          )}
        </div>
        {children && <div className="flex flex-wrap gap-3">{children}</div>}
      </div>
    </header>
  );
}

export function Section({
  title,
  children,
  className = '',
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-xl border border-line p-5 ${className}`}>
      <h2 className="mb-4 text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export function Empty({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-xl bg-mist px-6 py-10 text-center text-muted">
      <p className="mx-auto max-w-md">{children}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** Aviso que pede atenção ou ação. */
export function Notice({
  tone = 'attention',
  children,
}: {
  tone?: 'attention' | 'danger' | 'neutral';
  children: ReactNode;
}) {
  const color = {
    attention: 'bg-sun/25',
    danger: 'bg-red-50 text-red-900',
    neutral: 'bg-mist',
  }[tone];
  return <div className={`rounded-xl px-5 py-4 ${color}`}>{children}</div>;
}

export function ListRow({
  href,
  title,
  meta,
  aside,
}: {
  href: string;
  title: string;
  meta: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-4 transition-colors hover:bg-mist"
      >
        <span className="min-w-0">
          <span className="block font-semibold">{title}</span>
          <span className="block text-muted">{meta}</span>
        </span>
        {aside && <span className="flex flex-wrap items-center gap-3">{aside}</span>}
      </Link>
    </li>
  );
}

export function List({ children }: { children: ReactNode }) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line">
      {children}
    </ul>
  );
}

export function Facts({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="space-y-3">
      {items.map(([term, value]) => (
        <div key={term} className="flex flex-wrap justify-between gap-x-4">
          <dt className="text-muted">{term}</dt>
          <dd className="font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line">
      <table className="w-full text-left">
        <thead className="bg-mist text-sm text-muted">
          <tr>
            {head.map((title) => (
              <th key={title} scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line [&_td]:px-4 [&_td]:py-3 [&_td]:align-top">
          {children}
        </tbody>
      </table>
    </div>
  );
}

export function Rating({ value }: { value: { average: number; count: number } | null }) {
  if (!value) return <span className="text-muted">Sem avaliações ainda</span>;
  const average = value.average.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  return (
    <span>
      <span aria-hidden className="text-[#b98900]">
        ★
      </span>{' '}
      <strong>{average}</strong>
      <span className="text-muted">
        {' '}
        ({value.count} {value.count === 1 ? 'avaliação' : 'avaliações'})
      </span>
    </span>
  );
}

// ---------------------------------------------------------------- formulários

const controlClass =
  'block w-full rounded-lg border border-[#8fa39a] bg-white px-3 py-2.5 text-ink placeholder:text-muted/80 aria-invalid:border-danger';

interface FieldProps {
  label: string;
  name: string;
  error?: string;
  hint?: string;
}

function FieldFrame({ label, name, error, hint, children }: FieldProps & { children: ReactNode }) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block font-medium">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={`${name}-help`} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${name}-help`} className="mt-1.5 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

const describe = ({ name, error, hint }: FieldProps) => ({
  id: name,
  name,
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error || hint ? `${name}-help` : undefined,
});

export function Input({
  label,
  error,
  hint,
  ...props
}: FieldProps & Omit<ComponentProps<'input'>, 'name'>) {
  const field = { label, error, hint, name: props.name };
  return (
    <FieldFrame {...field}>
      <input {...props} {...describe(field)} className={controlClass} />
    </FieldFrame>
  );
}

export function Textarea({
  label,
  error,
  hint,
  ...props
}: FieldProps & Omit<ComponentProps<'textarea'>, 'name'>) {
  const field = { label, error, hint, name: props.name };
  return (
    <FieldFrame {...field}>
      <textarea rows={4} {...props} {...describe(field)} className={controlClass} />
    </FieldFrame>
  );
}

export function Select({
  label,
  error,
  hint,
  children,
  ...props
}: FieldProps & Omit<ComponentProps<'select'>, 'name'>) {
  const field = { label, error, hint, name: props.name };
  return (
    <FieldFrame {...field}>
      <select {...props} {...describe(field)} className={controlClass}>
        {children}
      </select>
    </FieldFrame>
  );
}

export function Choice({
  type = 'checkbox',
  children,
  ...props
}: Omit<ComponentProps<'input'>, 'type'> & { type?: 'checkbox' | 'radio' }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-line px-4 py-3 has-checked:border-brand has-checked:bg-mist">
      <input type={type} className="mt-1 size-4 shrink-0 accent-brand" {...props} />
      <span>{children}</span>
    </label>
  );
}

export function FieldGroup({
  legend,
  error,
  children,
}: {
  legend: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 font-medium">{legend}</legend>
      <div className="grid gap-3 sm:grid-cols-2">{children}</div>
      {error && <p className="mt-1.5 text-sm font-medium text-danger">{error}</p>}
    </fieldset>
  );
}
