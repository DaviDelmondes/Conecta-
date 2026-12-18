import { Icon } from '@/components/icons';
import { whatsappHref } from '@/content/site';

/** Aparece só quando o número estiver em `content/site.ts`; fica acima do botão do chat. */
export function WhatsappButton() {
  const href = whatsappHref();
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed right-5 bottom-24 z-40 grid size-14 place-items-center rounded-full bg-[#1fa855] text-white shadow-[0_12px_30px_-8px_rgb(0_0_0/0.6)] transition-transform motion-safe:hover:scale-105"
    >
      <Icon name="chat" className="size-7" />
      <span className="sr-only">Falar no WhatsApp (abre em nova aba)</span>
    </a>
  );
}
