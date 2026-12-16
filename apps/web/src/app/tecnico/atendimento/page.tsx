'use client';

import { z } from 'zod';
import { Reports } from '@/components/order-parts';
import {
  Badge,
  Button,
  Choice,
  Empty,
  Facts,
  Input,
  Notice,
  PageHeader,
  Section,
  Textarea,
} from '@/components/ui';
import {
  finishService,
  reportExtra,
  startService,
  toggleChecklist,
  viewOrderAsTechnician,
  type TechnicianOrderView,
} from '@/lib/demo/domain';
import { run, usePanel } from '@/lib/demo/store';
import { formatDateTime, formatVisit, modeLabels, orderLabels } from '@/lib/labels';
import { fileNames, required, useForm } from '@/lib/use-form';
import { useQuery } from '@/lib/use-query';

const noticeLabels = {
  OPEN: { text: 'Com a administração', tone: 'attention' },
  QUOTED: { text: 'Orçamento enviado', tone: 'info' },
  DISMISSED: { text: 'Sem complemento', tone: 'neutral' },
} as const;

function ExtraNotices({ order }: { order: TechnicianOrderView }) {
  const { errors, formProps } = useForm(
    z.object({ extraText: required('Descreva o que encontrou.', 1_000) }),
    ({ extraText }) =>
      run((s, ctx) => reportExtra(s, ctx, order.id, extraText), 'Aviso enviado à administração'),
  );
  const canReport =
    order.status === 'IN_PROGRESS' && !order.extraNotices.some((item) => item.status === 'OPEN');
  if (order.extraNotices.length === 0 && !canReport) return null;
  return (
    <Section title="Precisa de algo além do contratado?">
      <ul className="space-y-3">
        {order.extraNotices.map((item) => (
          <li key={item.id}>
            <Badge label={noticeLabels[item.status]} /> <span>{item.text}</span>
          </li>
        ))}
      </ul>
      {canReport && (
        <form {...formProps} className="mt-4 space-y-4">
          <Textarea
            label="O que encontrou"
            name="extraText"
            error={errors.extraText}
            hint="A administração define o valor e pede a aprovação do cliente. Não execute antes disso."
          />
          <Button type="submit" variant="secondary">
            Avisar a administração
          </Button>
        </form>
      )}
    </Section>
  );
}

function ReportForm({ order }: { order: TechnicianOrderView }) {
  const { errors, formProps } = useForm(
    z.object({
      summary: required('Descreva o que foi feito.'),
      recommendations: z.string().trim().max(1_000),
      photos: fileNames,
    }),
    (data) =>
      run(
        (s, ctx) => finishService(s, ctx, order.id, data),
        'Atendimento encerrado. O cliente vai confirmar.',
      ),
    ['photos'],
  );
  const blocked =
    order.waitingAdditional || order.extraNotices.some((item) => item.status === 'OPEN');
  return (
    <Section title="Relatório final">
      <form {...formProps} className="space-y-4">
        <Textarea
          label="O que foi feito"
          name="summary"
          error={errors.summary}
          hint="O cliente recebe este texto. Não inclua senhas nem dados pessoais."
        />
        <Textarea label="Recomendações (opcional)" name="recommendations" rows={2} />
        <Input
          label="Fotos do serviço (opcional)"
          name="photos"
          type="file"
          multiple
          accept="image/*"
          hint="Evite mostrar arquivos ou dados do cliente."
        />
        {blocked && <Notice>Só dá para encerrar depois de resolver o complemento.</Notice>}
        <Button type="submit" disabled={blocked}>
          Encerrar atendimento
        </Button>
      </form>
    </Section>
  );
}

export default function TechnicianOrderPage() {
  const id = useQuery('id');
  const { state, user } = usePanel();
  const order = viewOrderAsTechnician(state, user.id, id);
  if (!order) return <Empty>Atendimento não encontrado entre os atribuídos a você.</Empty>;
  const { personal } = order;
  const working = order.status === 'IN_PROGRESS';

  return (
    <>
      <PageHeader
        title={order.title}
        back={{ href: '/tecnico', label: 'meus atendimentos' }}
        description={
          <>
            <Badge label={orderLabels[order.status]} />
            <span>Pedido {order.number}</span>
          </>
        }
      >
        {order.status === 'SCHEDULED' && (
          <Button onClick={() => run((s, ctx) => startService(s, ctx, id), 'Atendimento iniciado')}>
            Iniciar atendimento
          </Button>
        )}
      </PageHeader>
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <Section title="Dados do atendimento">
            <Facts
              items={[
                ['Quando', formatVisit(order.startsAt)],
                ['Forma', modeLabels[order.mode]],
                ...(personal
                  ? ([
                      ['Cliente', personal.clientName],
                      ...(personal.address ? [['Endereço', personal.address]] : []),
                      ['Acesso e backup autorizados', formatDateTime(personal.authorizedAt)],
                    ] as [string, string][])
                  : []),
              ]}
            />
            {!personal && (
              <p className="mt-4 text-muted">
                Os dados do cliente ficam disponíveis só durante o atendimento.
              </p>
            )}
          </Section>
          <Section title="O que fazer">
            <p>{order.scope}</p>
            {personal && (
              <p className="mt-4 whitespace-pre-line">
                <strong>Relato do cliente:</strong> {personal.description}
              </p>
            )}
            {personal && personal.photos.length > 0 && (
              <p className="mt-2 text-muted">Fotos: {personal.photos.join(', ')}</p>
            )}
          </Section>
        </div>
        <div className="space-y-6">
          {order.checklist.length > 0 && (
            <Section title="Checklist">
              <div className="space-y-3">
                {order.checklist.map((item, index) => (
                  <Choice
                    key={item.text}
                    name={`check-${index}`}
                    checked={item.done}
                    disabled={!working}
                    onChange={() => run((s, ctx) => toggleChecklist(s, ctx, id, index))}
                  >
                    {item.text}
                  </Choice>
                ))}
              </div>
            </Section>
          )}
          <ExtraNotices order={order} />
          {working && <ReportForm order={order} />}
          <Reports reports={order.reports} />
        </div>
      </div>
    </>
  );
}
