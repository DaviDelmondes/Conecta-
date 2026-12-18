/**
 * Inscrição em novidades. TODO: ligar na API quando houver onde guardar a lista, com
 * consentimento explícito (LGPD) e opção de sair em cada e-mail.
 */
export async function subscribeNewsletter(
  email: string,
): Promise<{ ok: boolean; message: string }> {
  void email;
  return { ok: false, message: 'As novidades por e-mail ainda não estão disponíveis.' };
}
