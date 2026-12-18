/**
 * Configurações públicas do site. Tudo que estiver vazio fica escondido na página.
 * Nada aqui é segredo: vai para o navegador de quem visita.
 */
export const site = {
  /** Só dígitos, com DDI e DDD (ex.: '5511999999999'). Vazio esconde o botão flutuante e o CTA. */
  whatsappNumber: '',
  whatsappMessage: 'Olá! Vim pelo site da Conectaê e preciso de ajuda com TI.',
  /** Endereços completos dos perfis. Vazios ficam fora do rodapé. */
  social: {
    instagram: '',
    linkedin: '',
    facebook: '',
  },
  /** Ligue só quando houver depoimentos reais, autorizados pelos clientes. */
  testimonialsEnabled: false,
};

export const whatsappHref = (message: string = site.whatsappMessage) =>
  site.whatsappNumber
    ? `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`
    : null;
