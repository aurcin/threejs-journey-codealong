import EventEmitter from './event';
import { EVENT_TYPES } from './constants';

export default class Sizes extends EventEmitter {
  width: number;
  height: number;
  aspectRatio: number;
  pixelRatio: number;

  constructor() {
    super();
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.aspectRatio = this.width / this.height;
    this.pixelRatio = Math.min(window.devicePixelRatio, 2);

    window.addEventListener('resize', () => this.update());
  }

  update() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.aspectRatio = this.width / this.height;

    this.trigger(EVENT_TYPES.RESIZE);
  }
}
