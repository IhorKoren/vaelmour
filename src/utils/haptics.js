export const telegramHaptic = (style = 'light') => {
  const haptic = window.Telegram?.WebApp?.HapticFeedback;
  if (!haptic) return;

  if (style === 'success' || style === 'warning' || style === 'error') {
    haptic.notificationOccurred(style);
    return;
  }

  haptic.impactOccurred(style);
};
