/**
 * A "spring": a number that chases its target smoothly, overshoots a little and
 * settles, like a real wobbly thing. Every joint of the puppet characters is one,
 * which is what makes their movement fluid instead of jumping between poses.
 */
export class Spring {
  v = 0;
  target: number;
  constructor(
    public value: number,
    /** higher = snappier */
    private stiffness = 170,
    /** lower = bouncier (1 = no overshoot) */
    private damping = 0.55,
  ) {
    this.target = value;
  }
  step(dt: number): void {
    const k = this.stiffness;
    const c = 2 * Math.sqrt(k) * this.damping;
    this.v += (k * (this.target - this.value) - c * this.v) * dt;
    this.value += this.v * dt;
  }
}
