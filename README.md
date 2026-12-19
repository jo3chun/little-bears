# Little Bears

Learning app for young children with a friendly bear cub as guide. Family use, not connected to SCRTCH / scratchjournal (no shared domain, backend or login).

Hosted on Vercel (separate project). Preview inside Claude: https://claude.ai/artifact/Qa7mNAxmKoFQ8354uy6zBm

## What is inside
- Four subjects, five levels each, one shared child profile and one parent area:
  - Numbers: counting, recognising numbers, comparing, first adding and taking away.
  - Reading: capital and small letters, letter sounds (Anlaut), building and spelling words, reading words and sentences, short stories with questions and story order.
  - Writing: tracing paths, lines, curves, circles and shapes; letters in stroke order (Basisschrift-like) on four writing lines; words; sentences with capital letter and full stop.
  - Music: 1 Sound Explorers (everyday and animal sounds, high/low, loud/quiet, first instruments), 2 Little Rhythm Makers (fast/slow, rhythm cards, sound patterns, drum echo), 3 Instrument Explorers (meet and play 10 instruments, listening, hit/strings/blow families, names), 4 Melody Discoverers (up/down, which note is higher, note names C D E F G A B / H in German / do ré mi in French, melody echo, note patterns), 5 Little Composers (longer echoes, which melody, make a rhythm, make a melody, little band).
- Music Studio (free play, no scores): piano with 2 octaves and 6 sounds, xylophone, drum pads, rhythm machine with tempo, composer (melody + drums), "My songs" saved on the device with replay and delete.
- All music is synthesised with the Web Audio API (`src/services/music.ts`): no audio files, works offline, no recorded or copyrighted music. Every melody and rhythm is generated on the spot. Sound only starts when the child taps.
- English, German (Swiss spelling, no ß) and French, with spoken instructions.
- Apple Pencil first: once the Pencil touches the board, fingers and a resting palm are ignored (fingers work again after 15 s without the Pencil); ink follows Pencil pressure; smooth lines from all Pencil samples. Fingers work as before.
- Stars, badges (incl. "Big Bear" for finishing everything; music: Sound Explorer, Rhythm Star, Instrument Explorer, Melody Master, Little Composer, Little Maestro) and certificates per level. 80% first-try answers completes an activity; wrong answers only bring a hint and another try.
- Parent area for music: instruments discovered, everyday sounds heard, rhythm activities, songs made.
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
