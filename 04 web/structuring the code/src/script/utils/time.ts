import { EVENT_TYPES } from './constants';
import Evenemitter from './event';

export default class Time extends Evenemitter {
  start: number;
  current: number;
  elapsed: number;
  delta: number;

  constructor() {
    super();

    this.start = Date.now();
    this.current = this.start;
    this.elapsed = 0;
    this.delta = 16.67; // Default to 60 FPS

    window.requestAnimationFrame(() => this.tick());
  }

  tick() {
    const currentTime = Date.now();
    this.delta = currentTime - this.current;
    this.current = currentTime;
    this.elapsed = this.current - this.start;

    this.trigger(EVENT_TYPES.TICK);

    window.requestAnimationFrame(() => this.tick());
  }
}
