/** From 0 to 1, and always the same number for the same input, so things crumble and wobble instead of flickering. */
export const noise = (n: number) => {
  const value = Math.sin(n * 127.1) * 43758.5453;
  return value - Math.floor(value);
};
