const LINES = 17;

/** Linhas verticais que pulsam como um equalizador. Valores fixos: iguais no servidor e no cliente. */
export function EqualizerLines() {
  return (
    <div aria-hidden className="absolute inset-x-[12%] inset-y-0 flex items-center justify-between">
      {Array.from({ length: LINES }, (_, index) => {
        const fromCenter = Math.abs(index - (LINES - 1) / 2) / ((LINES - 1) / 2);
        const variation = ((index * 7) % 5) * 4;
        return (
          <span
            key={index}
            // No celular, metade das linhas.
            className={`w-px motion-safe:animate-equalize ${index % 2 ? 'max-sm:hidden' : ''}`}
            style={{
              height: `${100 - fromCenter * 22 - variation}%`,
              opacity: 1 - fromCenter * 0.5,
              backgroundImage:
                'linear-gradient(transparent, #8b3dff 20%, #a21caf 50%, #ef2b2b 80%, transparent)',
              animationDuration: `${2.2 + ((index * 5) % 7) * 0.35}s`,
              animationDelay: `${((index * 3) % 8) * -0.6}s`,
            }}
          />
        );
      })}
    </div>
  );
}
