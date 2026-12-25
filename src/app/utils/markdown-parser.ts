import { DevArticle, DevArticleApiItem, ReaderBlock } from '../models/article.model';

export function normalizeTags(raw: string[] | string | undefined | null): string[] {
  if (!raw) {
    return [];
  }
  if (Array.isArray(raw)) {
    return raw.map((tag) => tag.trim().toLowerCase()).filter(Boolean);
  }
  return raw
    .split(',')
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);
}

export function stripInlineMarkdown(input: string): string {
  return input
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseMarkdownToBlocks(markdown: string | null | undefined): ReaderBlock[] {
  if (!markdown || !markdown.trim()) {
    return [];
  }

  // Strip YAML frontmatter if present
  const cleaned = markdown.replace(/^---[\s\S]*?---\s*/m, '').replace(/\r\n/g, '\n');
  const lines = cleaned.split('\n');
  const blocks: ReaderBlock[] = [];

  let i = 0;
  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const language = trimmed.slice(3).trim() || 'texto';
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) {
        i++; // skip closing fence
      }
      const code = codeLines.join('\n').trimEnd();
      if (code) {
        blocks.push({ type: 'code', language, code });
      }
      continue;
    }

    // Heading
    const headingMatch = /^(#{1,6})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level: 2 | 3 = headingMatch[1].length <= 2 ? 2 : 3;
      const text = stripInlineMarkdown(headingMatch[2]);
      if (text) {
        blocks.push({ type: 'heading', level, text });
      }
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>+\s?/, ''));
        i++;
      }
      const text = stripInlineMarkdown(quoteLines.join(' '));
      if (text) {
        blocks.push({ type: 'quote', text });
      }
      continue;
    }

    // Unordered or ordered list
    if (/^([-*+]|\d+\.)\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^([-*+]|\d+\.)\s+/.test(lines[i].trim())) {
        const itemText = stripInlineMarkdown(lines[i].trim().replace(/^([-*+]|\d+\.)\s+/, ''));
        if (itemText) {
          items.push(itemText);
        }
        i++;
      }
      if (items.length > 0) {
        blocks.push({ type: 'list', items });
      }
      continue;
    }

    // Ignore horizontal rules or liquid tags
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed) || /^\{%.*%\}$/.test(trimmed)) {
      i++;
      continue;
    }

    // Paragraph: accumulate contiguous plain lines
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith('```') &&
      !/^#{1,6}\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('>') &&
      !/^([-*+]|\d+\.)\s+/.test(lines[i].trim()) &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    const text = stripInlineMarkdown(paraLines.join(' '));
    if (text) {
      blocks.push({ type: 'paragraph', text });
    }
  }

  return blocks;
}

export function mapApiArticle(item: DevArticleApiItem): DevArticle {
  const tags = normalizeTags(item.tags ?? item.tag_list);
  return {
    id: item.id,
    title: stripInlineMarkdown(item.title || 'Artigo sem título'),
    description: stripInlineMarkdown(item.description || ''),
    url: item.url,
    publishedAt: item.published_at,
    readingTimeMinutes: Math.max(1, item.reading_time_minutes || 1),
    reactionsCount: item.public_reactions_count || 0,
    commentsCount: item.comments_count || 0,
    tags,
    coverImage: item.cover_image || null,
    authorName: item.user?.name || 'Autor da comunidade',
    authorUsername: item.user?.username || 'dev',
    authorAvatar: item.user?.profile_image_90 || item.user?.profile_image || null,
  };
}

export function formatPublishedDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return 'Data indisponível';
  }
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}
