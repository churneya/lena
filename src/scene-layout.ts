/** Keep the character's proportions; crop peripheral scenery, not the centre. */
export function sceneLayout(width: number, height: number) {
  const worldWidth = Math.max(360, 800 * width / height);
  const worldHeight = worldWidth * height / width;
  return {
    viewBox: `${600 - worldWidth / 2} ${800 - worldHeight} ${worldWidth} ${worldHeight}`,
    signTransform: `translate(600 300) scale(${Math.min(1, (worldWidth - 48) / 478)}) translate(-600 -300)`,
  };
}
