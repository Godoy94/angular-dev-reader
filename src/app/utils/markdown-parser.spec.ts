import {
  formatPublishedDate,
  mapApiArticle,
  normalizeTags,
  parseMarkdownToBlocks,
  stripInlineMarkdown,
} from './markdown-parser';
import { DevArticleApiItem } from '../models/article.model';

describe('markdown-parser utilities', () => {
  it('normaliza tags quando recebidas como array', () => {
    expect(normalizeTags([' Angular ', 'TypeScript', ''])).toEqual(['angular', 'typescript']);
  });

  it('normaliza tags quando recebidas como string separada por vírgula', () => {
    expect(normalizeTags('webdev, DevOps, architecture')).toEqual([
      'webdev',
      'devops',
      'architecture',
    ]);
  });

  it('retorna array vazio para tags nulas ou indefinidas', () => {
    expect(normalizeTags(null)).toEqual([]);
    expect(normalizeTags(undefined)).toEqual([]);
  });

  it('remove marcações inline de markdown e tags HTML com segurança', () => {
    const raw = '**Angular** com [Signals](https://angular.dev) e <script>alert(1)</script> `computed`';
    expect(stripInlineMarkdown(raw)).toBe('Angular com Signals e alert(1) computed');
  });

  it('converte headings, parágrafos, listas, citações e blocos de código em ReaderBlocks', () => {
    const md = [
      '---',
      'title: Ignorar frontmatter',
      '---',
      '## Introdução',
      'Um parágrafo **importante**.',
      '> Citação de destaque',
      '- Item um',
      '- Item dois',
      '```ts',
      'const x = signal(1);',
      '```',
    ].join('\n');

    const blocks = parseMarkdownToBlocks(md);
    expect(blocks).toEqual([
      { type: 'heading', level: 2, text: 'Introdução' },
      { type: 'paragraph', text: 'Um parágrafo importante.' },
      { type: 'quote', text: 'Citação de destaque' },
      { type: 'list', items: ['Item um', 'Item dois'] },
      { type: 'code', language: 'ts', code: 'const x = signal(1);' },
    ]);
  });

  it('retorna array vazio quando markdown está vazio ou nulo', () => {
    expect(parseMarkdownToBlocks('')).toEqual([]);
    expect(parseMarkdownToBlocks(null)).toEqual([]);
  });

  it('mapeia item da API DEV.to para DevArticle com valores seguros', () => {
    const apiItem: DevArticleApiItem = {
      id: 101,
      title: 'Guia **Angular 22**',
      description: 'Resumo &amp; dicas',
      url: 'https://dev.to/test/guia-angular',
      published_at: '2026-12-20T12:00:00Z',
      reading_time_minutes: 0,
      public_reactions_count: 42,
      comments_count: 5,
      tag_list: ['angular', 'typescript'],
      cover_image: null,
      user: { name: 'Ana Silva', username: 'anasilva', profile_image_90: null },
    };

    const mapped = mapApiArticle(apiItem);
    expect(mapped.id).toBe(101);
    expect(mapped.title).toBe('Guia Angular 22');
    expect(mapped.description).toBe('Resumo & dicas');
    expect(mapped.readingTimeMinutes).toBe(1);
    expect(mapped.tags).toEqual(['angular', 'typescript']);
    expect(mapped.authorName).toBe('Ana Silva');
  });

  it('formata data ISO válida em pt-BR e trata data inválida', () => {
    expect(formatPublishedDate('2026-12-20T12:00:00Z')).toMatch(/2026/);
    expect(formatPublishedDate('invalida')).toBe('Data indisponível');
  });
});
