// The yo-yo is a weight on a string, simulated upright on screen so a somersault cannot drag it around.
// Angles follow CSS rotation: 0 hangs straight down and 180 points straight up.
const radians = Math.PI / 180;
const pull = 62;

export function createYoyo() {
  let angle = 0;
  let speed = 0;
  let length = 46;
  let lengthSpeed = 0;
  let clock = 0;

  return {
    get angle() { return angle; },
    get length() { return length; },
    reset() {
      angle = 0;
      speed = 0;
      length = 46;
      lengthSpeed = 0;
    },
    // lift: 0 is ordinary gravity, 1 is the wind of the fall holding the yo-yo overhead.
    // Returns true while there is still movement to draw.
    // side: which way to stream, from -1 (left) to 1 (right), so the string stays clear of the body.
    step(seconds: number, lift: number, side: number, sway: number, restLength: number) {
      const steps = Math.max(1, Math.ceil(seconds * 120));
      const time = seconds / steps;
      for (let index = 0; index < steps; index++) {
        clock += time;
        const lean = (side * 30 + Math.sin(clock * 3.1) * 8 + Math.sin(clock * 7.3) * 3) * radians;
        const turn = angle * radians;
        const force = pull * (lift * Math.sin(turn - lean) - (1 - lift) * Math.sin(turn)) + sway * 26;
        speed = (speed + force / radians * time) * Math.exp(-time * (1.5 + lift * 2.3));
        angle += speed * time;
        lengthSpeed = (lengthSpeed + (restLength - length) * 130 * time) * Math.exp(-time * 11);
        length += lengthSpeed * time;
      }
      const offset = Math.abs(((angle % 360) + 540) % 360 - 180);
      return lift > 0.01 || Math.abs(speed) > 2 || offset > 0.4 || Math.abs(restLength - length) > 0.2;
    },
  };
}
