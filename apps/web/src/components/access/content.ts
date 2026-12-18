/**
 * Textos e imagens das telas de acesso. Para usar uma ilustração própria, coloque o arquivo em
 * `apps/web/public/ilustracoes/` e informe o caminho em `image` (ex.: '/ilustracoes/login.png').
 */
export interface AccessScreen {
  title: string;
  subtitle: string;
  illustration: 'laptop' | 'profile';
  image: string | null;
}

export const accessScreens: Record<string, AccessScreen> = {
  '/entrar': {
    title: 'Bem-vindo de volta!',
    subtitle: 'Acesse sua conta e acompanhe seus atendimentos.',
    illustration: 'laptop',
    image: null,
  },
  '/cadastro': {
    title: 'Crie sua conta',
    subtitle: 'É rápido, seguro e gratuito.',
    illustration: 'profile',
    image: null,
  },
  '/recuperar-senha': {
    title: 'Esqueceu a senha?',
    subtitle: 'Acontece. Vamos ajudar você a voltar.',
    illustration: 'laptop',
    image: null,
  },
  '/convite': {
    title: 'Boas-vindas à equipe',
    subtitle: 'Crie sua senha para ver os atendimentos atribuídos a você.',
    illustration: 'profile',
    image: null,
  },
};
