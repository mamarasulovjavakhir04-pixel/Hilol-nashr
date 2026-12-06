import { useRef, useState } from 'react';
import { haptic } from '../telegram.js';

const SLIDES = [
  {
    emoji: '📚',
    badge: '✨',
    title: 'Kitob mutolaasini yoqtirasizmi?',
    text: '«Hilol Nashr» kitoblarini uyingizgacha tez yetkazamiz.',
    bg: '#FFF1EE',
  },
  {
    emoji: '📱',
    badge: '🛒',
    title: 'Bu qanday ishlaydi?',
    text: 'Tanlang, buyurtma bering va mutolaadan rohatlaning.',
    bg: '#FFF8E6',
  },
  {
    emoji: '🤝',
    badge: '⭐',
    title: '10,000+ kitobxon',
    text: 'allaqachon biz bilan.',
    bg: '#EEF7F0',
  },
];

export default function Onboarding({ onFinish }) {
  const [index, setIndex] = useState(0);
  const startX = useRef(null);
  const isLast = index === SLIDES.length - 1;

  const next = () => {
    haptic('light');
    if (isLast) onFinish();
    else setIndex(index + 1);
  };

  const onTouchStart = (e) => {
    startX.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e) => {
    if (startX.current === null) return;
    const dx = e.changedTouches[0].clientX - startX.current;
    if (dx < -50 && !isLast) setIndex(index + 1);
    if (dx > 50 && index > 0) setIndex(index - 1);
    startX.current = null;
  };

  return (
    <div className="onboarding" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div className="onb-top">
        {!isLast && (
          <button className="link-btn muted-link" onClick={onFinish}>
            O'tkazib yuborish
          </button>
        )}
      </div>

      <div className="onb-viewport">
        <div className="onb-track" style={{ transform: `translateX(-${index * 100}%)` }}>
          {SLIDES.map((s) => (
            <div className="onb-slide" key={s.title}>
              <div className="onb-visual" style={{ background: s.bg }}>
                <span className="onb-emoji">{s.emoji}</span>
                <span className="onb-badge">{s.badge}</span>
              </div>
              <h1 className="onb-title">{s.title}</h1>
              <p className="onb-text">{s.text}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="onb-bottom">
        <div className="dots">
          {SLIDES.map((s, i) => (
            <span key={s.title} className={i === index ? 'dot active' : 'dot'} />
          ))}
        </div>
        <button className="btn-primary btn-big" onClick={next}>
          {isLast ? 'Boshla' : 'Keyingi'}
        </button>
      </div>
    </div>
  );
}
