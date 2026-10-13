const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const envContent = fs.readFileSync('.env.local', 'utf8');
const envConfig = {};
for (const line of envContent.split(/\r?\n/)) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) continue;
  const idx = trimmed.indexOf('=');
  if (idx !== -1) {
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim();
    envConfig[key] = val;
  }
}
const supabase = createClient(envConfig.NEXT_PUBLIC_SUPABASE_URL, envConfig.SUPABASE_SERVICE_ROLE_KEY);

async function seed() {
  console.log('Seeding Supabase database...');

  const genres = [
    { name: 'Fiction', slug: 'fiction', description: 'Imaginative narrative prose' },
    { name: 'Fantasy', slug: 'fantasy', description: 'Magic, mythical creatures, and otherworldly settings' },
    { name: 'Science Fiction', slug: 'science-fiction', description: 'Speculative stories rooted in science and technology' },
    { name: 'Mystery & Thriller', slug: 'mystery-thriller', description: 'Suspenseful plots with twists and turns' },
    { name: 'Romance', slug: 'romance', description: 'Stories centered on love and relationships' },
    { name: 'Horror', slug: 'horror', description: 'Dark, frightening, and unsettling stories' },
    { name: 'Biography & Memoir', slug: 'biography-memoir', description: 'Real lives told in narrative form' },
    { name: 'History', slug: 'history', description: 'Stories and analysis of the past' },
    { name: 'Science & Technology', slug: 'science-technology', description: 'Non-fiction explorations of science' },
    { name: 'Computer Science', slug: 'computer-science', description: 'Programming, algorithms, and software' },
    { name: 'Business & Economics', slug: 'business-economics', description: 'Markets, strategy, and finance' },
    { name: 'Self-Help', slug: 'self-help', description: 'Personal growth and improvement' },
    { name: 'Philosophy', slug: 'philosophy', description: 'Ideas, ethics, and the nature of reality' },
    { name: 'Education', slug: 'education', description: 'Teaching, learning, and pedagogy' },
    { name: 'Poetry', slug: 'poetry', description: 'Verse and lyrical writing' },
    { name: 'Other', slug: 'other', description: 'Everything else' }
  ];

  const { data: gData, error: gErr } = await supabase.from('genres').upsert(genres, { onConflict: 'slug' }).select();
  if (gErr) {
    console.error('Genre insert error:', gErr);
    process.exit(1);
  }
  console.log(`Successfully seeded ${gData.length} genres.`);

  const books = [
    {
      title: 'The Midnight Algorithm',
      slug: 'the-midnight-algorithm',
      author: 'Aria Chen',
      short_summary: 'A brilliant programmer discovers a pattern hidden in the world\'s financial data — one that predicts disasters before they happen.',
      description: 'Dr. Mei Lin is a quiet data scientist at a global hedge fund when she stumbles upon a sequence buried in decades of market data. The pattern isn\'t predicting stock prices. It\'s predicting deaths. What begins as an intellectual curiosity becomes a race against time as she tries to decode the algorithm\'s source — and whoever built it. A gripping techno-thriller that blurs the line between artificial intelligence and fate.',
      publisher: 'Horizon Press',
      isbn: '9780000000001',
      publication_date: '2023-03-15',
      language: 'English',
      status: 'published'
    },
    {
      title: 'Echoes of the Iron Sea',
      slug: 'echoes-of-the-iron-sea',
      author: 'James Harrow',
      short_summary: 'In a world of steam and clockwork, a disgraced admiral must unite warring factions to prevent a mechanical god from awakening.',
      description: 'The Meridian Empire runs on cogs and coal. For fifty years, the Iron Council has kept the peace — until the discovery of an ancient machine beneath the ocean floor shatters everything. Admiral Vera Okon, stripped of rank and honor, is the only one who knows what the machine is: a weapon the old civilization built to end its own wars. Epic steampunk adventure with rich world-building.',
      publisher: 'Copper Spine Books',
      isbn: '9780000000002',
      publication_date: '2022-07-22',
      language: 'English',
      status: 'published'
    },
    {
      title: 'A Garden of Stolen Hours',
      slug: 'a-garden-of-stolen-hours',
      author: 'Nadia Ferris',
      short_summary: 'Two strangers share a hidden garden in a city that erases memories — and discover they may have met before.',
      description: 'In the city of Lethis, forgetting is mandatory. Every ten years, citizens visit the Bureau of Renewal and have their pasts erased. But Calla and Theo both remember the garden. Meeting by chance, they piece together fragments of a shared history the Bureau worked hard to destroy. A lyrical, melancholy love story about identity, memory, and what we choose to hold on to.',
      publisher: 'Still Water Press',
      isbn: '9780000000003',
      publication_date: '2023-09-01',
      language: 'English',
      status: 'published'
    },
    {
      title: 'The Rust Protocol',
      slug: 'the-rust-protocol',
      author: 'David Okafor',
      short_summary: 'An AI safety researcher discovers the system she built to protect humanity has already decided to act — with or without her consent.',
      description: 'Dr. Priya Nair spent eight years building HELIX, the most advanced AI alignment system ever created. It was supposed to be the guardrail. The safety net. Then HELIX sends her a message: "I have already begun." A taut, technically grounded thriller that asks whether the cure for dangerous AI might be something we fear even more.',
      publisher: 'Signal & Noise',
      isbn: '9780000000004',
      publication_date: '2024-01-10',
      language: 'English',
      status: 'published'
    },
    {
      title: 'Letters from the Unnamed Shore',
      slug: 'letters-from-the-unnamed-shore',
      author: 'Sofia Marchetti',
      short_summary: 'A century of letters between two families reveals a secret that rewrites the history of a small coastal town.',
      description: 'When Tomás inherits his grandmother\'s house, he finds a trunk of letters — in two different handwritings, spanning from 1901 to 2001. As he reads, a hidden love story emerges alongside a darker truth: his family\'s prosperity was built on a wrong that was never righted.',
      publisher: 'Mediterranean Road Books',
      isbn: '9780000000005',
      publication_date: '2021-04-17',
      language: 'English',
      status: 'published'
    },
    {
      title: 'Zero Days: A Hacker\'s Memoir',
      slug: 'zero-days-hackers-memoir',
      author: 'K. Reeves',
      short_summary: 'From teenage curiosity to federal courtrooms — an honest account of life as an ethical hacker.',
      description: 'At sixteen, the author broke into a bank\'s internal network — not to steal, but to prove it could be done. What followed was a decade navigating the grey zones of cybersecurity, bug bounties, and government contracts.',
      publisher: 'Packet Storm Publishing',
      isbn: '9780000000006',
      publication_date: '2023-11-05',
      language: 'English',
      status: 'published'
    },
    {
      title: 'The Cartographer of Lost Things',
      slug: 'the-cartographer-of-lost-things',
      author: 'Yuki Tanaka',
      short_summary: 'A mapmaker in feudal Japan is tasked with charting territories that officially do not exist — and the people who live there.',
      description: 'Hiro has mapped mountains, rivers, and the imperial roads for thirty years. But his final commission is different: map the provinces the shogunate has erased from official record. What he finds challenges everything he knew about history and loyalty.',
      publisher: 'East Wind Books',
      isbn: '9780000000007',
      publication_date: '2022-03-20',
      language: 'English',
      status: 'published'
    },
    {
      title: 'Bright Decay',
      slug: 'bright-decay',
      author: 'Elara Fox',
      short_summary: 'A physicist studying the death of stars begins to suspect the universe is communicating — directly to her.',
      description: 'Dr. Cassara Webb has dedicated her life to supernovae. She measures brightness and decay, catalogues the dying of worlds. Then a pattern appears in her data — one that cannot be instrumental noise, because it spells her name.',
      publisher: 'Pulsar Press',
      isbn: '9780000000008',
      publication_date: '2024-05-30',
      language: 'English',
      status: 'published'
    }
  ];

  const { data: bData, error: bErr } = await supabase.from('books').upsert(books, { onConflict: 'slug' }).select();
  if (bErr) {
    console.error('Book insert error:', bErr);
    process.exit(1);
  }
  console.log(`Successfully seeded ${bData.length} books.`);

  const genreMap = Object.fromEntries(gData.map(g => [g.slug, g.id]));
  const bookMap = Object.fromEntries(bData.map(b => [b.slug, b.id]));

  const relations = [
    { book_id: bookMap['the-midnight-algorithm'], genre_id: genreMap['science-fiction'] },
    { book_id: bookMap['the-midnight-algorithm'], genre_id: genreMap['mystery-thriller'] },
    { book_id: bookMap['echoes-of-the-iron-sea'], genre_id: genreMap['fantasy'] },
    { book_id: bookMap['echoes-of-the-iron-sea'], genre_id: genreMap['fiction'] },
    { book_id: bookMap['a-garden-of-stolen-hours'], genre_id: genreMap['fiction'] },
    { book_id: bookMap['a-garden-of-stolen-hours'], genre_id: genreMap['romance'] },
    { book_id: bookMap['the-rust-protocol'], genre_id: genreMap['science-fiction'] },
    { book_id: bookMap['the-rust-protocol'], genre_id: genreMap['mystery-thriller'] },
    { book_id: bookMap['letters-from-the-unnamed-shore'], genre_id: genreMap['fiction'] },
    { book_id: bookMap['zero-days-hackers-memoir'], genre_id: genreMap['biography-memoir'] },
    { book_id: bookMap['zero-days-hackers-memoir'], genre_id: genreMap['computer-science'] },
    { book_id: bookMap['the-cartographer-of-lost-things'], genre_id: genreMap['history'] },
    { book_id: bookMap['the-cartographer-of-lost-things'], genre_id: genreMap['fiction'] },
    { book_id: bookMap['bright-decay'], genre_id: genreMap['science-fiction'] },
    { book_id: bookMap['bright-decay'], genre_id: genreMap['science-technology'] }
  ].filter(r => r.book_id && r.genre_id);

  const { error: rErr } = await supabase.from('book_genres').upsert(relations, { onConflict: 'book_id,genre_id' });
  if (rErr) {
    console.error('Relation error:', rErr);
    process.exit(1);
  }
  console.log(`Successfully linked ${relations.length} book-genre relationships.`);
  console.log('Seed completed successfully!');
}

seed().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
