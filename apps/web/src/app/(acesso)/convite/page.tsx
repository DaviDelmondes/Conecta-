'use client';

import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { useQuery } from '@/lib/use-query';
import {
  Button,
  ButtonLink,
  Choice,
  Empty,
  FieldGroup,
  Input,
  PageHeader,
  Textarea,
} from '@/components/ui';
import { acceptInvite } from '@/lib/demo/domain';
import { run, signInAs, useDemo } from '@/lib/demo/store';
import { fileNames, required, useForm } from '@/lib/use-form';

const schema = z.object({
  headline: required('Resuma o que você faz.', 100),
  bio: required('Conte como você trabalha.', 1_000),
  city: required('Informe sua cidade.', 80),
  categoryIds: z.array(z.string()).min(1, 'Escolha pelo menos uma categoria.'),
  documents: fileNames.refine((files) => files.length > 0, 'Anexe pelo menos um documento.'),
});

export default function InvitePage() {
  const token = useQuery('token');
  const router = useRouter();
  const { ready, state } = useDemo();
  const invite = state.invites.find((item) => item.token === token && item.status === 'SENT');
  const categories = state.categories.filter((item) => item.active);
  const { errors, formProps } = useForm(
    schema,
    (profile) => {
      if (!invite) return;
      if (run((s) => acceptInvite(s, token, profile), 'Cadastro enviado')) {
        signInAs(invite.userId);
        router.push('/profissional');
      }
    },
    ['categoryIds', 'documents'],
  );

  if (!ready) return <p className="text-muted">Carregando…</p>;
  if (!invite) {
    return (
      <Empty action={<ButtonLink href="/entrar">Ir para a entrada</ButtonLink>}>
        Este convite não existe, já foi usado ou foi cancelado. Peça um novo à equipe Conectaê.
      </Empty>
    );
  }

  return (
    <>
      <PageHeader
        title={`Boas-vindas, ${invite.name}`}
        description="Complete seu cadastro. A administração confirma os dados antes de liberar as oportunidades."
      />
      <form {...formProps} className="space-y-5">
        <Input
          label="O que você faz"
          name="headline"
          placeholder="Ex.: Manutenção de notebooks"
          error={errors.headline}
        />
        <Textarea label="Como você trabalha" name="bio" error={errors.bio} />
        <Input label="Cidade" name="city" autoComplete="address-level2" error={errors.city} />
        {categories.length === 1 ? (
          <input type="hidden" name="categoryIds" value={categories[0]?.id} />
        ) : (
          <FieldGroup legend="Categorias em que atua" error={errors.categoryIds}>
            {categories.map((category) => (
              <Choice key={category.id} name="categoryIds" value={category.id}>
                {category.name}
              </Choice>
            ))}
          </FieldGroup>
        )}
        <Input
          label="Documentos"
          name="documents"
          type="file"
          multiple
          accept=".pdf,image/*"
          error={errors.documents}
          hint="Só a equipe Conectaê e você terão acesso. Nesta demonstração, apenas o nome do arquivo é registrado."
        />
        <Button type="submit" className="w-full">
          Enviar cadastro
        </Button>
      </form>
    </>
  );
}
