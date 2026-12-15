export const carriageRoutes = [
  { lane: -1.8, startZ: -70, speed: 4.5 },
  { lane: -1.8, startZ: 30, speed: 5.2 },
  { lane: 1.8, startZ: 70, speed: -4 },
  { lane: 1.8, startZ: -35, speed: -4.8 },
] as const;

const routeLength = 220;
const routeStart = -110;

export function getCarriagePositions(time: number) {
  return carriageRoutes.map((route) => {
    const progress =
      (((route.startZ - routeStart + route.speed * time) % routeLength) +
        routeLength) %
      routeLength;
    return {
      x: route.lane,
      z: routeStart + progress,
      direction: Math.sign(route.speed),
    };
  });
}
