# CLI AI Toolkit - Usage

## Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create `.env` file in project root:
   ```bash
   OPENAI_API_KEY=your_openai_key_here
   GEMINI_API_KEY=your_gemini_key_here
   ```

   Get your API keys:
   - OpenAI: https://platform.openai.com/api-keys
   - Gemini: https://aistudio.google.com/app/apikey

## Commands

### Web Search

Search the web using OpenAI and save results to `references/`:

```bash
npm run dev -- web-search "your search query"
```

Options:
- `-m, --model <model>` - OpenAI model to use (default: gpt-4o-mini)

**Example:**
```bash
npm run dev -- web-search "latest TypeScript version"
npm run dev -- web-search "how does OpenAI web search work"
```

### Image Generation

Generate images with OpenAI and save to `images/`:

```bash
npm run dev -- image-generate "A futuristic cityscape at sunset" --size 1024x1024
```

Options:
- `-m, --model <model>` - OpenAI image model (default: gpt-image-1)
- `-s, --size <size>` - Image size: 256x256, 512x512, 1024x1024, 1024x1536, 1536x1024
- `-q, --quality <quality>` - Image quality: low, medium, high, auto (default: auto)

**Example:**
```bash
npm run dev -- image-generate "A serene mountain lake at dawn" --size 1024x1536 --quality high
```

### Gemini (with Media)

Send prompts (with optional images/videos) to Gemini and save responses to `references/aI_feedback/`:

```bash
npm run dev -- gemini "Describe this image" --file ./path/to/image.jpg
```

Options:
- `-m, --model <model>` - Gemini model (default: gemini-3-pro)
- `-f, --file <path...>` - One or more image/video file paths

**Example:**
```bash
npm run dev -- gemini "What's in this screenshot?" --file ./path/to/screenshot1.png --file ./path/to/screenshot2.png
npm run dev -- gemini "Generate a caption for this image" --file ./notes.txt
```

## Output Structure

- Web search output: `references/`
- Gemini responses: `references/aI_feedback/`
- Generated images: `images/`

Filenames are timestamped: `YYYY-MM-DDTHH-MM-SSZ-description.md`
