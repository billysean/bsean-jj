import * as THREE from 'three';

function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return { canvas, ctx: canvas.getContext('2d') };
}

export function createWoodTexture({
  baseColor = '#6b4428',
  grainColor = '#4c2d17',
  highlightColor = '#845735',
  repeatX = 1,
  repeatY = 1,
  planks = false,
} = {}) {
  const { canvas, ctx } = createCanvas(512, 512);
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 512, 512);

  // Organic wood grain lines
  for (let i = 0; i < 160; i++) {
    const y = (i / 160) * 512;
    ctx.beginPath();
    ctx.strokeStyle = i % 3 === 0 ? highlightColor : grainColor;
    ctx.globalAlpha = 0.08 + (i % 5) * 0.025;
    ctx.lineWidth = 1 + (i % 4);
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) {
      const wave = Math.sin(x * 0.015 + i * 0.45) * 4.5 + Math.cos(x * 0.03 - i) * 1.8;
      ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }

  // Subtle plank seams for floor
  if (planks) {
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = '#26140a';
    ctx.lineWidth = 3;
    for (let y = 0; y < 512; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
      const offset = ((y / 64) % 2) * 180 + 90;
      ctx.beginPath();
      ctx.moveTo(offset, y);
      ctx.lineTo(offset, y + 64);
      ctx.stroke();
    }
  }

  ctx.globalAlpha = 1;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  return texture;
}

export function createLatteArtTexture() {
  const { canvas, ctx } = createCanvas(512, 512);
  const cx = 256;
  const cy = 256;

  // Espresso crema gradient
  const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, 250);
  grad.addColorStop(0, '#a36a3c');
  grad.addColorStop(0.7, '#7c4824');
  grad.addColorStop(1, '#582f15');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Rosetta / heart foam art
  ctx.save();
  ctx.translate(cx, cy + 16);
  ctx.fillStyle = '#f5eadb';
  ctx.shadowColor = 'rgba(245, 234, 219, 0.45)';
  ctx.shadowBlur = 12;

  // Layered leaves
  const leaves = [
    { y: 52, rx: 88, ry: 28, rot: 0.25 },
    { y: 12, rx: 102, ry: 30, rot: 0.18 },
    { y: -32, rx: 88, ry: 28, rot: 0.12 },
    { y: -76, rx: 64, ry: 24, rot: 0.08 },
  ];
  for (const leaf of leaves) {
    ctx.beginPath();
    ctx.ellipse(-leaf.rx * 0.48, leaf.y, leaf.rx * 0.52, leaf.ry, -leaf.rot, 0, Math.PI * 2);
    ctx.ellipse(leaf.rx * 0.48, leaf.y, leaf.rx * 0.52, leaf.ry, leaf.rot, 0, Math.PI * 2);
    ctx.fill();
  }

  // Top heart
  ctx.beginPath();
  ctx.moveTo(0, -140);
  ctx.bezierCurveTo(-55, -185, -108, -110, 0, -68);
  ctx.bezierCurveTo(108, -110, 55, -185, 0, -140);
  ctx.fill();

  // Center pull-through stem
  ctx.strokeStyle = '#7c4824';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, -118);
  ctx.lineTo(0, 88);
  ctx.stroke();
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createMugWrapTexture() {
  const { canvas, ctx } = createCanvas(1024, 512);

  // Warm cream ceramic base
  ctx.fillStyle = '#f3ece2';
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle speckled ceramic glaze
  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(138, 102, 72, 0.08)' : 'rgba(255,255,255,0.22)';
    const x = (i * 173) % 1024;
    const y = (i * 97) % 512;
    ctx.beginPath();
    ctx.arc(x, y, 1 + (i % 3) * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Minimalist Janji Jiwa-inspired band & typography on front
  ctx.fillStyle = '#231812';
  ctx.fillRect(0, 188, 1024, 148);

  // Warm amber accent stripe
  ctx.fillStyle = '#d4944c';
  ctx.fillRect(0, 184, 1024, 6);
  ctx.fillRect(0, 334, 1024, 6);

  // Front emblem (positioned around u = 0.25 so it faces the camera nicely)
  const drawBadge = (cx) => {
    ctx.fillStyle = '#f8f2e8';
    ctx.font = '700 40px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('JANJI JIWA', cx, 256);

    ctx.fillStyle = '#e2b076';
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.fillText('GA4  ·  FIREBASE  ·  JIWA+', cx, 294);
  };

  drawBadge(256);
  drawBadge(768);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createLaptopScreenTexture() {
  const { canvas, ctx } = createCanvas(1024, 640);

  // Dark IDE / analytics dashboard backdrop
  const bg = ctx.createLinearGradient(0, 0, 1024, 640);
  bg.addColorStop(0, '#12151e');
  bg.addColorStop(1, '#1a1f2e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 640);

  // Top bar
  ctx.fillStyle = '#0d1017';
  ctx.fillRect(0, 0, 1024, 46);
  const dots = ['#ff5f56', '#ffbd2e', '#27c93f'];
  dots.forEach((c, idx) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(28 + idx * 22, 23, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = '#9aa6bf';
  ctx.font = '600 16px monospace';
  ctx.fillText('jiwa-backend / nestjs-rabbitmq-analytics.ts', 110, 29);

  // Left panel: NestJS + RabbitMQ code snippet
  ctx.fillStyle = '#141926';
  ctx.fillRect(24, 66, 470, 546);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 66, 470, 546);

  const codeLines = [
    { text: '@Controller("analytics")', color: '#f5b971' },
    { text: 'export class JiwaEventsService {', color: '#e2e8f0' },
    { text: '  constructor(', color: '#94a3b8' },
    { text: '    @Inject("RABBITMQ_BUS")', color: '#f5b971' },
    { text: '    private readonly rmq: ClientProxy,', color: '#7dd3fc' },
    { text: '  ) {}', color: '#94a3b8' },
    { text: '', color: '#94a3b8' },
    { text: '  @EventPattern("order.completed")', color: '#a78bfa' },
    { text: '  async trackJourney(evt: OrderDto) {', color: '#e2e8f0' },
    { text: '    await this.ga4.dispatch({', color: '#86efac' },
    { text: '      event: "purchase_coffee",', color: '#fde047' },
    { text: '      firebaseUid: evt.userId,', color: '#7dd3fc' },
    { text: '      preference: evt.drinkStyle,', color: '#7dd3fc' },
    { text: '    });', color: '#86efac' },
    { text: '    return this.rmq.emit("crm.sync", evt);', color: '#f9a8d4' },
    { text: '  }', color: '#e2e8f0' },
    { text: '}', color: '#e2e8f0' },
  ];

  ctx.font = '500 17px monospace';
  codeLines.forEach((line, idx) => {
    ctx.fillStyle = '#475569';
    ctx.fillText(String(idx + 1).padStart(2, ' '), 40, 108 + idx * 29);
    ctx.fillStyle = line.color;
    ctx.fillText(line.text, 78, 108 + idx * 29);
  });

  // Right panel top: Live GA4 / Firebase metrics
  ctx.fillStyle = '#141926';
  ctx.fillRect(516, 66, 484, 250);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.strokeRect(516, 66, 484, 250);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.fillText('JIWA+ ANALYTICS PIPELINE', 540, 106);

  ctx.fillStyle = '#38bdf8';
  ctx.font = '600 14px monospace';
  ctx.fillText('● GA4 + FIREBASE + RABBITMQ ONLINE', 540, 134);

  // Sparkline bars
  const bars = [42, 58, 52, 74, 88, 79, 96, 112, 104, 128, 142];
  bars.forEach((h, i) => {
    const x = 544 + i * 39;
    const y = 294 - h;
    const barGrad = ctx.createLinearGradient(0, y, 0, 294);
    barGrad.addColorStop(0, '#f59e0b');
    barGrad.addColorStop(1, '#b45309');
    ctx.fillStyle = barGrad;
    ctx.fillRect(x, y, 24, h);
  });

  // Right panel bottom: Architecture nodes
  ctx.fillStyle = '#141926';
  ctx.fillRect(516, 336, 484, 276);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.strokeRect(516, 336, 484, 276);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText('MICROSERVICES FLOW', 540, 376);

  const nodes = [
    { x: 540, y: 416, w: 128, h: 66, label: 'Mobile App', sub: 'GA4 / Firebase', color: '#f59e0b' },
    { x: 696, y: 416, w: 128, h: 66, label: 'NestJS API', sub: 'Tracking SDK', color: '#ef4444' },
    { x: 852, y: 416, w: 126, h: 66, label: 'RabbitMQ', sub: 'Event Queues', color: '#22c55e' },
  ];

  nodes.forEach((n, idx) => {
    ctx.fillStyle = '#1e2638';
    ctx.fillRect(n.x, n.y, n.w, n.h);
    ctx.strokeStyle = n.color;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(n.x, n.y, n.w, n.h);

    ctx.fillStyle = '#ffffff';
    ctx.font = '700 16px system-ui, sans-serif';
    ctx.fillText(n.label, n.x + 14, n.y + 29);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 13px monospace';
    ctx.fillText(n.sub, n.x + 14, n.y + 50);

    if (idx < nodes.length - 1) {
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(n.x + n.w + 4, n.y + 33);
      ctx.lineTo(n.x + n.w + 24, n.y + 33);
      ctx.stroke();
    }
  });

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 15px system-ui, sans-serif';
  ctx.fillText('✓ Implementation Guides   ✓ App Team Pairing', 542, 542);
  ctx.fillText('✓ Event Taxonomy QA       ✓ Data Compliance', 542, 574);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createWhiteboardTexture() {
  const { canvas, ctx } = createCanvas(1440, 820);

  // Clean slightly warm whiteboard enamel
  ctx.fillStyle = '#f8f7f3';
  ctx.fillRect(0, 0, 1440, 820);

  // Subtle dry-erase sheen + faint architectural dot grid
  const sheen = ctx.createLinearGradient(0, 0, 1440, 820);
  sheen.addColorStop(0, 'rgba(255,255,255,0.45)');
  sheen.addColorStop(0.5, 'rgba(235,230,220,0.12)');
  sheen.addColorStop(1, 'rgba(220,214,205,0.2)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 1440, 820);

  ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
  for (let gx = 40; gx < 1440; gx += 40) {
    for (let gy = 40; gy < 820; gy += 40) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Center vertical dashed divider splitting Left (System Infra) & Right (Data Architecture by Area)
  ctx.save();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 4;
  ctx.setLineDash([14, 12]);
  ctx.beginPath();
  ctx.moveTo(720, 48);
  ctx.lineTo(720, 772);
  ctx.stroke();
  ctx.restore();

  // Helper drawing primitives
  const drawArrow = (x1, y1, x2, y2, color = '#334155', dashed = false) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    if (dashed) ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);

    const angle = Math.atan2(y2 - y1, x2 - x1);
    const head = 13;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(angle - 0.45), y2 - head * Math.sin(angle - 0.45));
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(angle + 0.45), y2 - head * Math.sin(angle + 0.45));
    ctx.stroke();
    ctx.restore();
  };

  const drawPhoneIcon = (cx, cy, color = '#2563eb') => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = '#eff6ff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(cx - 24, cy - 42, 48, 84, 10);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(cx - 17, cy - 30, 34, 54);
    ctx.beginPath();
    ctx.arc(cx, cy + 33, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  };

  const drawCloudIcon = (cx, cy, r = 34, color = '#0284c7') => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = '#e0f2fe';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx - r * 0.65, cy + r * 0.15, r * 0.55, Math.PI * 0.5, Math.PI * 1.5);
    ctx.arc(cx - r * 0.1, cy - r * 0.3, r * 0.65, Math.PI * 1.0, Math.PI * 1.95);
    ctx.arc(cx + r * 0.65, cy + r * 0.1, r * 0.55, Math.PI * 1.5, Math.PI * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  const drawServerIcon = (cx, cy, color = '#dc2626', fill = '#fef2f2') => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = fill;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(cx - 38, cy - 30, 76, 60, 10);
    ctx.fill();
    ctx.stroke();
    // Server blades
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 26, cy - 10);
    ctx.lineTo(cx + 26, cy - 10);
    ctx.moveTo(cx - 26, cy + 10);
    ctx.lineTo(cx + 26, cy + 10);
    ctx.stroke();
    // Status LEDs
    [-19, 1, 19].forEach((dy) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx - 22, cy + dy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  };

  const drawDatabaseIcon = (cx, cy, color = '#16a34a', fill = '#f0fdf4') => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = fill;
    ctx.lineWidth = 4;
    // Cylinder body
    ctx.beginPath();
    ctx.ellipse(cx, cy - 26, 36, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 36, cy - 26);
    ctx.lineTo(cx - 36, cy + 26);
    ctx.ellipse(cx, cy + 26, 36, 13, 0, Math.PI, 0, true);
    ctx.lineTo(cx + 36, cy - 26);
    ctx.fill();
    ctx.stroke();
    // Top ellipse & middle ring
    ctx.beginPath();
    ctx.ellipse(cx, cy - 26, 36, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy, 36, 13, 0, 0, Math.PI);
    ctx.stroke();
    ctx.restore();
  };

  const drawQueuePipe = (x, y, w, h, color = '#d97706') => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = '#fffbeb';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, h / 2);
    ctx.fill();
    ctx.stroke();
    // Message envelopes inside queue
    for (let i = 0; i < 4; i++) {
      const mx = x + 22 + i * 36;
      const my = y + h / 2;
      ctx.fillStyle = '#fde68a';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2.5;
      ctx.fillRect(mx, my - 11, 24, 22);
      ctx.strokeRect(mx, my - 11, 24, 22);
      ctx.beginPath();
      ctx.moveTo(mx, my - 11);
      ctx.lineTo(mx + 12, my);
      ctx.lineTo(mx + 24, my - 11);
      ctx.stroke();
    }
    ctx.restore();
  };

  const drawCupIcon = (cx, cy, scale = 1, color = '#7c2d12', fill = '#fed7aa') => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.strokeStyle = color;
    ctx.fillStyle = fill;
    ctx.lineWidth = 3.5;
    // Cup body
    ctx.beginPath();
    ctx.moveTo(-16, -14);
    ctx.lineTo(-12, 16);
    ctx.lineTo(12, 16);
    ctx.lineTo(16, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Lid / foam
    ctx.beginPath();
    ctx.roundRect(-19, -20, 38, 7, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.stroke();
    // Straw
    ctx.beginPath();
    ctx.moveTo(4, -20);
    ctx.lineTo(9, -32);
    ctx.stroke();
    ctx.restore();
  };

  const drawPinIcon = (cx, cy, color = '#e11d48') => {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy - 12, 13, Math.PI * 0.85, Math.PI * 2.15);
    ctx.lineTo(cx, cy + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx, cy - 12, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const drawShieldIcon = (cx, cy, color = '#7c3aed') => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = '#f5f3ff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 30);
    ctx.lineTo(cx + 26, cy - 18);
    ctx.lineTo(cx + 22, cy + 10);
    ctx.quadraticCurveTo(cx, cy + 32, cx, cy + 32);
    ctx.quadraticCurveTo(cx, cy + 32, cx - 22, cy + 10);
    ctx.lineTo(cx - 26, cy - 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Checkmark inside shield
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy + 2);
    ctx.lineTo(cx - 2, cy + 11);
    ctx.lineTo(cx + 12, cy - 8);
    ctx.stroke();
    ctx.restore();
  };

  // ========================================================
  // LEFT HALF: SYSTEM INFRASTRUCTURE DESIGN (PICTORIAL)
  // ========================================================
  // Subtle header icon badge (visual only, tiny tag)
  ctx.fillStyle = '#1e293b';
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText('SYSTEM INFRASTRUCTURE', 54, 72);
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(54, 84);
  ctx.lineTo(340, 84);
  ctx.stroke();

  // Client phones (left column)
  drawPhoneIcon(106, 220, '#2563eb');
  drawPhoneIcon(106, 370, '#2563eb');
  drawPhoneIcon(106, 520, '#0284c7');

  // Cloud + Load Balancer / API Gateway
  drawCloudIcon(252, 295, 42, '#0284c7');
  drawShieldIcon(252, 465, '#0f766e');

  drawArrow(136, 220, 200, 278, '#2563eb');
  drawArrow(136, 370, 202, 318, '#2563eb');
  drawArrow(136, 520, 218, 476, '#0284c7');
  drawArrow(252, 344, 252, 426, '#0f766e');

  // Microservices Cluster (dashed enclosure box with 3 server nodes)
  ctx.save();
  ctx.strokeStyle = 'rgba(220, 38, 38, 0.45)';
  ctx.fillStyle = 'rgba(254, 242, 242, 0.45)';
  ctx.lineWidth = 3.5;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.roundRect(352, 134, 152, 410, 20);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  drawServerIcon(428, 205, '#dc2626', '#ffffff');
  drawServerIcon(428, 338, '#dc2626', '#ffffff');
  drawServerIcon(428, 471, '#dc2626', '#ffffff');

  drawArrow(302, 295, 384, 212, '#dc2626');
  drawArrow(302, 315, 384, 338, '#dc2626');
  drawArrow(284, 465, 384, 471, '#dc2626');

  // RabbitMQ Queue Pipe below microservices
  drawQueuePipe(195, 622, 290, 56, '#d97706');
  drawArrow(428, 512, 428, 616, '#d97706');
  drawArrow(340, 622, 340, 544, '#d97706', true);

  // Databases & Cache (right column of left half)
  drawDatabaseIcon(618, 228, '#16a34a', '#f0fdf4');
  drawDatabaseIcon(618, 392, '#0891b2', '#ecfeff');
  drawDatabaseIcon(618, 558, '#ea580c', '#fff7ed');

  drawArrow(472, 205, 576, 224, '#16a34a');
  drawArrow(472, 338, 576, 388, '#0891b2');
  drawArrow(472, 471, 576, 550, '#ea580c');
  drawArrow(490, 650, 578, 588, '#d97706');

  // Health/monitoring pulse doodle bottom-left
  ctx.save();
  ctx.strokeStyle = '#16a34a';
  ctx.lineWidth = 3.5;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(54, 616, 114, 68, 12);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(68, 656);
  ctx.lineTo(86, 656);
  ctx.lineTo(96, 632);
  ctx.lineTo(108, 670);
  ctx.lineTo(120, 646);
  ctx.lineTo(132, 656);
  ctx.lineTo(154, 656);
  ctx.stroke();
  ctx.restore();

  // ========================================================
  // RIGHT HALF: DATA ARCHITECTURE — TASTE PREFERENCE BY AREA
  // ========================================================
  ctx.fillStyle = '#1e293b';
  ctx.font = '700 22px system-ui, sans-serif';
  ctx.fillText('DATA ARCHITECTURE · TASTE BY AREA', 762, 72);
  ctx.strokeStyle = '#0891b2';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(762, 84);
  ctx.lineTo(1190, 84);
  ctx.stroke();

  // Stylized Regional Map Canvas (Top Right)
  ctx.save();
  ctx.fillStyle = '#ecfeff';
  ctx.strokeStyle = '#0891b2';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(762, 116, 616, 266, 22);
  ctx.fill();
  ctx.stroke();

  // Stylized archipelago / city-zone island silhouettes
  ctx.fillStyle = '#bae6fd';
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 3;
  // Island 1 (West / Jakarta-West Java)
  ctx.beginPath();
  ctx.moveTo(792, 232);
  ctx.quadraticCurveTo(840, 170, 945, 206);
  ctx.quadraticCurveTo(990, 245, 940, 298);
  ctx.quadraticCurveTo(860, 326, 796, 280);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Island 2 (Central / East Java)
  ctx.beginPath();
  ctx.moveTo(985, 248);
  ctx.quadraticCurveTo(1065, 210, 1152, 240);
  ctx.quadraticCurveTo(1188, 284, 1130, 328);
  ctx.quadraticCurveTo(1038, 344, 982, 296);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Island 3 (Bali / East region)
  ctx.beginPath();
  ctx.moveTo(1204, 214);
  ctx.quadraticCurveTo(1275, 168, 1344, 212);
  ctx.quadraticCurveTo(1362, 276, 1300, 314);
  ctx.quadraticCurveTo(1224, 322, 1198, 268);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dashed regional network links
  ctx.strokeStyle = 'rgba(15, 118, 110, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(874, 232);
  ctx.lineTo(1070, 262);
  ctx.lineTo(1275, 236);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Area Pins + Distinct Taste Cups (Sweet / Matcha / Espresso / Caramel)
  // Area 1: Kopi Susu (Amber)
  drawPinIcon(854, 236, '#e11d48');
  drawCupIcon(910, 246, 0.85, '#7c2d12', '#fdba74');

  // Area 2: Matcha / Creamy (Green)
  drawPinIcon(1050, 266, '#d97706');
  drawCupIcon(1106, 276, 0.85, '#14532d', '#86efac');

  // Area 3: Dark Espresso / Cold Brew (Espresso/Purple)
  drawPinIcon(1254, 236, '#7c3aed');
  drawCupIcon(1310, 246, 0.85, '#3b0764', '#d8b4fe');

  // Mini taste preference indicator dots under each area
  const drawMiniBars = (x, y, heights, colors) => {
    heights.forEach((h, i) => {
      ctx.fillStyle = colors[i];
      ctx.fillRect(x + i * 14, y - h, 10, h);
    });
  };
  drawMiniBars(842, 360, [34, 20, 14], ['#f97316', '#22c55e', '#8b5cf6']);
  drawMiniBars(1042, 360, [16, 36, 22], ['#f97316', '#22c55e', '#8b5cf6']);
  drawMiniBars(1248, 360, [20, 14, 38], ['#f97316', '#22c55e', '#8b5cf6']);

  // Arrows flowing down from the 3 regional clusters into the Event Collector
  drawArrow(872, 388, 965, 456, '#0891b2');
  drawArrow(1072, 388, 1072, 456, '#0891b2');
  drawArrow(1272, 388, 1175, 456, '#0891b2');

  // Middle Funnel / Event Stream Collector (Firebase + GA4 pictograms)
  ctx.save();
  ctx.strokeStyle = '#f59e0b';
  ctx.fillStyle = '#fffbeb';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(920, 464);
  ctx.lineTo(1224, 464);
  ctx.lineTo(1148, 548);
  ctx.lineTo(996, 548);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Flame icon (Firebase-inspired) + Analytics bars (GA4-inspired) inside funnel
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(1032, 526);
  ctx.quadraticCurveTo(1012, 502, 1034, 478);
  ctx.quadraticCurveTo(1056, 502, 1032, 526);
  ctx.fill();

  ctx.fillStyle = '#ea580c';
  ctx.fillRect(1082, 510, 10, 18);
  ctx.fillRect(1098, 498, 10, 30);
  ctx.fillRect(1114, 484, 10, 44);
  ctx.restore();

  // Arrows from Collector to Bottom Row: Compliance Shield + Taste Matrix + Data Warehouse
  drawArrow(1020, 554, 868, 636, '#7c3aed');
  drawArrow(1072, 554, 1072, 622, '#0891b2');
  drawArrow(1124, 554, 1278, 636, '#16a34a');

  // Bottom Left (of right half): Compliance & Privacy Shield
  drawShieldIcon(846, 682, '#7c3aed');

  // Bottom Center (of right half): Taste Preference Radar / Matrix Chart
  ctx.save();
  const rcx = 1072;
  const rcy = 684;
  const rr = 58;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(rcx, rcy, rr, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(rcx, rcy, rr * 0.55, 0, Math.PI * 2);
  ctx.stroke();

  // Radar axes
  for (let a = 0; a < 5; a++) {
    const ang = -Math.PI / 2 + (a * Math.PI * 2) / 5;
    ctx.beginPath();
    ctx.moveTo(rcx, rcy);
    ctx.lineTo(rcx + Math.cos(ang) * rr, rcy + Math.sin(ang) * rr);
    ctx.stroke();
  }
  // Taste preference polygon overlay
  const vals = [0.88, 0.72, 0.54, 0.82, 0.65];
  ctx.fillStyle = 'rgba(249, 115, 22, 0.34)';
  ctx.strokeStyle = '#ea580c';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  vals.forEach((v, i) => {
    const ang = -Math.PI / 2 + (i * Math.PI * 2) / 5;
    const px = rcx + Math.cos(ang) * rr * v;
    const py = rcy + Math.sin(ang) * rr * v;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Bottom Right: Regional Analytics Warehouse Cylinder
  drawDatabaseIcon(1296, 682, '#16a34a', '#f0fdf4');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createCafeMenuBoardTexture() {
  const { canvas, ctx } = createCanvas(1024, 512);
  ctx.fillStyle = '#1d1b1a';
  ctx.fillRect(0, 0, 1024, 512);

  // Chalkboard border
  ctx.strokeStyle = 'rgba(245, 224, 195, 0.25)';
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 984, 472);

  ctx.fillStyle = '#f4dfc3';
  ctx.font = '700 46px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('KOPI JANJI JIWA · BREW BAR', 512, 92);

  ctx.strokeStyle = 'rgba(212, 148, 76, 0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(220, 118);
  ctx.lineTo(804, 118);
  ctx.stroke();

  const leftItems = [
    ['ES KOPI SUSU', '22K'],
    ['KOPI SOKLAT', '24K'],
    ['SOY COFFEE LATTE', '28K'],
    ['CARAMEL MACCHIATO', '29K'],
  ];
  const rightItems = [
    ['EARL GREY MILK TEA', '25K'],
    ['MATCHA LATTE', '26K'],
    ['JIWA TOAST EGG', '30K'],
    ['CRISPY CHICKEN TOAST', '34K'],
  ];

  ctx.font = '600 26px system-ui, sans-serif';
  ctx.textAlign = 'left';
  leftItems.forEach(([name, price], i) => {
    const y = 190 + i * 70;
    ctx.fillStyle = '#efe5d6';
    ctx.fillText(name, 78, y);
    ctx.fillStyle = '#d4944c';
    ctx.fillText(price, 418, y);
  });

  rightItems.forEach(([name, price], i) => {
    const y = 190 + i * 70;
    ctx.fillStyle = '#efe5d6';
    ctx.fillText(name, 548, y);
    ctx.fillStyle = '#d4944c';
    ctx.fillText(price, 892, y);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
