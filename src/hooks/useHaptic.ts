export function useHaptic() {
  const vibrate = (pattern: number | number[] = 50) => {
    if ('vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  };

  const lightTap = () => vibrate(10);
  const mediumTap = () => vibrate(25);
  const heavyTap = () => vibrate(50);
  const success = () => vibrate([50, 30, 50]);
  const error = () => vibrate([100, 50, 100]);

  return { vibrate, lightTap, mediumTap, heavyTap, success, error };
}
