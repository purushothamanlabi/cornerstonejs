class PolySegStub {
  instance: PolySegStub;

  constructor() {
    this.instance = this;
  }

  async initialize() {
    return;
  }

  convertContourRoiToSurface() {
    throw new Error('PolySeg is disabled in this viewer build.');
  }

  convertLabelmapToSurface() {
    throw new Error('PolySeg is disabled in this viewer build.');
  }

  convertSurfaceToLabelmap() {
    throw new Error('PolySeg is disabled in this viewer build.');
  }
}

export default PolySegStub;
