import fs from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import { Marked } from 'marked';
import { markedHighlight } from 'marked-highlight';
import hljs from 'highlight.js';
import { splitScripts } from './html';

const BLOG_DIR = path.resolve(process.env.BLOG_DIR || './blog');

export type BlogFormat = 'md' | 'html';

export type Blog = {
  slug: string;
  title: string;
  date: Date;
  format: BlogFormat;
  fullPage: boolean;
  text: string;
  html: string;
  scripts: string[];
};

const marked = new Marked(
  markedHighlight({
    langPrefix: 'hljs language-',
    highlight(code, lang) {
      if (lang && hljs.getLanguage(lang)) {
        return hljs.highlight(code, { language: lang }).value;
      }
      return hljs.highlightAuto(code).value;
    },
  }),
);

function parseDate(value: unknown): Date {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  if (typeof value === 'string' || typeof value === 'number') {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) return date;
  }
  return new Date(0);
}

function textFromMarkdown(source: string): string {
  return source
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#*_`>[\]()|!-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function textFromHtml(html: string): string {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(?:amp|lt|gt|quot|#39|nbsp);/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function blogFile(slug: string, ext: BlogFormat): string | null {
  if (!slug || /[\\/]/.test(slug) || slug.includes('..')) return null;
  const root = path.resolve(BLOG_DIR);
  const file = path.resolve(root, `${slug}.${ext}`);
  if (path.dirname(file) !== root) return null;
  return file;
}

async function renderBlog(slug: string, format: BlogFormat, raw: string): Promise<Blog> {
  const parsed = matter(raw);
  const source = parsed.content;
  let html: string;
  let text: string;
  let scripts: string[] = [];
  let fullPage = false;

  if (format === 'md') {
    const rendered = await marked.parse(source);
    html = typeof rendered === 'string' ? rendered : String(rendered);
    text = textFromMarkdown(source);
  } else if (/^\s*<!doctype\s+html/i.test(source) || /<html[\s>]/i.test(source)) {
    fullPage = true;
    html = source.trim();
    text = textFromHtml(html);
  } else {
    const split = splitScripts(source.trim());
    html = split.html;
    scripts = split.scripts;
    text = textFromHtml(html);
  }

  return {
    slug,
    title: String(parsed.data.title ?? slug),
    date: parseDate(parsed.data.date),
    format,
    fullPage,
    text,
    html,
    scripts,
  };
}

async function readBlog(slug: string): Promise<Blog | null> {
  for (const format of ['md', 'html'] as const) {
    const file = blogFile(slug, format);
    if (!file) continue;
    let raw: string;
    try {
      raw = await fs.readFile(file, 'utf8');
    } catch {
      continue;
    }
    return renderBlog(slug, format, raw);
  }
  return null;
}

export async function listBlogs(): Promise<Blog[]> {
  let names: string[];
  try {
    names = await fs.readdir(BLOG_DIR);
  } catch {
    return [];
  }

  const slugs = new Set<string>();
  for (const name of names) {
    if (name.endsWith('.md')) slugs.add(name.slice(0, -3));
  }
  for (const name of names) {
    if (name.endsWith('.html')) slugs.add(name.slice(0, -5));
  }

  const blogs = (await Promise.all([...slugs].map((slug) => readBlog(slug)))).filter(
    (blog): blog is Blog => blog !== null,
  );
  blogs.sort((a, b) => b.date.getTime() - a.date.getTime());
  return blogs;
}

export async function getBlog(slug: string): Promise<Blog | null> {
  return readBlog(slug);
}
