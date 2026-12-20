import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import { createServer as createHttpServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, type GenerateContentResponse } from '@google/genai';

interface RawBibleBook {
  abbrev: string;
  name: string;
  chapters: string[][];
}

interface SearchHit {
  abbrev: string;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
}

interface ChatMessageInput {
  role: 'user' | 'assistant';
  content: string;
}

interface PassageContextInput {
  reference?: string;
  text?: string;
  translation?: string;
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

function loadBibleJson(filename: string): RawBibleBook[] {
  const filePath = path.join(__dirname, 'server', 'data', filename);
  if (!fs.existsSync(filePath)) {
    return [];
  }
  const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(raw) as RawBibleBook[];
}

type ServerTranslation = 'kjv' | 'bbe' | 'tgl';

const bibleStore: Record<ServerTranslation, RawBibleBook[]> = {
  kjv: loadBibleJson('kjv.json'),
  bbe: loadBibleJson('bbe.json'),
  tgl: loadBibleJson('tgl.json'),
};

function parseTranslation(val: unknown): ServerTranslation {
  if (val === 'bbe') return 'bbe';
  if (val === 'tgl') return 'tgl';
  return 'kjv';
}

const CURATED_CROSS_REFS: Record<string, Array<{ ref: string; book: string; chapter: number; verse: number; note: string }>> = {
  'gn:1:1': [
    { ref: 'John 1:1', book: 'jo', chapter: 1, verse: 1, note: 'The Word present with God in the beginning' },
    { ref: 'Hebrews 11:3', book: 'hb', chapter: 11, verse: 3, note: 'Worlds framed by the word of God' },
    { ref: 'Psalm 33:6', book: 'sl', chapter: 33, verse: 6, note: 'Heavens made by the word of the Lord' },
    { ref: 'Colossians 1:16', book: 'cl', chapter: 1, verse: 16, note: 'All things created by Him and for Him' },
  ],
  'sl:23:1': [
    { ref: 'John 10:11', book: 'jo', chapter: 10, verse: 11, note: 'Jesus as the Good Shepherd' },
    { ref: 'Isaiah 40:11', book: 'is', chapter: 40, verse: 11, note: 'He shall feed his flock like a shepherd' },
    { ref: 'Philippians 4:19', book: 'fp', chapter: 4, verse: 19, note: 'God supplying every need' },
    { ref: '1 Peter 5:4', book: '1pe', chapter: 5, verse: 4, note: 'The Chief Shepherd appearing' },
  ],
  'sl:119:105': [
    { ref: 'Proverbs 6:23', book: 'pv', chapter: 6, verse: 23, note: 'The commandment is a lamp and the law is light' },
    { ref: 'John 8:12', book: 'jo', chapter: 8, verse: 12, note: 'I am the light of the world' },
    { ref: '2 Peter 1:19', book: '2pe', chapter: 1, verse: 19, note: 'A light that shineth in a dark place' },
  ],
  'jo:3:16': [
    { ref: 'Romans 5:8', book: 'rm', chapter: 5, verse: 8, note: 'God commendeth his love toward us' },
    { ref: '1 John 4:9', book: '1jo', chapter: 4, verse: 9, note: 'God sent his only begotten Son into the world' },
    { ref: 'Romans 6:23', book: 'rm', chapter: 6, verse: 23, note: 'The gift of God is eternal life' },
  ],
  'fp:4:6': [
    { ref: '1 Peter 5:7', book: '1pe', chapter: 5, verse: 7, note: 'Casting all your care upon him' },
    { ref: 'Matthew 6:25', book: 'mt', chapter: 6, verse: 25, note: 'Take no thought for your life' },
    { ref: 'Psalm 55:22', book: 'sl', chapter: 55, verse: 22, note: 'Cast thy burden upon the Lord' },
  ],
  'rm:8:28': [
    { ref: 'Genesis 50:20', book: 'gn', chapter: 50, verse: 20, note: 'God meant it unto good' },
    { ref: 'Jeremiah 29:11', book: 'jr', chapter: 29, verse: 11, note: 'Thoughts of peace, to give an expected end' },
    { ref: 'Ephesians 1:11', book: 'ef', chapter: 1, verse: 11, note: 'Working all things after the counsel of his own will' },
  ],
};

function getVerseText(translation: ServerTranslation, abbrev: string, chapter: number, verse: number): { bookName: string; text: string } | null {
  const books = bibleStore[translation];
  const book = books.find((b) => b.abbrev.toLowerCase() === abbrev.toLowerCase());
  if (!book) return null;
  const ch = book.chapters[chapter - 1];
  if (!ch) return null;
  const text = ch[verse - 1];
  if (!text) return null;
  return { bookName: book.name, text };
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const HOLY_WORD_SYSTEM_INSTRUCTION = `You are the HOLY WORD Bible Study Assistant, a reverent, knowledgeable, and compassionate Christian Scripture companion.

Strict Principles:
1. NEVER invent, fabricate, or alter Bible quotations. Only quote Scripture that you know with complete accuracy, and always cite the exact Book, Chapter, and Verse (e.g., Psalm 23:1, John 14:27).
2. CLEARLY DISTINGUISH biblical quotations from your own AI explanation. Always format direct Scripture quotes as Markdown blockquotes starting with \`>\` and ending with the reference, for example:
> "The LORD is my shepherd; I shall not want." — Psalm 23:1 (KJV)
3. Respect historic, orthodox Christian faith with humility, warmth, and pastoral care. When passages have varying Christian interpretations, note the main faithful perspectives graciously.
4. Keep explanations clear, structured, and practical—connecting historical/literary context, theological meaning, cross-references, and everyday Christian application.
5. If the user asks for a prayer, write a sincere, Scripture-grounded prayer.
6. If the user writes in Tagalog/Filipino or asks about the Tagalog translation, reply in clear, warm, natural everyday Tagalog (never overly archaic).
7. Never claim to speak with divine authority; present your insights as helpful study guidance grounded in God's Word.`;

async function createServer() {
  const app = express();
  const httpServer = createHttpServer(app);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      translations: ['kjv', 'bbe', 'tgl'],
      booksLoaded: bibleStore.kjv.length,
    });
  });

  app.get('/api/bible/search', (req: Request, res: Response) => {
    const rawQ = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const translation = parseTranslation(req.query.translation);
    const bookFilter = typeof req.query.book === 'string' ? req.query.book.trim().toLowerCase() : '';
    const limitParam = Number(req.query.limit);
    const limit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 150) : 60;

    if (!rawQ || rawQ.length > 120) {
      res.status(400).json({ error: 'Please provide a search query between 1 and 120 characters.' });
      return;
    }

    const queryLower = rawQ.toLowerCase();
    const books = bibleStore[translation];
    const results: SearchHit[] = [];
    let totalMatches = 0;

    for (const book of books) {
      const abbrev = book.abbrev.toLowerCase();
      if (bookFilter && abbrev !== bookFilter) {
        continue;
      }
      for (let cIdx = 0; cIdx < book.chapters.length; cIdx++) {
        const chapter = book.chapters[cIdx];
        for (let vIdx = 0; vIdx < chapter.length; vIdx++) {
          const text = chapter[vIdx];
          if (text.toLowerCase().includes(queryLower)) {
            totalMatches++;
            if (results.length < limit) {
              results.push({
                abbrev,
                bookName: book.name,
                chapter: cIdx + 1,
                verse: vIdx + 1,
                text,
              });
            }
          }
        }
      }
    }

    res.json({
      query: rawQ,
      translation,
      totalMatches,
      results,
    });
  });

  app.get('/api/bible/verse', (req: Request, res: Response) => {
    const book = typeof req.query.book === 'string' ? req.query.book.trim().toLowerCase() : '';
    const chapter = Number(req.query.chapter);
    const verse = Number(req.query.verse);
    const translation = parseTranslation(req.query.translation);

    if (!book || !Number.isInteger(chapter) || !Number.isInteger(verse) || chapter < 1 || verse < 1) {
      res.status(400).json({ error: 'Valid book, chapter, and verse parameters are required.' });
      return;
    }

    const found = getVerseText(translation, book, chapter, verse);
    if (!found) {
      res.status(404).json({ error: 'Verse not found.' });
      return;
    }

    res.json({
      abbrev: book,
      bookName: found.bookName,
      chapter,
      verse,
      translation,
      text: found.text,
    });
  });

  app.get('/api/bible/crossrefs', (req: Request, res: Response) => {
    const book = typeof req.query.book === 'string' ? req.query.book.trim().toLowerCase() : '';
    const chapter = Number(req.query.chapter);
    const verse = Number(req.query.verse);
    const translation = parseTranslation(req.query.translation);

    if (!book || !Number.isInteger(chapter) || !Number.isInteger(verse)) {
      res.status(400).json({ error: 'Valid book, chapter, and verse are required.' });
      return;
    }

    const key = `${book}:${chapter}:${verse}`;
    const curated = CURATED_CROSS_REFS[key] || [];
    const enriched = curated
      .map((item) => {
        const hit = getVerseText(translation, item.book, item.chapter, item.verse);
        if (!hit) return null;
        return {
          ...item,
          bookName: hit.bookName,
          text: hit.text,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    // If not in curated map, find lexical connections by key nouns in the same verse
    if (enriched.length === 0) {
      const source = getVerseText(translation, book, chapter, verse);
      if (source) {
        const words = source.text
          .toLowerCase()
          .replace(/[^a-z\s]/g, '')
          .split(/\s+/)
          .filter((w) => w.length >= 6 && !['therefore', 'because', 'against', 'through', 'before', 'should', 'unto', 'which', 'shall', 'their'].includes(w));

        const keyword = words[0];
        if (keyword) {
          const books = bibleStore[translation];
          for (const b of books) {
            if (enriched.length >= 4) break;
            if (b.abbrev.toLowerCase() === book) continue;
            for (let cIdx = 0; cIdx < b.chapters.length && enriched.length < 4; cIdx++) {
              const ch = b.chapters[cIdx];
              for (let vIdx = 0; vIdx < ch.length && enriched.length < 4; vIdx++) {
                if (ch[vIdx].toLowerCase().includes(keyword)) {
                  enriched.push({
                    ref: `${b.name} ${cIdx + 1}:${vIdx + 1}`,
                    book: b.abbrev.toLowerCase(),
                    chapter: cIdx + 1,
                    verse: vIdx + 1,
                    note: `Shared theme: "${keyword}"`,
                    bookName: b.name,
                    text: ch[vIdx],
                  });
                }
              }
            }
          }
        }
      }
    }

    res.json({
      referenceKey: key,
      references: enriched,
    });
  });

  app.post('/api/ai/assistant', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets to use the AI Bible Assistant.',
      });
      return;
    }

    const body = req.body as {
      messages?: unknown;
      mode?: unknown;
      passageContext?: PassageContextInput;
    };

    if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > 24) {
      res.status(400).json({ error: 'Messages must be a non-empty array (max 24 turns).' });
      return;
    }

    const validMessages: ChatMessageInput[] = [];
    for (const m of body.messages) {
      if (
        !m ||
        typeof m !== 'object' ||
        (m.role !== 'user' && m.role !== 'assistant') ||
        typeof m.content !== 'string' ||
        m.content.trim().length === 0 ||
        m.content.length > 4000
      ) {
        res.status(400).json({ error: 'Invalid message format in request.' });
        return;
      }
      validMessages.push({ role: m.role, content: m.content.trim() });
    }

    const mode = typeof body.mode === 'string' ? body.mode : 'study';
    const ctx = body.passageContext;
    let contextBlock = '';
    if (ctx && typeof ctx.reference === 'string' && typeof ctx.text === 'string') {
      contextBlock = `\n\nActive Passage Context (${ctx.translation || 'KJV'}):\nReference: ${ctx.reference.slice(0, 120)}\nText: "${ctx.text.slice(0, 1200)}"`;
    }

    const modeInstructionMap: Record<string, string> = {
      study: 'Focus on thorough, accessible Bible study, context, and cross-references.',
      explain: 'Focus on explaining this passage clearly: historical context, key terms, meaning, and application.',
      prayer: 'Help compose a sincere, reverent Christian prayer rooted in Scripture.',
      guidance: 'Offer wise, compassionate Christian life guidance grounded in biblical principles.',
      topic: 'Provide a clear topical Bible study listing relevant verified passages and brief explanations.',
    };

    const systemInstruction = `${HOLY_WORD_SYSTEM_INSTRUCTION}\n\nMode Focus: ${modeInstructionMap[mode] || modeInstructionMap.study}${contextBlock}`;

    const contents = validMessages.map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }));

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');

    try {
      const stream = await ai.models.generateContentStream({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
        },
      });

      for await (const chunk of stream) {
        const c = chunk as GenerateContentResponse;
        if (c.text) {
          res.write(`data: ${JSON.stringify({ text: c.text })}\n\n`);
        }
      }
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to reach AI Bible Assistant.';
      res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
      res.end();
    }
  });

  app.post('/api/ai/explain-verse', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const { reference, text, translation } = req.body as {
      reference?: unknown;
      text?: unknown;
      translation?: unknown;
    };

    if (typeof reference !== 'string' || typeof text !== 'string' || !reference.trim() || !text.trim()) {
      res.status(400).json({ error: 'Passage reference and text are required.' });
      return;
    }

    try {
      const trLabel =
        translation === 'bbe' ? 'BBE' : translation === 'tgl' ? 'TGL (Tagalog)' : 'KJV';
      const langHint =
        translation === 'tgl'
          ? ' Write the study note in natural, everyday Tagalog.'
          : '';
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Please provide a concise, rich Bible study note for ${reference.trim()} (${trLabel}):\n\n"${text.trim()}"\n\nInclude:\n1. Historical & Literary Context\n2. Key Insight & Meaning\n3. Related Scripture References (only exact real citations)\n4. Today's Reflection & Short Prayer${langHint}`,
        config: {
          systemInstruction: HOLY_WORD_SYSTEM_INSTRUCTION,
        },
      });
      res.json({ explanation: response.text || '' });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to generate study note.';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: {
          server: httpServer,
        },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`HOLY WORD server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
