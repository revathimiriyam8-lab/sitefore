export interface RectBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface AlignmentGuide {
  axis: 'x' | 'y';
  position: number;
  kind: 'edge' | 'center';
}

export interface AlignmentSnapResult {
  guides: AlignmentGuide[];
  snappedLeft: number;
  snappedTop: number;
}

export const DEFAULT_GRID_STEP_PX = 8;
export const DEFAULT_SNAP_TOLERANCE_PX = 6;

export function snapToGridPx(
  value: number,
  step = DEFAULT_GRID_STEP_PX,
  enabled = true
): number {
  if (!Number.isFinite(value)) return 0;
  if (!enabled || !Number.isFinite(step) || step <= 1) {
    return Math.round(value);
  }
  return Math.round(value / step) * step;
}

export function computeAlignmentGuides(
  active: RectBox,
  peers: RectBox[],
  tolerance = DEFAULT_SNAP_TOLERANCE_PX
): AlignmentSnapResult {
  let snappedLeft = active.left;
  let snappedTop = active.top;
  const guides: AlignmentGuide[] = [];
  if (peers.length === 0) {
    return { guides, snappedLeft, snappedTop };
  }

  const activeCenterX = active.left + active.width / 2;
  const activeRight = active.left + active.width;
  const activeCenterY = active.top + active.height / 2;
  const activeBottom = active.top + active.height;

  let bestDx = tolerance + 1;
  let bestGuideX: AlignmentGuide | null = null;
  let bestDy = tolerance + 1;
  let bestGuideY: AlignmentGuide | null = null;

  for (const peer of peers) {
    const peerCenterX = peer.left + peer.width / 2;
    const peerRight = peer.left + peer.width;
    const xCandidates: Array<{ delta: number; pos: number; kind: 'edge' | 'center' }> = [
      { delta: peer.left - active.left, pos: peer.left, kind: 'edge' },
      { delta: peerRight - activeRight, pos: peerRight, kind: 'edge' },
      { delta: peerCenterX - activeCenterX, pos: peerCenterX, kind: 'center' },
    ];
    for (const c of xCandidates) {
      if (Math.abs(c.delta) <= tolerance && Math.abs(c.delta) < Math.abs(bestDx)) {
        bestDx = c.delta;
        bestGuideX = { axis: 'x', position: c.pos, kind: c.kind };
      }
    }

    const peerCenterY = peer.top + peer.height / 2;
    const peerBottom = peer.top + peer.height;
    const yCandidates: Array<{ delta: number; pos: number; kind: 'edge' | 'center' }> = [
      { delta: peer.top - active.top, pos: peer.top, kind: 'edge' },
      { delta: peerBottom - activeBottom, pos: peerBottom, kind: 'edge' },
      { delta: peerCenterY - activeCenterY, pos: peerCenterY, kind: 'center' },
    ];
    for (const c of yCandidates) {
      if (Math.abs(c.delta) <= tolerance && Math.abs(c.delta) < Math.abs(bestDy)) {
        bestDy = c.delta;
        bestGuideY = { axis: 'y', position: c.pos, kind: c.kind };
      }
    }
  }

  if (bestGuideX) {
    snappedLeft = active.left + bestDx;
    guides.push(bestGuideX);
  }
  if (bestGuideY) {
    snappedTop = active.top + bestDy;
    guides.push(bestGuideY);
  }

  return { guides, snappedLeft, snappedTop };
}
