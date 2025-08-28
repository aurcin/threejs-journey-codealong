import GUI from 'lil-gui';

export default class Gui {
  isActive: boolean = false;
  gui: GUI | null = null;

  constructor() {
    this.isActive = window.location.hash === '#debug';

    if (this.isActive) {
      this.setupGui();
    }
  }

  setupGui() {
    this.gui = new GUI({
      title: 'Debug',
    });
  }
}
