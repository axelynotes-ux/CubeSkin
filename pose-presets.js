// Rotasi [x, y, z] dalam derajat; x negatif = ayun ke depan
export const PRESETS = {
  Idle: { rightArm: [0, 0, -3], leftArm: [0, 0, 3] },
  Walking: { rightArm: [30, 0, 0], leftArm: [-30, 0, 0], rightLeg: [-30, 0, 0], leftLeg: [30, 0, 0] },
  Running: { head: [8, 0, 0], rightArm: [70, 0, -5], leftArm: [-70, 0, 5], rightLeg: [-55, 0, 0], leftLeg: [55, 0, 0] },
  Sitting: { y: -10, rightArm: [-35, 0, 0], leftArm: [-35, 0, 0], rightLeg: [-90, 10, 0], leftLeg: [-90, -10, 0] },
  Waving: { head: [0, 0, 8], rightArm: [0, 0, -150] },
  Pointing: { head: [0, -8, 0], rightArm: [-90, 0, 0] },
  Dancing: { head: [0, 0, 12], rightArm: [0, 0, -140], leftArm: [-40, 0, 70], rightLeg: [0, 0, -15] },
  'Arms Crossed': { rightArm: [-70, 0, 40], leftArm: [-55, 0, -40] }
};
