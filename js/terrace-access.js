import * as T from 'three';

const LANDING_DEPTH = 0.48;
const POOL_EDGE_REACH = 0.9;
const TERRACE_LEVEL = -4.815;

// Floor to track-threshold dimensions from the bedroom suite plan.
const BEDROOM_THRESHOLDS = [
    ['south', 21.943, 27.789, 28.1, 28.3],
    ['south', 28.175, 34.214, 28.1, 28.3],
    ['south', 34.600, 40.639, 28.1, 28.3],
    ['south', 41.025, 46.807, 28.1, 28.3],
    ['east', 20.449, 27.683, 47.0, 47.2],
];

export function installBedroomThresholds(zoneRoot, bronze) {
    const thickness = 0.035;
    const top = 0.003;
    const floorOverlap = 0.012;
    const trackOverlap = 0.012;
    for (const [side, start, end, floor, track] of BEDROOM_THRESHOLDS) {
        const from = floor - floorOverlap;
        const to = track - 0.07 + trackOverlap;
        const south = side === 'south';
        const width = end - start;
        const depth = to - from;
        const threshold = new T.Mesh(
            new T.BoxGeometry(south ? width : depth, thickness, south ? depth : width),
            bronze,
        );
        threshold.name = 'Bedroom window threshold';
        threshold.position.set(
            south ? (start + end) / 2 : (from + to) / 2,
            top - thickness / 2,
            south ? (from + to) / 2 : (start + end) / 2,
        );
        threshold.receiveShadow = true;
        zoneRoot.add(threshold);
    }
}

export function poolLanding(player, pool) {
    const { x, y, z } = player.p;
    if (x <= pool.x0 || x >= pool.x1 || z < pool.z0 - 0.02 ||
        z > pool.z0 + POOL_EDGE_REACH || y < pool.f - 0.1 ||
        y > TERRACE_LEVEL - 0.10) return null;

    // Land on the deck side. Try adjacent points if furniture blocks the first one.
    const landingZ = pool.z0 - LANDING_DEPTH;
    for (const offset of [0, -0.4, 0.4, -0.8, 0.8]) {
        const landingX = T.MathUtils.clamp(x + offset, pool.x0 + 0.35, pool.x1 - 0.35);
        const floor = player.ground(landingX, TERRACE_LEVEL, landingZ);
        if (Math.abs(floor - TERRACE_LEVEL) > 0.08) continue;
        const landing = new T.Vector3(landingX, floor, landingZ);
        player.push(landing);
        if (landing.z > pool.z0 - 0.30 || landing.z < pool.z0 - 0.75 ||
            Math.abs(landing.x - landingX) > 0.3) continue;
        if (Math.abs(player.ground(landing.x, floor, landing.z) - floor) <= 0.08) return landing;
    }
    return null;
}

export function climbOntoTerrace(player, landing) {
    player.p.copy(landing);
    player.v.set(0, 0, 0);
    player.vy = 0;
}