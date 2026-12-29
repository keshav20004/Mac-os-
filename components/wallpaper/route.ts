/** Shared shape of the drive. x is sideways, and the car travels toward -z. */
export const ROAD_Y = 0.7;
export const ROAD_HALF_WIDTH = 3.6;

/** Sideways position of the middle of the road at a given depth */
export const roadX = (z: number) => Math.sin(z * 0.018) * 9;

/** Direction the road points in at a given depth, as a turn around the y axis */
export const roadHeading = (z: number) => Math.atan(Math.cos(z * 0.018) * 0.018 * 9);
