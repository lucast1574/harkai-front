import { Bounds, LineUtil, Point, type Map, type Popup } from "leaflet";

// Project the route and the popup together. The popup stays the same size
// in pixels as the streets shrink, so fitting geographic bounds alone clips it.
export function fitRoutePopup(
  map: Map,
  popup: Popup,
  path: [number, number][],
) {
  const card = popup.getElement();
  const target = popup.getLatLng();
  if (!card || !target || !path.length) return false;

  const size = map.getSize();
  const top = size.y > 520 ? 120 : 64;
  const available = size.subtract([40, top + 36]);
  const w = card.offsetWidth,
    h = card.offsetHeight;
  card.style.removeProperty("translate");
  const gap =
    map.latLngToContainerPoint(target).y +
    map.getContainer().getBoundingClientRect().top -
    card.getBoundingClientRect().bottom;
  const sides = [
    ["above", -w / 2, -h - Math.max(26, gap)],
    ["below", -w / 2, 30],
    ["left", -w - 36, -h / 2],
    ["right", 36, -h / 2],
  ] as const;

  for (let zoom = 17; zoom >= map.getMinZoom(); zoom--) {
    const anchor = map.project(target, zoom);
    const points = path.map((p) => map.project(p, zoom).subtract(anchor));
    const route = new Bounds([...points, new Point(0, 0)]);
    if (!available.contains(route.getSize())) continue;
    for (const [side, x, y] of sides) {
      const box = new Bounds([x, y], [x + w, y + h]);
      const frame = new Bounds().extend(route).extend(box);
      if (!available.contains(frame.getSize())) continue;
      const safe = new Bounds([x - 10, y - 10], [x + w + 10, y + h + 10]);
      if (
        points.some(
          (p, i) => i > 0 && LineUtil.clipSegment(points[i - 1], p, safe),
        )
      )
        continue;
      card.dataset.side = side;
      card.style.translate = `${x + w / 2}px ${y + h + gap}px`;
      const center = anchor
        .add(frame.getCenter())
        .subtract([0, (top - 36) / 2]);
      map.stop().setView(map.unproject(center, zoom), zoom, { animate: false });
      return true;
    }
  }
  return false;
}
