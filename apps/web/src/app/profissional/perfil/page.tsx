'use client';

import { Badge, Empty, Facts, PageHeader, Rating, Section } from '@/components/ui';
import { ratingOf } from '@/lib/demo/domain';
import { userName, usePanel } from '@/lib/demo/store';
import { formatDate, professionalLabels } from '@/lib/labels';

export default function ProfilePage() {
  const { state, user } = usePanel();
  const profile = state.professionals.find((item) => item.userId === user.id);
  if (!profile) return <Empty>Perfil não encontrado.</Empty>;
  const reviews = state.reviews.filter((item) => item.targetId === user.id);
  return (
    <>
      <PageHeader
        title={user.companyName ?? user.name}
        description={
          <>
            <Badge label={professionalLabels[profile.status]} />
            <Rating value={ratingOf(state, user.id)} />
          </>
        }
      />
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Section title="O que os clientes veem">
          <p className="font-semibold">{profile.headline}</p>
          <p className="mt-2 mb-5">{profile.bio}</p>
          <Facts
            items={[
              ['Cidade', profile.city],
              [
                'Categorias',
                state.categories
                  .filter((item) => profile.categoryIds.includes(item.id))
                  .map((item) => item.name)
                  .join(', '),
              ],
            ]}
          />
        </Section>
        <Section title="Documentos">
          <ul className="space-y-2">
            {profile.documents.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
          <p className="mt-4 text-muted">Visíveis só para você e para a equipe Conectaê.</p>
        </Section>
        <Section title="Avaliações recebidas">
          {reviews.length === 0 ? (
            <p className="text-muted">Você recebe avaliações depois de concluir serviços.</p>
          ) : (
            <ul className="space-y-5">
              {reviews.map((review) => (
                <li key={review.id}>
                  <p className="font-semibold">Nota {review.rating} de 5</p>
                  {review.comment && <p className="mt-1">{review.comment}</p>}
                  <p className="mt-1 text-sm text-muted">
                    {userName(state, review.authorId)}, {formatDate(review.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </>
  );
}
