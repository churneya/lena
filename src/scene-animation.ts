import type { SceneFrame } from './animation';

export function createFrameRenderer(svg: SVGSVGElement) {
  const head = svg.querySelector<SVGGElement>('#lena-head')!;
  const body = svg.querySelector<SVGGElement>('#lena-body')!;
  const legs = svg.querySelector<SVGGElement>('#lena-legs')!;
  const bottle = svg.querySelector<SVGGElement>('#bottle')!;
  const shards = svg.querySelector<SVGGElement>('#shards')!;
  const flash = svg.querySelector<SVGGElement>('#impact-flash')!;
  const stars = svg.querySelector<SVGGElement>('#stars')!;

  const show = (element: SVGElement, visible: boolean) => element.setAttribute('visibility', visible ? 'visible' : 'hidden');

  return (frame: SceneFrame) => {
    const { phase, progress: p } = frame;
    svg.dataset.phase = phase;
    let crouch = 0;
    if (phase === 'impact') crouch = Math.round(18 * p);
    if (phase === 'dazed') crouch = 18;
    if (phase === 'recover') crouch = Math.round(18 * (1 - p));
    if (phase === 'idle') crouch = frame.idleStep;
    head.setAttribute('transform', `translate(0 ${crouch})`);
    body.setAttribute('transform', `translate(0 ${crouch})`);
    legs.setAttribute('transform', `translate(0 224) scale(1 ${1 - crouch / 74}) translate(0 -224)`);

    show(bottle, phase === 'flight');
    if (phase === 'flight') {
      // Start within the camera on narrow phones, rather than outside the screen.
      const offset = Number(svg.dataset.lenaOffset ?? 0);
      const startX = Math.max(svg.viewBox.baseVal.x + 26 - offset, 290);
      const x = Math.round(startX + (581 - startX) * p);
      const y = Math.round(380 + 70 * p - Math.sin(p * Math.PI) * 50);
      bottle.setAttribute('transform', `translate(${x} ${y}) rotate(${Math.round(-70 + 250 * p)})`);
    }

    show(flash, phase === 'impact' && p < 0.55);
    show(shards, phase === 'impact' || (phase === 'dazed' && p < 0.4));
    if (phase === 'impact' || phase === 'dazed') {
      const t = phase === 'impact' ? p : 1 + p * 3;
      Array.from(shards.children).forEach((shard, index) => {
        const direction = index % 2 === 0 ? -1 : 1;
        const x = Math.round(581 + direction * (20 + index * 7) * t);
        const y = Math.round(450 - (55 - index * 6) * t + 50 * t * t);
        shard.setAttribute('transform', `translate(${x} ${y}) rotate(${Math.round(t * (index + 1) * 42)})`);
      });
    }

    show(stars, phase === 'impact' || phase === 'dazed' || phase === 'recover');
    if (phase === 'impact' || phase === 'dazed' || phase === 'recover') {
      const turn = phase === 'impact' ? p * 0.2 : phase === 'dazed' ? 0.2 + p : 1.2 + p * 0.2;
      Array.from(stars.children).forEach((star, index) => {
        const angle = turn * Math.PI * 2 + index * Math.PI * 2 / 3;
        star.setAttribute('transform', `translate(${Math.round(600 + Math.cos(angle) * 44)} ${Math.round(415 + Math.sin(angle) * 12)})`);
      });
    }
  };
}
