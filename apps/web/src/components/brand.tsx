import Link from 'next/link';

export function Logo({ href = '/' }: { href?: string }) {
  return (
    <Link
      href={href}
      aria-label="Conectaê"
      className="font-display text-2xl font-extrabold text-ink"
    >
      Conecta<span className="ml-0.5 rounded-md bg-sun px-1.5 pb-0.5 text-[#12261f]">ê</span>
    </Link>
  );
}

export function DemoNote({ children }: { children?: React.ReactNode }) {
  return (
    <p className="bg-ink px-4 py-2 text-center text-sm text-white">
      Demonstração com pessoas e valores fictícios. Nada é cobrado nem enviado. {children}
    </p>
  );
}
