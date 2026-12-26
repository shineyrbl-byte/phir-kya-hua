export const dayOf = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
export const OFTEN = { 3: 'Every few days', 7: 'Every week', 14: 'Every two weeks', 30: 'Every month' };
export const PLANTS = ['tulsi', 'marigold', 'sunflower', 'cactus', 'rose'];
export const ASKS = [
  'What did you want to be when you were ten?', 'Who was the strictest person in your house?', 'What did your school smell like?', 'What is the most trouble you ever got into?', 'Which song takes you straight back to college?', 'What was your first salary, and what did you buy?',
  'What did people in your street gossip about?', 'What food do you miss that nobody makes any more?', 'Who was your best friend, and where are they now?', 'What was the first film you saw in a cinema?', 'How did you and your brothers and sisters fight?', 'What is a rule you broke that nobody knows about?',
  'What was I like when I was three?', 'Which journey do you remember best?', 'What were you most afraid of as a child?', 'What did a normal Sunday look like?', 'What is the best present you ever got?', 'What did your parents never understand about you?', 'What is something you were secretly good at?', 'What would you tell yourself at my age?',
];
export const fresh = () => ({ people: [], next: 1 });
export function add(s, { name, phone, every, day }) {
  const n = String(name ?? '').trim().slice(0, 40), p = String(phone ?? '').replace(/[^\d+]/g, ''), e = Number(every);
  if (!n) throw new Error('Who should we call?'); if (p && !/^\+?\d{5,15}$/.test(p)) throw new Error('That phone number does not look right.'); if (!OFTEN[e]) throw new Error('How often?');
  return { next: s.next + 1, people: [...s.people, { id: s.next, name: n, phone: p, every: e, plant: PLANTS[(s.next - 1) % PLANTS.length], last: day - Math.ceil(e / 2), stories: [], asked: [] }] };
}
export const health = (p, day) => Math.max(0, Math.min(1, 1 - (day - p.last) / (p.every * 2))); // half gone on the day you should call
export const state = (p, day) => { const h = health(p, day); return h > 0.75 ? 'blooming' : h > 0.5 ? 'fine' : h > 0.2 ? 'thirsty' : 'drooping'; };
export const wait = (p, day) => p.every - (day - p.last);
export const order = (s, day) => [...s.people].sort((a, b) => health(a, day) - health(b, day));
export function question(p, skip = 0) { const left = ASKS.map((_, i) => i).filter((i) => !p.asked.includes(i)), pool = left.length ? left : ASKS.map((_, i) => i); return pool[(p.id * 7 + p.stories.length + skip) % pool.length]; }
export const called = (s, id, { day, ask, story }) => ({ ...s, people: s.people.map((p) => (p.id !== id ? p : { ...p, last: day, asked: story?.trim() ? [...p.asked, ask] : p.asked, stories: story?.trim() ? [...p.stories, { day, ask, text: story.trim().slice(0, 600) }] : p.stories })) });
export const remove = (s, id) => ({ ...s, people: s.people.filter((p) => p.id !== id) });
