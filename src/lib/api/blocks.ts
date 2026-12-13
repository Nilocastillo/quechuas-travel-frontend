import type { Block, BlockInline, Blocks } from './types';

/** Table from the editor's "Tabla" option. Rectangular: every row has the same number of cells. */
export interface ContentTable {
  /** First row is the header row. */
  header: boolean;
  rows: string[][];
}

const TABLE_LANGUAGE = 'table';

/**
 * Table of a "Tabla" editor block (a code block with language "table" holding the table JSON),
 * or null for any other block or a table without text. Empty rows are dropped, short rows padded.
 */
export function toContentTable(block: Block): ContentTable | null {
  if (block.type !== 'code' || block.language !== TABLE_LANGUAGE) return null;
  let data: unknown;
  try {
    data = JSON.parse(block.children.map((child) => child.text).join(''));
  } catch {
    return null;
  }
  const raw = data as Partial<ContentTable> | null;
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.rows)) return null;
  const rows = raw.rows
    .filter(Array.isArray)
    .map((cells) => cells.map((cell) => String(cell ?? '').trim()))
    .filter((cells) => cells.some(Boolean));
  const columns = Math.max(0, ...rows.map((cells) => cells.length));
  if (!rows.length || !columns) return null;
  return {
    header: raw.header !== false,
    rows: rows.map((cells) => [...cells, ...Array<string>(columns - cells.length).fill('')]),
  };
}

const inlineText = (nodes: BlockInline[]): string =>
  nodes.map((node) => (node.type === 'link' ? inlineText(node.children) : node.text)).join('');

const blockText = (block: Block): string => {
  if (block.type === 'list')
    return block.children
      .map((item) => (item.type === 'list' ? blockText(item) : inlineText(item.children)))
      .join('\n');
  // Tables read as their cells (for meta descriptions and JSON-LD), never as the stored JSON.
  if (block.type === 'code' && block.language === TABLE_LANGUAGE)
    return (
      toContentTable(block)
        ?.rows.map((cells) => cells.join(' · '))
        .join('\n') ?? ''
    );
  return inlineText(block.children);
};

/**
 * Drops blocks without text (images excepted): a cleared Strapi editor can still store empty paragraphs.
 * An empty result means "nothing to render" for every `.length` check downstream.
 */
export const cleanBlocks = (blocks: Blocks | null | undefined): Blocks =>
  (blocks ?? []).filter((block) =>
    block.type === 'image' ? Boolean(block.image?.url) : blockText(block).trim() !== '',
  );

/** Trimmed text, or undefined when blank: optional Strapi strings never render empty. */
export const cleanText = (text: string | null | undefined): string | undefined => text?.trim() || undefined;

/** Plain text of Strapi Blocks (for JSON-LD and meta tags). */
export const blocksToText = (blocks: Blocks | null | undefined): string =>
  (blocks ?? []).map(blockText).filter(Boolean).join('\n\n');

export interface HeadingAnchor {
  id: string;
  text: string;
}

const slugify = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/**
 * The headings that render as <h2> (editor levels 1 and 2: content never emits an h1), in order,
 * with unique ids. BlocksContent `anchors` and the post's table of contents both use it, so every
 * index link matches its heading.
 */
export function headingAnchors(blocks: Blocks | null | undefined): HeadingAnchor[] {
  const used = new Map<string, number>();
  return cleanBlocks(blocks)
    .filter((block) => block.type === 'heading' && block.level <= 2)
    .map((block) => {
      const text = blockText(block).trim();
      const base = slugify(text) || 'seccion';
      const count = (used.get(base) ?? 0) + 1;
      used.set(base, count);
      return { id: count === 1 ? base : `${base}-${count}`, text };
    });
}
