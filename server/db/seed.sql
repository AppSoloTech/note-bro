INSERT INTO notes (title, body, category, tags)
SELECT title, body, category, tags
FROM (
  VALUES
  (
    'Welcome to Note Bro',
    'Use this app to capture quick ideas, project notes, and follow-up tasks.',
    'Getting Started',
    ARRAY['welcome', 'tips']
  ),
  (
    'Weekly planning',
    'Review priorities, write down blockers, and choose the next small action.',
    'Work',
    ARRAY['planning', 'weekly']
  ),
  (
    'Book ideas',
    'Keep a running list of books, articles, and quotes worth revisiting.',
    'Personal',
    ARRAY['reading', 'ideas']
  )
) AS examples(title, body, category, tags)
WHERE NOT EXISTS (
  SELECT 1
  FROM notes
  WHERE notes.title = examples.title
);
