// Timing only; presentation and timer cleanup belong to the reader.
export function planDanmaku(texts: readonly string[], random: () => number = Math.random) {
  return texts.map((text, index) => ({
    text, gold: index === 0, delay: index * 520,
    top: [6, 36, 66][index % 3], duration: 5.4 + random() * 1.6,
  }));
}
