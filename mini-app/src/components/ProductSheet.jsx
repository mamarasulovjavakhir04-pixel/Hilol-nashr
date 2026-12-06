import { useEffect, useRef, useState } from 'react';
import ProductImage from './ProductImage.jsx';
import { formatPrice } from '../api.js';
import { tg, haptic } from '../telegram.js';

export default function ProductSheet({ product, onClose, onAdd }) {
  const [qty, setQty] = useState(1);
  const [visible, setVisible] = useState(false);
  const closingRef = useRef(false);

  const close = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    setVisible(false);
    setTimeout(onClose, 250);
  };

  const closeRef = useRef(close);
  closeRef.current = close;

  useEffect(() => {
    const frame = requestAnimationFrame(() => setVisible(true));
    document.body.style.overflow = 'hidden';

    const onBack = () => closeRef.current();
    try {
      tg?.BackButton?.onClick(onBack);
      tg?.BackButton?.show();
    } catch {
      /* eski Telegram versiyasi */
    }

    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = '';
      try {
        tg?.BackButton?.offClick(onBack);
        tg?.BackButton?.hide();
      } catch {
        /* eski Telegram versiyasi */
      }
    };
  }, []);

  const ingredients = Array.isArray(product.ingredients) ? product.ingredients : [];
  const hasDiscount = product.oldPrice && product.oldPrice > product.newPrice;

  return (
    <div className={`sheet-backdrop ${visible ? 'show' : ''}`} onClick={close}>
      <div className={`sheet ${visible ? 'show' : ''}`} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle-area" onClick={close}>
          <div className="sheet-handle" />
        </div>

        <div className="sheet-scroll">
          <div className="sheet-img">
            <ProductImage src={product.imageUrl} alt={product.name} />
          </div>

          <div className="sheet-body">
            <span className="tag">{product.category}</span>
            <h2>{product.name}</h2>
            {product.author && <p className="sheet-author">✍️ {product.author}</p>}
            <div className="sheet-prices">
              <span className="price-new big">{formatPrice(product.newPrice)}</span>
              {hasDiscount && <span className="price-old">{formatPrice(product.oldPrice)}</span>}
            </div>
            {product.description && (
              <>
                <h4>Kitob haqida</h4>
                <p className="muted desc">{product.description}</p>
              </>
            )}

            {ingredients.length > 0 && (
              <>
                <h4>Tarkibi</h4>
                <ul className="ingredients">
                  {ingredients.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </>
            )}

            <div className="qty-row">
              <span>Miqdori</span>
              <div className="stepper">
                <button
                  aria-label="Kamaytirish"
                  onClick={() => {
                    haptic('light');
                    setQty((q) => Math.max(1, q - 1));
                  }}
                >
                  −
                </button>
                <span>{qty}</span>
                <button
                  aria-label="Ko'paytirish"
                  onClick={() => {
                    haptic('light');
                    setQty((q) => Math.min(50, q + 1));
                  }}
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="sheet-cta">
          <button className="btn-primary btn-big" onClick={() => onAdd(qty)}>
            Savatchaga qo'shish — {formatPrice(product.newPrice * qty)}
          </button>
        </div>
      </div>
    </div>
  );
}
