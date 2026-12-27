export type TextBlock = { type: "p" | "h2" | "h3" | "li"; text: string };
/** A photo between paragraphs; its text is the caption, which may be empty. */
export type ImageBlock = { type: "img"; src: string; text: string };
export type Block = TextBlock | ImageBlock;

export type Category = "tarix" | "medeni-irs";

export type Article = {
  slug: string;
  title: string;
  /** ISO date YYYY-MM-DD */
  date: string;
  categories: Category[];
  image?: string;
  /** extra photos, shown under the text */
  images?: string[];
  /** codes of its YouTube videos */
  videos?: string[];
  body: Block[];
  author?: string;
  views?: number;
  sourceUrl: string;
};

export type Person = {
  slug: string;
  name: string;
  years?: string;
  image?: string;
  excerpt?: string;
  videos?: string[];
  body: Block[];
  sourceUrl: string;
};

export type Settlement = {
  slug: string;
  name: string;
  summary: string;
  body: Block[];
  status?: string;
  videos?: string[];
  image?: string;
  sourceUrl: string;
};

export type Region = {
  slug: string;
  name: string;
  summary: string;
  source?: string;
  videos?: string[];
  image?: string;
  settlements: Settlement[];
  sourceUrl: string;
};

/** Either `youtubeId`, or `src` (an uploaded file) with perhaps a `poster`. */
export type Video = { id: number; youtubeId?: string; src?: string; poster?: string; title: string; description?: string; place?: string };

/** Either `src` (an uploaded video) with perhaps a `poster`, or `image`, or `embed` (address of a video on a social network). */
export type AdView = { id: number; name: string; link?: string; src?: string; poster?: string; image?: string; embed?: string };

export type Photo = { id: number; image: string; title: string; description?: string; place?: string };

export type StaticPage = { slug: string; eyebrow?: string; title: string; blocks: Block[] };

export type Credit = { file: string; author: string; source: string; license: string };
