import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ALLOWED_VAULT_KEYS = [
  'fullName',
  'fatherName',
  'motherName',
  'dob',
  'gender',
  'category',
  'aadhaarNumber',
  'mobile',
  'email',
  'permanentAddress',
  'state',
  'district',
  'pinCode',
  'tenthBoard',
  'tenthRollNo',
  'tenthPercentage',
  'twelfthBoard',
  'twelfthRollNo',
  'twelfthPercentage',
  'passportPhoto',
  'signature',
  'marksheet',
  'ignore',
] as const;

type AllowedVaultKey = (typeof ALLOWED_VAULT_KEYS)[number];

interface IncomingFieldDescriptor {
  id: string;
  label?: string;
  name?: string;
  placeholder?: string;
  type?: string;
  accept?: string;
  options?: string[];
  surroundingText?: string;
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const app = express();
app.use(express.json({ limit: '512kb' }));

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    aiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0),
  });
});

/**
 * Privacy-preserving AI form field recognition.
 * Accepts ONLY empty form schema metadata (labels, names, placeholders, types, options)
 * and never accepts or processes user personal values (Aadhaar, mobile, email, etc.).
 */
app.post('/api/ai/map-fields', async (req: Request, res: Response) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || !apiKey.trim()) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured. Check Settings > Secrets to enable AI field recognition.',
      });
      return;
    }

    const body = req.body as {
      portalTitle?: unknown;
      portalUrl?: unknown;
      fields?: unknown;
    };

    if (!Array.isArray(body?.fields) || body.fields.length === 0) {
      res.status(400).json({ error: 'Please provide a non-empty array of form field descriptors.' });
      return;
    }

    if (body.fields.length > 80) {
      res.status(400).json({ error: 'Maximum 80 form fields per recognition request.' });
      return;
    }

    const sanitizedFields: IncomingFieldDescriptor[] = body.fields.map((raw, idx) => {
      const f = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
      const clip = (val: unknown, max: number) =>
        typeof val === 'string' ? val.trim().slice(0, max) : '';

      return {
        id: clip(f.id, 80) || `field_${idx}`,
        label: clip(f.label, 180),
        name: clip(f.name, 100),
        placeholder: clip(f.placeholder, 140),
        type: clip(f.type, 40) || 'text',
        accept: clip(f.accept, 80),
        surroundingText: clip(f.surroundingText, 240),
        options: Array.isArray(f.options)
          ? f.options
              .filter((o): o is string => typeof o === 'string')
              .map((o) => o.trim().slice(0, 80))
              .slice(0, 30)
          : undefined,
      };
    });

    const portalTitle =
      typeof body.portalTitle === 'string' ? body.portalTitle.trim().slice(0, 160) : 'Exam Portal';
    const portalUrl =
      typeof body.portalUrl === 'string' ? body.portalUrl.trim().slice(0, 200) : '';

    const systemInstruction = [
      'You are an expert AI form-field mapper for Indian and Assam competitive exam portals (APSC, SLPRB, ADRE, SEBA, AHSEC, DHS, DME, NEET UG, SSC, UPSC, and university portals).',
      'Map each incoming form field descriptor strictly to the single best matching RHINO vaultKey from the allowed enum.',
      'Handle Indian exam synonyms accurately: "Pita/Guardian" -> fatherName, "Mata" -> motherName, "HSLC/Matriculation/Class X" -> tenth*, "HS/Higher Secondary/10+2/Class XII" -> twelfth*, "UID/Aadhaar" -> aadhaarNumber, "Domicile State" -> state, "Dist./Zilla" -> district, "PIN/Postal/Zip" -> pinCode, "Photograph/Passport Pic" -> passportPhoto, "Sign/Thumb/Specimen Signature" -> signature, "Marksheet/HSLC Certificate/ID Proof" -> marksheet.',
      'Use "ignore" for CAPTCHA, OTP, password, declaration checkbox, payment, or unrelated fields.',
      'For file upload fields (passportPhoto or signature), extract numeric width, height, minKB, and maxKB if mentioned in the label or surroundingText; otherwise omit them or set to 0.',
      'Provide a short, clear 1-sentence reason and a confidence score between 0 and 1.',
    ].join(' ');

    const prompt = JSON.stringify({
      portalTitle,
      portalUrl,
      fields: sanitizedFields,
    });

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction,
      input: prompt,
      store: false,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            detectedPortal: {
              type: 'string',
              description: 'Short detected portal name or exam category.',
            },
            mappings: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  fieldId: { type: 'string' },
                  vaultKey: {
                    type: 'string',
                    enum: [...ALLOWED_VAULT_KEYS],
                  },
                  confidence: { type: 'number' },
                  reason: { type: 'string' },
                  detectedWidth: { type: 'number' },
                  detectedHeight: { type: 'number' },
                  detectedMinKB: { type: 'number' },
                  detectedMaxKB: { type: 'number' },
                },
                required: ['fieldId', 'vaultKey', 'confidence', 'reason'],
              },
            },
          },
          required: ['detectedPortal', 'mappings'],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'Gemini returned an empty field mapping response.' });
      return;
    }

    const parsed = JSON.parse(rawText) as {
      detectedPortal?: string;
      mappings?: Array<Record<string, unknown>>;
    };

    const allowedSet = new Set<string>(ALLOWED_VAULT_KEYS);
    const validFieldIds = new Set<string>(sanitizedFields.map((f) => f.id));

    const cleanMappings = Array.isArray(parsed.mappings)
      ? parsed.mappings
          .filter(
            (m) =>
              m &&
              typeof m.fieldId === 'string' &&
              validFieldIds.has(m.fieldId) &&
              typeof m.vaultKey === 'string' &&
              allowedSet.has(m.vaultKey)
          )
          .map((m) => ({
            fieldId: String(m.fieldId),
            vaultKey: m.vaultKey as AllowedVaultKey,
            confidence:
              typeof m.confidence === 'number'
                ? Math.max(0, Math.min(1, Number(m.confidence.toFixed(2))))
                : 0.75,
            reason: typeof m.reason === 'string' ? m.reason.slice(0, 200) : '',
            detectedWidth:
              typeof m.detectedWidth === 'number' && m.detectedWidth > 0
                ? Math.round(m.detectedWidth)
                : undefined,
            detectedHeight:
              typeof m.detectedHeight === 'number' && m.detectedHeight > 0
                ? Math.round(m.detectedHeight)
                : undefined,
            detectedMinKB:
              typeof m.detectedMinKB === 'number' && m.detectedMinKB > 0
                ? Math.round(m.detectedMinKB)
                : undefined,
            detectedMaxKB:
              typeof m.detectedMaxKB === 'number' && m.detectedMaxKB > 0
                ? Math.round(m.detectedMaxKB)
                : undefined,
          }))
      : [];

    res.json({
      detectedPortal:
        typeof parsed.detectedPortal === 'string'
          ? parsed.detectedPortal.slice(0, 120)
          : portalTitle,
      mappings: cleanMappings,
      model: 'gemini-helium',
      fieldCount: sanitizedFields.length,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'AI form field analysis failed.';
    console.error('[RHINO /api/ai/map-fields]', message);
    res.status(500).json({ error: message });
  }
});

/**
 * Also parse raw HTML form snippets pasted by users inside the Extension Hub
 * to discover input/select/textarea fields without executing any scripts.
 */
app.post('/api/ai/parse-html-snippet', async (req: Request, res: Response) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || !apiKey.trim()) {
      res.status(503).json({
        error: 'GEMINI_API_KEY is not configured. Check Settings > Secrets.',
      });
      return;
    }

    const html = typeof req.body?.html === 'string' ? req.body.html.slice(0, 25000) : '';
    if (!html.trim()) {
      res.status(400).json({ error: 'Please paste a form HTML snippet or field label list.' });
      return;
    }

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'Extract form input/select/file labels from the provided HTML snippet or plain-text field list and map each to the single best RHINO vaultKey. Never repeat script tags or raw HTML. Return structured JSON.',
      input: html,
      store: false,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            detectedPortal: { type: 'string' },
            mappings: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  fieldLabel: { type: 'string' },
                  vaultKey: {
                    type: 'string',
                    enum: [...ALLOWED_VAULT_KEYS],
                  },
                  confidence: { type: 'number' },
                  reason: { type: 'string' },
                },
                required: ['fieldLabel', 'vaultKey', 'confidence', 'reason'],
              },
            },
          },
          required: ['detectedPortal', 'mappings'],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'Gemini returned an empty snippet analysis.' });
      return;
    }

    const parsed = JSON.parse(rawText) as {
      detectedPortal?: string;
      mappings?: Array<Record<string, unknown>>;
    };
    const allowedSet = new Set<string>(ALLOWED_VAULT_KEYS);
    const cleanMappings = Array.isArray(parsed.mappings)
      ? parsed.mappings
          .filter(
            (m) =>
              m &&
              typeof m.fieldLabel === 'string' &&
              typeof m.vaultKey === 'string' &&
              allowedSet.has(m.vaultKey)
          )
          .slice(0, 80)
          .map((m) => ({
            fieldLabel: String(m.fieldLabel).trim().slice(0, 140),
            vaultKey: m.vaultKey as AllowedVaultKey,
            confidence:
              typeof m.confidence === 'number'
                ? Math.max(0, Math.min(1, Number(m.confidence.toFixed(2))))
                : 0.75,
            reason: typeof m.reason === 'string' ? m.reason.trim().slice(0, 200) : '',
          }))
      : [];

    res.json({
      detectedPortal:
        typeof parsed.detectedPortal === 'string'
          ? parsed.detectedPortal.trim().slice(0, 120)
          : 'Parsed Form Snippet',
      mappings: cleanMappings,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Snippet analysis failed.';
    console.error('[RHINO /api/ai/parse-html-snippet]', message);
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RHINO server listening on http://localhost:${PORT}`);
  });
}

void startServer();
