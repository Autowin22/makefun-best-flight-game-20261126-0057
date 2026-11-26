export class InputManager {
  constructor(canvas) {
    this.keys = {};
    this.keysPressed = {};
    this.mouseX = 0;
    this.mouseY = 0;
    this.mouseSteer = false;
    this.mouseThrottleDelta = 0;

    window.addEventListener('keydown', (e) => {
      if (!this.keys[e.code]) {
        this.keysPressed[e.code] = true;
      }
      this.keys[e.code] = true;
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    canvas.addEventListener('mousedown', (e) => {
      this.mouseSteer = true;
    });

    canvas.addEventListener('mouseup', (e) => {
      this.mouseSteer = false;
    });

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      // Normalized relative to center (-1 to 1)
      this.mouseX = (x - rect.width / 2) / (rect.width / 2);
      this.mouseY = (y - rect.height / 2) / (rect.height / 2);
    });

    canvas.addEventListener('wheel', (e) => {
      this.mouseThrottleDelta -= Math.sign(e.deltaY) * 5;
    });
  }

  isPressed(code) {
    return this.keysPressed[code] || false;
  }

  clearFrame() {
    this.keysPressed = {};
  }
}
