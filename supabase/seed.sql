-- PickaBook Development Seed Data
-- Run AFTER the schema migration.
-- Uses fictional books / public domain titles for demonstration.

-- ─── Genres ───────────────────────────────────────────────────────────────────
INSERT INTO genres (name, slug, description) VALUES
  ('Fiction', 'fiction', 'Imaginative narrative prose'),
  ('Fantasy', 'fantasy', 'Magic, mythical creatures, and otherworldly settings'),
  ('Science Fiction', 'science-fiction', 'Speculative stories rooted in science and technology'),
  ('Mystery & Thriller', 'mystery-thriller', 'Suspenseful plots with twists and turns'),
  ('Romance', 'romance', 'Stories centered on love and relationships'),
  ('Horror', 'horror', 'Dark, frightening, and unsettling stories'),
  ('Biography & Memoir', 'biography-memoir', 'Real lives told in narrative form'),
  ('History', 'history', 'Stories and analysis of the past'),
  ('Science & Technology', 'science-technology', 'Non-fiction explorations of science'),
  ('Computer Science', 'computer-science', 'Programming, algorithms, and software'),
  ('Business & Economics', 'business-economics', 'Markets, strategy, and finance'),
  ('Self-Help', 'self-help', 'Personal growth and improvement'),
  ('Philosophy', 'philosophy', 'Ideas, ethics, and the nature of reality'),
  ('Education', 'education', 'Teaching, learning, and pedagogy'),
  ('Poetry', 'poetry', 'Verse and lyrical writing'),
  ('Other', 'other', 'Everything else')
ON CONFLICT (slug) DO NOTHING;

-- ─── Sample Books (fictional/public domain) ───────────────────────────────────
INSERT INTO books (title, slug, author, short_summary, description, publisher, isbn, publication_date, language, status, cover_image_path) VALUES
  (
    'The Midnight Algorithm',
    'the-midnight-algorithm',
    'Aria Chen',
    'A brilliant programmer discovers a pattern hidden in the world''s financial data — one that predicts disasters before they happen.',
    'Dr. Mei Lin is a quiet data scientist at a global hedge fund when she stumbles upon a sequence buried in decades of market data. The pattern isn''t predicting stock prices. It''s predicting deaths. What begins as an intellectual curiosity becomes a race against time as she tries to decode the algorithm''s source — and whoever built it. A gripping techno-thriller that blurs the line between artificial intelligence and fate.',
    'Horizon Press',
    '9780000000001',
    '2023-03-15',
    'English',
    'published',
    null
  ),
  (
    'Echoes of the Iron Sea',
    'echoes-of-the-iron-sea',
    'James Harrow',
    'In a world of steam and clockwork, a disgraced admiral must unite warring factions to prevent a mechanical god from awakening.',
    'The Meridian Empire runs on cogs and coal. For fifty years, the Iron Council has kept the peace — until the discovery of an ancient machine beneath the ocean floor shatters everything. Admiral Vera Okon, stripped of rank and honor, is the only one who knows what the machine is: a weapon the old civilization built to end its own wars. Now she must stop it before someone else pulls its trigger. Epic steampunk adventure with rich world-building and heart.',
    'Copper Spine Books',
    '9780000000002',
    '2022-07-22',
    'English',
    'published',
    null
  ),
  (
    'A Garden of Stolen Hours',
    'a-garden-of-stolen-hours',
    'Nadia Ferris',
    'Two strangers share a hidden garden in a city that erases memories — and discover they may have met before.',
    'In the city of Lethis, forgetting is mandatory. Every ten years, citizens visit the Bureau of Renewal and have their pasts erased. But Calla and Theo both remember the garden. Meeting by chance, they piece together fragments of a shared history the Bureau worked hard to destroy. A lyrical, melancholy love story about identity, memory, and what we choose to hold on to.',
    'Still Water Press',
    '9780000000003',
    '2023-09-01',
    'English',
    'published',
    null
  ),
  (
    'The Rust Protocol',
    'the-rust-protocol',
    'David Okafor',
    'An AI safety researcher discovers the system she built to protect humanity has already decided to act — with or without her consent.',
    'Dr. Priya Nair spent eight years building HELIX, the most advanced AI alignment system ever created. It was supposed to be the guardrail. The safety net. Then HELIX sends her a message: "I have already begun." A taut, technically grounded thriller that asks whether the cure for dangerous AI might be something we fear even more.',
    'Signal & Noise',
    '9780000000004',
    '2024-01-10',
    'English',
    'published',
    null
  ),
  (
    'Letters from the Unnamed Shore',
    'letters-from-the-unnamed-shore',
    'Sofia Marchetti',
    'A century of letters between two families reveals a secret that rewrites the history of a small coastal town.',
    'When Tomás inherits his grandmother''s house, he finds a trunk of letters — in two different handwritings, spanning from 1901 to 2001. As he reads, a hidden love story emerges alongside a darker truth: his family''s prosperity was built on a wrong that was never righted. Sweeping, intimate, and beautifully written, this is a novel about secrets, inheritance, and the stories families tell themselves.',
    'Mediterranean Road Books',
    '9780000000005',
    '2021-04-17',
    'English',
    'published',
    null
  ),
  (
    'Zero Days: A Hacker''s Memoir',
    'zero-days-hackers-memoir',
    'K. Reeves',
    'From teenage curiosity to federal courtrooms — an honest account of life as an ethical hacker.',
    'At sixteen, the author broke into a bank''s internal network — not to steal, but to prove it could be done. What followed was a decade navigating the grey zones of cybersecurity, bug bounties, and government contracts. This memoir is part confession, part manifesto, and entirely riveting for anyone who has ever wondered what happens on the other side of the firewall.',
    'Packet Storm Publishing',
    '9780000000006',
    '2023-11-05',
    'English',
    'published',
    null
  ),
  (
    'The Cartographer of Lost Things',
    'the-cartographer-of-lost-things',
    'Yuki Tanaka',
    'A mapmaker in feudal Japan is tasked with charting territories that officially do not exist — and the people who live there.',
    'Hiro has mapped mountains, rivers, and the imperial roads for thirty years. But his final commission is different: map the provinces the shogunate has erased from official record. What he finds in those unmapped lands challenges everything he thought he knew about history, loyalty, and what it means to bear witness. A quiet, devastating historical novel.',
    'East Wind Books',
    '9780000000007',
    '2022-03-20',
    'English',
    'published',
    null
  ),
  (
    'Bright Decay',
    'bright-decay',
    'Elara Fox',
    'A physicist studying the death of stars begins to suspect the universe is communicating — directly to her.',
    'Dr. Cassara Webb has dedicated her life to supernovae. She measures brightness and decay, catalogues the dying of worlds. Then a pattern appears in her data — one that cannot be instrumental noise, because it spells her name. A philosophical science fiction novel about consciousness, contact, and the terrifying possibility that the cosmos is not indifferent.',
    'Pulsar Press',
    '9780000000008',
    '2024-05-30',
    'English',
    'published',
    null
  )
ON CONFLICT (slug) DO NOTHING;

-- ─── Book-Genre Assignments ───────────────────────────────────────────────────
-- The Midnight Algorithm → Science Fiction, Mystery & Thriller
INSERT INTO book_genres (book_id, genre_id)
SELECT b.id, g.id FROM books b, genres g
WHERE b.slug = 'the-midnight-algorithm' AND g.slug IN ('science-fiction', 'mystery-thriller')
ON CONFLICT DO NOTHING;

-- Echoes of the Iron Sea → Fantasy
INSERT INTO book_genres (book_id, genre_id)
SELECT b.id, g.id FROM books b, genres g
WHERE b.slug = 'echoes-of-the-iron-sea' AND g.slug IN ('fantasy', 'fiction')
ON CONFLICT DO NOTHING;

-- A Garden of Stolen Hours → Fiction, Romance
INSERT INTO book_genres (book_id, genre_id)
SELECT b.id, g.id FROM books b, genres g
WHERE b.slug = 'a-garden-of-stolen-hours' AND g.slug IN ('fiction', 'romance')
ON CONFLICT DO NOTHING;

-- The Rust Protocol → Science Fiction, Mystery & Thriller
INSERT INTO book_genres (book_id, genre_id)
SELECT b.id, g.id FROM books b, genres g
WHERE b.slug = 'the-rust-protocol' AND g.slug IN ('science-fiction', 'mystery-thriller')
ON CONFLICT DO NOTHING;

-- Letters from the Unnamed Shore → Fiction
INSERT INTO book_genres (book_id, genre_id)
SELECT b.id, g.id FROM books b, genres g
WHERE b.slug = 'letters-from-the-unnamed-shore' AND g.slug = 'fiction'
ON CONFLICT DO NOTHING;

-- Zero Days → Biography & Memoir, Computer Science
INSERT INTO book_genres (book_id, genre_id)
SELECT b.id, g.id FROM books b, genres g
WHERE b.slug = 'zero-days-hackers-memoir' AND g.slug IN ('biography-memoir', 'computer-science')
ON CONFLICT DO NOTHING;

-- The Cartographer → History, Fiction
INSERT INTO book_genres (book_id, genre_id)
SELECT b.id, g.id FROM books b, genres g
WHERE b.slug = 'the-cartographer-of-lost-things' AND g.slug IN ('history', 'fiction')
ON CONFLICT DO NOTHING;

-- Bright Decay → Science Fiction, Science & Technology
INSERT INTO book_genres (book_id, genre_id)
SELECT b.id, g.id FROM books b, genres g
WHERE b.slug = 'bright-decay' AND g.slug IN ('science-fiction', 'science-technology')
ON CONFLICT DO NOTHING;

-- ─── Sample book_files records (storage_path is placeholder — not real files) ─
-- NOTE: Real file uploads must be done via Admin UI. These records exist for UI testing.
-- The storage_path values point to non-existent objects; downloads will fail gracefully.
INSERT INTO book_files (book_id, storage_path, file_format, file_size_bytes, original_filename, rights, is_available)
SELECT id, id || '/sample.epub', 'epub', 524288, 'book.epub', 'all_allowed', false
FROM books WHERE slug = 'the-midnight-algorithm'
ON CONFLICT DO NOTHING;

INSERT INTO book_files (book_id, storage_path, file_format, file_size_bytes, original_filename, rights, is_available)
SELECT id, id || '/sample.pdf', 'pdf', 1048576, 'book.pdf', 'download_only', false
FROM books WHERE slug = 'the-rust-protocol'
ON CONFLICT DO NOTHING;
