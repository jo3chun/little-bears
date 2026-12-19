# Little Bears

Learning app for young children with a friendly bear cub as guide. Family use, not connected to SCRTCH / scratchjournal (no shared domain, backend or login).

Hosted on Vercel (separate project). Preview inside Claude: https://claude.ai/artifact/Qa7mNAxmKoFQ8354uy6zBm

## What is inside
- Three subjects, five levels each, one shared child profile and one parent area:
  - Numbers: counting, recognising numbers, comparing, first adding and taking away.
  - Reading: capital and small letters, letter sounds (Anlaut), building and spelling words, reading words and sentences, short stories with questions and story order.
  - Writing: tracing paths, lines, curves, circles and shapes; letters in stroke order (Basisschrift-like) on four writing lines; words; sentences with capital letter and full stop.
- English, German (Swiss spelling, no ß) and French, with spoken instructions.
- Apple Pencil first: once the Pencil touches the board, fingers and a resting palm are ignored (fingers work again after 15 s without the Pencil); ink follows Pencil pressure; smooth lines from all Pencil samples. Fingers work as before.
- Stars, badges (incl. "Big Bear" for finishing everything) and certificates per level.
- Progress stays on the device, with a private backup to the parent's Claude account inside the artifact.

## Developing
Source: little-bears-source.tar.gz (React 19, TypeScript, Vite, Tailwind 4).
npm install, npm run dev, npm test, npm run build.

## Natural AI voice (Fish Audio)
`api/tts.ts` is a Vercel function that turns app sentences into speech with Fish Audio.
Set these environment variables in the Vercel project:
- `FISH_API_KEY` (required, from fish.audio > API keys; never commit it)
- `FISH_VOICE_EN`, `FISH_VOICE_DE`, `FISH_VOICE_FR` (optional voice ids; defaults: Sarah, Christa, Clémence)
- `FISH_MODEL` (optional, default `s3-pro`)
Without the key the app simply uses the iPad's own voice. Each sentence is cached by the CDN and on the iPad, so it is paid for once. Children's names are never sent.
