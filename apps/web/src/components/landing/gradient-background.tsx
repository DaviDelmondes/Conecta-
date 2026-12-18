// Cada mancha já é um gradiente suave, então dispensa `filter: blur` (caro no celular).
// Os atrasos negativos fazem cada loop começar em um ponto diferente.
const blobs = [
  { color: '#4c1d95', box: 'top-[10%] left-[38%] h-[95%] w-[75%]', seconds: 22 },
  { color: '#1d4ed8', box: '-top-[35%] left-[42%] h-[105%] w-[75%]', seconds: 19 },
  { color: '#00c8f5', box: '-top-[50%] left-[56%] h-[100%] w-[60%]', seconds: 16 },
  { color: '#be185d', box: 'top-[58%] left-[58%] h-[75%] w-[55%]', seconds: 20 },
  { color: '#f97316', box: 'top-[62%] left-[70%] h-[80%] w-[55%]', seconds: 17 },
];

/** Fundo "mesh": preto à esquerda, azul no alto, roxo no meio e laranja embaixo à direita. */
export function GradientBackground() {
  return (
    <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden bg-black">
      {blobs.map((blob, index) => (
        <div
          key={blob.color}
          className={`absolute motion-safe:animate-drift ${blob.box}`}
          style={{
            background: `radial-gradient(closest-side, ${blob.color}, color-mix(in srgb, ${blob.color} 55%, transparent) 40%, color-mix(in srgb, ${blob.color} 16%, transparent) 72%, transparent)`,
            animationDuration: `${blob.seconds}s`,
            animationDelay: `${index * -5}s`,
          }}
        />
      ))}
      {/* Escurece a área do texto para manter o contraste. */}
      <div className="absolute inset-0 bg-black/45 lg:bg-transparent lg:bg-linear-to-r lg:from-black/70 lg:via-black/40 lg:to-transparent" />
    </div>
  );
}
