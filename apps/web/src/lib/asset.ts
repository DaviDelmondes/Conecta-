/** Caminho de um arquivo de `public/`, com o prefixo do GitHub Pages quando houver. */
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}${path}`;
