import { useEffect, useState } from 'react';
import { storage } from '../storage.js';

const STORIES = [
  {
    id: 'yangi',
    title: 'Yangi',
    emoji: '🆕',
    bg: 'linear-gradient(160deg,#ff7a59,#e53935)',
    heading: 'Yangi nashrlar',
    text: "«Hilol Nashr»ning eng so'nggi kitoblari bosh sahifadagi «Yangi kitoblar» bo'limida.",
  },
  {
    id: 'chegirma',
    title: 'Chegirma',
    emoji: '🏷️',
    bg: 'linear-gradient(160deg,#ffb347,#ff7b00)',
    heading: 'Chegirmadagi kitoblar',
    text: 'Eski narxi chizilgan kitoblarni katalogdan toping va arzonroq xarid qiling.',
  },
  {
    id: 'tafsir',
    title: 'Tafsir',
    emoji: '📖',
    bg: 'linear-gradient(160deg,#4cd388,#1b9e55)',
    heading: '«Tafsiri Hilol»',
    text: 'Shayx Muhammad Sodiq Muhammad Yusuf hazratlarining mashhur tafsiri katalogda.',
  },
  {
    id: 'yetkazish',
    title: 'Yetkazish',
    emoji: '🚚',
    bg: 'linear-gradient(160deg,#5ab0ff,#1e6fd9)',
    heading: 'Uyingizgacha yetkazamiz',
    text: "Buyurtma berganingizdan so'ng kuryerimiz siz bilan bog'lanadi.",
  },
  {
    id: 'sovga',
    title: "Sovg'a",
    emoji: '🎁',
    bg: 'linear-gradient(160deg,#f7d046,#e8a400)',
    heading: "Kitob — eng yaxshi sovg'a",
    text: "Savatchada sovg'abop qadoqlashni atigi 5,000 so'mga qo'shing.",
  },
];

const DURATION = 5000;

export default function Stories() {
  const [seen, setSeen] = useState(() => storage.getJSON('seenStories', []));
  const [open, setOpen] = useState(null);

  useEffect(() => {
    if (open === null) return undefined;

    const { id } = STORIES[open];
    setSeen((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      storage.setJSON('seenStories', next);
      return next;
    });

    const timer = setTimeout(() => {
      setOpen((current) => (current !== null && current < STORIES.length - 1 ? current + 1 : null));
    }, DURATION);
    return () => clearTimeout(timer);
  }, [open]);

  const onViewerClick = (e) => {
    const isLeft = e.clientX < window.innerWidth * 0.3;
    if (isLeft) setOpen(open > 0 ? open - 1 : 0);
    else setOpen(open < STORIES.length - 1 ? open + 1 : null);
  };

  const story = open !== null ? STORIES[open] : null;

  return (
    <>
      <div className="stories h-scroll">
        {STORIES.map((s, i) => (
          <button key={s.id} className="story" onClick={() => setOpen(i)}>
            <span className={`story-ring ${seen.includes(s.id) ? 'seen' : ''}`}>
              <span className="story-circle" style={{ background: s.bg }}>
                {s.emoji}
              </span>
            </span>
            <span className="story-title">{s.title}</span>
          </button>
        ))}
      </div>

      {story && (
        <div className="story-viewer" style={{ background: story.bg }} onClick={onViewerClick}>
          <div className="story-progress">
            {STORIES.map((s, i) => (
              <span key={s.id} className="bar">
                <span
                  key={i === open ? `active-${open}` : s.id}
                  className={`fill ${i < open ? 'done' : ''} ${i === open ? 'active' : ''}`}
                />
              </span>
            ))}
          </div>
          <button
            className="story-close"
            aria-label="Yopish"
            onClick={(e) => {
              e.stopPropagation();
              setOpen(null);
            }}
          >
            ✕
          </button>
          <div className="story-content">
            <div className="story-big-emoji">{story.emoji}</div>
            <h2>{story.heading}</h2>
            <p>{story.text}</p>
          </div>
        </div>
      )}
    </>
  );
}
