import { describe, expect, it } from 'vitest';
import { chat, matchText, summaryText, whatsappText } from './chat';

const topicOf = (text: string) => {
  const match = matchText(text);
  return match?.kind === 'topic' ? match.topic.id : (match?.kind ?? null);
};

describe('chat: palavras-chave', () => {
  it('ignora acentos e maiúsculas', () => {
    expect(topicOf('Quero FORMATAÇÃO')).toBe('formatacao');
    expect(topicOf('preciso formatar')).toBe('formatacao');
    expect(topicOf('meu Windows travou')).toBe('formatacao');
  });

  it('reconhece manutenção, redes e programas', () => {
    expect(topicOf('notebook muito lento')).toBe('manutencao');
    expect(topicOf('está esquentando demais')).toBe('manutencao');
    expect(topicOf('o Wi-Fi caiu')).toBe('redes');
    expect(topicOf('sem internet')).toBe('redes');
    expect(topicOf('instalar o roteador novo')).toBe('redes');
    expect(topicOf('instalar o Office')).toBe('programas');
  });

  it('reconhece acompanhar pedido e outros serviços', () => {
    expect(topicOf('quero acompanhar meu pedido')).toBe('track');
    expect(topicOf('preciso de um orçamento')).toBe('outros');
    expect(topicOf('quero fazer um pedido de formatação')).toBe('formatacao');
  });

  it('devolve null quando não entende', () => {
    expect(topicOf('bom dia')).toBeNull();
    expect(topicOf('   ')).toBeNull();
  });
});

describe('chat: mensagem final', () => {
  const topic = chat.topics.find((item) => item.id === 'redes')!;
  const answers = { topic, equipment: 'Notebook', problem: 'Internet caindo' };

  it('monta a mensagem do WhatsApp só com as respostas', () => {
    expect(whatsappText(answers)).toBe(
      'Olá! Vim pelo site da Conectaê.\nServiço: Redes e Wi-Fi\nEquipamento: Notebook\nProblema: Internet caindo',
    );
  });

  it('monta o resumo', () => {
    expect(summaryText(answers)).toContain('Problema: Internet caindo');
  });
});
