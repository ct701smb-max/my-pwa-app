const CanvasHelper = {
  theme: {
    stroke: '#2563eb',
    fill: 'rgba(37, 99, 235, 0.08)',
    subStroke: '#94a3b8',
    accent: '#ef4444',
    textMain: '#1e293b',
    textAccent: '#ef4444',
    font: '12px sans-serif'
  },

  init(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setLineDash([]);
    ctx.lineWidth = 2;
    ctx.font = this.theme.font;
    return { canvas, ctx, w: canvas.width, h: canvas.height, cx: canvas.width / 2, cy: canvas.height / 2 };
  },

  getScale(canvasW, canvasH, maxValW, maxValH, padding = 80) {
    const scaleX = (canvasW - padding) / Math.max(maxValW, 1);
    const scaleY = (canvasH - padding) / Math.max(maxValH, 1);
    return Math.min(scaleX, scaleY);
  },

  drawText(ctx, text, x, y, options = {}) {
    ctx.fillStyle = options.color || this.theme.textMain;
    ctx.textAlign = options.align || 'center';
    ctx.textBaseline = options.baseline || 'alphabetic';
    ctx.fillText(text, x, y);
  },

  drawLine(ctx, p1, p2, options = {}) {
    ctx.beginPath();
    if (options.dash) {
      ctx.setLineDash(options.dash);
    } else {
      ctx.setLineDash([]);
    }
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.strokeStyle = options.color || this.theme.stroke;
    ctx.lineWidth = options.width || 1;
    ctx.stroke();
    ctx.setLineDash([]);
  },

  getSafeLabelX(x, fallback = 10) {
    return Math.max(fallback, x - 6);
  }
};