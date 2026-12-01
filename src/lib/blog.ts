import fs from "node:fs";
import path from "node:path";

export type BlogPost = {
  slug: string;
  title: string;
  date: string;
  author: string;
  tags: string[];
  summary: string;
  content: string;
  readingTime: number;
};

type Frontmatter = Record<string, string>;

const stripQuotes = (value: string) =>
  value.trim().replace(/^["']|["']$/g, "").trim();

const parseFrontmatter = (source: string) => {
  const normalized = source.replace(/\r\n/g, "\n").trim();
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(normalized);

  if (!match) {
    return { data: {} as Frontmatter, content: normalized };
  }

  const data: Frontmatter = {};

  for (const line of match[1].split("\n")) {
    const separator = line.indexOf(":");
    if (separator === -1) continue;

    const key = line.slice(0, separator).trim();
    const value = stripQuotes(line.slice(separator + 1));

    if (key) data[key] = value;
  }

  return { data, content: match[2].trim() };
};

const plainText = (markdown: string) =>
  markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`>#-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const getBlogDirectory = () => {
  const localDirectory = path.join(process.cwd(), "content", "blog");
  if (fs.existsSync(localDirectory)) return localDirectory;

  return path.join(process.cwd(), "src", "content", "blog");
};

export function getBlogPosts(): BlogPost[] {
  const directory = getBlogDirectory();

  if (!fs.existsSync(directory)) return [];

  return fs
    .readdirSync(directory)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const source = fs.readFileSync(path.join(directory, file), "utf8");
      const { data, content } = parseFrontmatter(source);
      const text = plainText(content);
      const wordCount = text.split(/\s+/).filter(Boolean).length;

      return {
        slug: file.replace(/\.md$/, ""),
        title: data.title ?? file.replace(/\.md$/, ""),
        date: data.date ?? "",
        author: data.author ?? "UTOSS",
        tags: data.tags
          ? data.tags
              .split(",")
              .map((tag) => tag.trim())
              .filter(Boolean)
          : [],
        summary:
          data.summary ??
          (text.length > 220 ? `${text.slice(0, 217)}…` : text),
        content,
        readingTime: Math.max(1, Math.ceil(wordCount / 200)),
      };
    })
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}
