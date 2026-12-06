export const tg = window.Telegram?.WebApp;
export const initData = tg?.initData || '';
export const tgUser = tg?.initDataUnsafe?.user || null;

export function setupTelegram() {
  if (!tg) return;
  try {
    tg.ready();
    tg.expand();
  } catch {
    /* eski Telegram versiyasi */
  }
  try {
    tg.setHeaderColor('#ffffff');
    tg.setBackgroundColor('#ffffff');
    tg.setBottomBarColor?.('#ffffff');
  } catch {
    /* eski Telegram versiyasi */
  }
  try {
    tg.disableVerticalSwipes?.();
  } catch {
    /* eski Telegram versiyasi */
  }
}

export function haptic(style = 'light') {
  try {
    tg?.HapticFeedback?.impactOccurred(style);
  } catch {
    /* qo'llab-quvvatlanmaydi */
  }
}

export function notify(type = 'success') {
  try {
    tg?.HapticFeedback?.notificationOccurred(type);
  } catch {
    /* qo'llab-quvvatlanmaydi */
  }
}
