'use client';

import Link from 'next/link';
import { useState } from 'react';
import { z } from 'zod';
import { Logo } from '@/components/brand';
import { Icon } from '@/components/icons';
import { footer } from '@/content/landing';
import { site } from '@/content/site';
import { subscribeNewsletter } from '@/lib/newsletter';
import { useForm } from '@/lib/use-form';

const socialLabels: Record<keyof typeof site.social, string> = {
  instagram: 'Instagram',
  linkedin: 'LinkedIn',
  facebook: 'Facebook',
};

const schema = z.object({ email: z.email('Informe um e-mail válido.') });

export function SiteFooter() {
  const [message, setMessage] = useState<string | null>(null);
  const { errors, formProps } = useForm(schema, ({ email }) => {
    void subscribeNewsletter(email).then((result) => setMessage(result.message));
  });
  const socials = (Object.keys(site.social) as (keyof typeof site.social)[]).filter(
    (key) => site.social[key],
  );

  return (
    <footer className="theme-dark relative isolate overflow-hidden border-t border-white/10 bg-black">
      <div
        aria-hidden
        className="absolute bottom-0 left-1/2 -z-10 h-64 w-[70rem] -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(124_58_237/0.25),transparent)]"
      />
      <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-16 pb-10 md:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)_1.4fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-muted">{footer.description}</p>
          {socials.length > 0 && (
            <ul className="mt-5 flex gap-3">
              {socials.map((key) => (
                <li key={key}>
                  <a
                    href={site.social[key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm transition-colors hover:border-[#a78bfa]"
                  >
                    <Icon name="link" className="size-4" />
                    {socialLabels[key]}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        {footer.columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="font-semibold">{column.title}</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-muted transition-colors hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div>
          <h2 className="font-semibold">{footer.newsletter.title}</h2>
          <p className="mt-4 text-sm text-muted">{footer.newsletter.text}</p>
          <form {...formProps} className="mt-4 space-y-2">
            <label htmlFor="newsletter" className="sr-only">
              Seu e-mail
            </label>
            <input
              id="newsletter"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="seu@email.com"
              aria-invalid={errors.email ? true : undefined}
              aria-describedby="newsletter-help"
              className="h-11 w-full rounded-xl border border-white/20 bg-white/5 px-3.5 placeholder:text-white/40 aria-invalid:border-red-300"
            />
            <button
              type="submit"
              className="bg-linear-to-r from-[#7c3aed] to-[#c026d3] h-11 w-full rounded-xl font-semibold text-white"
            >
              {footer.newsletter.button}
            </button>
            <p id="newsletter-help" role="status" className="text-sm text-muted">
              {errors.email ?? message}
            </p>
          </form>
        </div>
      </div>
      <p className="mx-auto max-w-6xl border-t border-white/10 px-5 py-6 text-sm text-muted">
        © {new Date().getFullYear()} {footer.copyright}
      </p>
    </footer>
  );
}
