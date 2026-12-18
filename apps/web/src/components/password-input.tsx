'use client';

import { useState, type ComponentProps } from 'react';
import { controlClass, describe, FieldFrame, type FieldProps } from '@/components/ui';

/** Campo de senha com botão para mostrar ou ocultar o que foi digitado. */
export function PasswordInput({
  label,
  error,
  hint,
  ...props
}: FieldProps & Omit<ComponentProps<'input'>, 'name' | 'type'>) {
  const [visible, setVisible] = useState(false);
  const field = { label, error, hint, name: props.name };
  return (
    <FieldFrame {...field}>
      <div className="relative">
        <input
          {...props}
          {...describe(field)}
          type={visible ? 'text' : 'password'}
          className={`${controlClass} pr-12`}
        />
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
          aria-pressed={visible}
          aria-controls={props.name}
          className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-xl text-muted transition-colors hover:text-brand"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {!visible && <path d="M4 4l16 16" />}
          </svg>
        </button>
      </div>
    </FieldFrame>
  );
}
