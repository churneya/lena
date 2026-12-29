/** Keep the character's proportions; crop peripheral scenery, not the centre. */
export function sceneLayout(width: number, height: number) {
  const worldWidth = Math.max(360, 800 * width / height);
  const worldHeight = worldWidth * height / width;
  const compact = Math.max(0, Math.min(1, (1000 - worldWidth) / 640));
  const lenaOffset = Math.round(-88 * compact);
  const carWidth = 360 - 180 * compact;
  const railWidth = carWidth + 56;
  const railHeight = railWidth * 120 / 420;
  return {
    viewBox: `${600 - worldWidth / 2} ${800 - worldHeight} ${worldWidth} ${worldHeight}`,
    signTransform: `translate(600 300) scale(${Math.min(1, (worldWidth - 48) / 478)}) translate(-600 -300)`,
    lenaOffset,
    car: { x: 682 + lenaOffset, y: 704 - carWidth / 2, width: carWidth, height: carWidth / 2 },
    guardrail: { x: 666 + lenaOffset, y: 696 - railHeight, width: railWidth, height: railHeight },
  };
}
