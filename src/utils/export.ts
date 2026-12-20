import { SceneNode } from '../types/scene';
import { getAbsoluteBounds, hexToRgba } from './geometry';

export function generateCssForNode(node: SceneNode): string {
  const lines: string[] = [];
  lines.push(`/* ${node.name} */`);
  lines.push(`width: ${Math.round(node.width)}px;`);
  lines.push(`height: ${Math.round(node.height)}px;`);

  const transforms: string[] = [];
  if (node.rotation !== 0) transforms.push(`rotate(${Math.round(node.rotation)}deg)`);
  if (node.flipX) transforms.push('scaleX(-1)');
  if (node.flipY) transforms.push('scaleY(-1)');
  if (transforms.length > 0) lines.push(`transform: ${transforms.join(' ')};`);

  if (node.opacity < 1) lines.push(`opacity: ${node.opacity.toFixed(2)};`);
  if (node.blendMode && node.blendMode !== 'source-over') {
    lines.push(`mix-blend-mode: ${node.blendMode};`);
  }

  if (node.independentCorners && node.cornerRadii) {
    const { tl, tr, br, bl } = node.cornerRadii;
    lines.push(`border-radius: ${tl}px ${tr}px ${br}px ${bl}px;`);
  } else if (node.cornerRadius > 0) {
    lines.push(`border-radius: ${Math.round(node.cornerRadius)}px;`);
  }

  const visibleFill = node.fills.find((f) => f.visible);
  if (visibleFill) {
    if (visibleFill.type === 'linear') {
      lines.push(
        `background: linear-gradient(${visibleFill.angle ?? 135}deg, ${hexToRgba(visibleFill.color, visibleFill.opacity)}, ${hexToRgba(visibleFill.secondaryColor || '#9747FF', visibleFill.opacity)});`
      );
    } else if (visibleFill.type === 'radial') {
      lines.push(
        `background: radial-gradient(circle, ${hexToRgba(visibleFill.color, visibleFill.opacity)}, ${hexToRgba(visibleFill.secondaryColor || '#9747FF', visibleFill.opacity)});`
      );
    } else if (visibleFill.type === 'angular') {
      lines.push(
        `background: conic-gradient(from ${visibleFill.angle ?? 0}deg, ${hexToRgba(visibleFill.color, visibleFill.opacity)}, ${hexToRgba(visibleFill.secondaryColor || '#9747FF', visibleFill.opacity)}, ${hexToRgba(visibleFill.color, visibleFill.opacity)});`
      );
    } else if (node.type === 'text') {
      lines.push(`color: ${visibleFill.opacity < 1 ? hexToRgba(visibleFill.color, visibleFill.opacity) : visibleFill.color};`);
    } else {
      lines.push(`background: ${visibleFill.opacity < 1 ? hexToRgba(visibleFill.color, visibleFill.opacity) : visibleFill.color};`);
    }
  }

  const visibleStroke = node.strokes.find((s) => s.visible);
  if (visibleStroke) {
    const style = visibleStroke.dashed ? 'dashed' : 'solid';
    lines.push(
      `border: ${visibleStroke.width}px ${style} ${visibleStroke.opacity < 1 ? hexToRgba(visibleStroke.color, visibleStroke.opacity) : visibleStroke.color};`
    );
  }

  const shadows = node.effects
    .filter((e) => e.visible && (e.type === 'drop-shadow' || e.type === 'inner-shadow'))
    .map(
      (e) =>
        `${e.type === 'inner-shadow' ? 'inset ' : ''}${e.x}px ${e.y}px ${e.blur}px ${e.spread}px ${hexToRgba(e.color, e.opacity)}`
    );
  if (shadows.length > 0) lines.push(`box-shadow: ${shadows.join(', ')};`);

  const blurEffect = node.effects.find((e) => e.visible && e.type === 'layer-blur');
  if (blurEffect) lines.push(`filter: blur(${blurEffect.blur}px);`);

  if (node.autoLayout?.enabled) {
    if (node.autoLayout.direction === 'grid') {
      lines.push(`display: grid;`);
      lines.push(`grid-template-columns: repeat(${node.autoLayout.columns || 2}, minmax(0, 1fr));`);
      lines.push(`gap: ${node.autoLayout.gap}px;`);
      lines.push(
        `padding: ${node.autoLayout.paddingTop}px ${node.autoLayout.paddingRight}px ${node.autoLayout.paddingBottom}px ${node.autoLayout.paddingLeft}px;`
      );
    } else {
      lines.push(`display: flex;`);
      lines.push(
        `flex-direction: ${node.autoLayout.direction === 'vertical' ? 'column' : 'row'};`
      );
      if (node.autoLayout.direction === 'wrap') lines.push(`flex-wrap: wrap;`);
      lines.push(`gap: ${node.autoLayout.gap}px;`);
      lines.push(
        `padding: ${node.autoLayout.paddingTop}px ${node.autoLayout.paddingRight}px ${node.autoLayout.paddingBottom}px ${node.autoLayout.paddingLeft}px;`
      );
      const alignMap = { start: 'flex-start', center: 'center', end: 'flex-end' };
      const justifyMap = {
        start: 'flex-start',
        center: 'center',
        end: 'flex-end',
        'space-between': 'space-between',
      };
      lines.push(`align-items: ${alignMap[node.autoLayout.align]};`);
      lines.push(`justify-content: ${justifyMap[node.autoLayout.justify]};`);
    }
  }

  if (node.type === 'text' && node.text) {
    lines.push(`font-family: '${node.text.fontFamily}', sans-serif;`);
    lines.push(`font-size: ${node.text.fontSize}px;`);
    lines.push(`font-weight: ${node.text.fontWeight};`);
    lines.push(`line-height: ${node.text.lineHeight}px;`);
    if (node.text.letterSpacing !== 0) {
      lines.push(`letter-spacing: ${node.text.letterSpacing}px;`);
    }
    if (node.text.textCase === 'upper') lines.push(`text-transform: uppercase;`);
    if (node.text.textCase === 'lower') lines.push(`text-transform: lowercase;`);
    if (node.text.textCase === 'title') lines.push(`text-transform: capitalize;`);
    if (node.text.underline && node.text.strikethrough) lines.push(`text-decoration: underline line-through;`);
    else if (node.text.underline) lines.push(`text-decoration: underline;`);
    else if (node.text.strikethrough) lines.push(`text-decoration: line-through;`);
    lines.push(`text-align: ${node.text.textAlign};`);
  }

  return lines.join('\n');
}

export function generateSwiftUiForNode(node: SceneNode): string {
  const lines: string[] = [];
  lines.push(`// ${node.name}`);
  if (node.type === 'text' && node.text) {
    lines.push(`Text("${node.text.content.replace(/"/g, '\\"')}")`);
    lines.push(`    .font(.custom("${node.text.fontFamily}", size: ${node.text.fontSize}))`);
    if (node.text.letterSpacing !== 0) lines.push(`    .tracking(${node.text.letterSpacing})`);
    if (node.text.underline) lines.push(`    .underline()`);
    if (node.text.strikethrough) lines.push(`    .strikethrough()`);
  } else if (node.type === 'ellipse') {
    lines.push(`Ellipse()`);
  } else {
    lines.push(`RoundedRectangle(cornerRadius: ${Math.round(node.cornerRadius)})`);
  }
  const f = node.fills.find((fi) => fi.visible);
  if (f && node.type !== 'text') {
    lines.push(`    .fill(Color(hex: "${f.color}").opacity(${f.opacity.toFixed(2)}))`);
  }
  lines.push(`    .frame(width: ${Math.round(node.width)}, height: ${Math.round(node.height)})`);
  if (node.opacity < 1) lines.push(`    .opacity(${node.opacity.toFixed(2)})`);
  if (node.rotation !== 0) lines.push(`    .rotationEffect(.degrees(${Math.round(node.rotation)}))`);
  return lines.join('\n');
}

export function generateComposeForNode(node: SceneNode): string {
  const lines: string[] = [];
  lines.push(`// ${node.name}`);
  if (node.type === 'text' && node.text) {
    lines.push(`Text(`);
    lines.push(`    text = "${node.text.content.replace(/"/g, '\\"')}",`);
    lines.push(`    fontSize = ${node.text.fontSize}.sp,`);
    if (node.text.letterSpacing !== 0) lines.push(`    letterSpacing = ${node.text.letterSpacing}.sp,`);
    lines.push(`)`);
  } else {
    lines.push(`Box(`);
    lines.push(`    modifier = Modifier`);
    lines.push(`        .size(width = ${Math.round(node.width)}.dp, height = ${Math.round(node.height)}.dp)`);
    if (node.cornerRadius > 0) {
      lines.push(`        .clip(RoundedCornerShape(${Math.round(node.cornerRadius)}.dp))`);
    }
    const f = node.fills.find((fi) => fi.visible);
    if (f) {
      lines.push(`        .background(Color(0xFF${f.color.replace('#', '').toUpperCase()}))`);
    }
    lines.push(`)`);
  }
  return lines.join('\n');
}

function getRadii(node: SceneNode, w: number, h: number): [number, number, number, number] {
  const maxR = Math.min(Math.abs(w) / 2, Math.abs(h) / 2);
  if (node.independentCorners && node.cornerRadii) {
    return [
      Math.min(node.cornerRadii.tl, maxR),
      Math.min(node.cornerRadii.tr, maxR),
      Math.min(node.cornerRadii.br, maxR),
      Math.min(node.cornerRadii.bl, maxR),
    ];
  }
  const r = Math.min(node.cornerRadius || 0, maxR);
  return [r, r, r, r];
}

export function exportNode(
  targetId: string,
  nodes: Record<string, SceneNode>,
  format: 'png' | 'jpg' | 'svg' = 'png',
  scale = 2
): void {
  const target = nodes[targetId];
  if (!target) return;
  const bounds = getAbsoluteBounds(target, nodes);
  const safeName = target.name.replace(/\s+/g, '-').toLowerCase();

  if (format === 'svg') {
    const svgParts: string[] = [];
    const renderSvgNode = (id: string) => {
      const n = nodes[id];
      if (!n || !n.visible) return;
      const b = getAbsoluteBounds(n, nodes);
      const rx = b.x - bounds.x;
      const ry = b.y - bounds.y;
      const f = n.fills.find((fi) => fi.visible);
      const s = n.strokes.find((st) => st.visible);
      const fillAttr = f ? hexToRgba(f.color, f.opacity) : 'none';
      const strokeAttr = s ? hexToRgba(s.color, s.opacity) : 'none';
      const sw = s ? s.width : 0;

      if (n.type === 'text' && n.text) {
        svgParts.push(
          `<text x="${rx}" y="${ry + n.text.fontSize}" font-family="${n.text.fontFamily}, sans-serif" font-size="${n.text.fontSize}" font-weight="${n.text.fontWeight}" fill="${fillAttr}" opacity="${n.opacity}">${n.text.content.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`
        );
      } else if (n.type === 'ellipse') {
        svgParts.push(
          `<ellipse cx="${rx + b.width / 2}" cy="${ry + b.height / 2}" rx="${b.width / 2}" ry="${b.height / 2}" fill="${fillAttr}" stroke="${strokeAttr}" stroke-width="${sw}" opacity="${n.opacity}" />`
        );
      } else if (n.type === 'line' || n.type === 'arrow') {
        svgParts.push(
          `<line x1="${rx}" y1="${ry}" x2="${rx + b.width}" y2="${ry + b.height}" stroke="${strokeAttr}" stroke-width="${sw || 2}" opacity="${n.opacity}" />`
        );
      } else if (n.type === 'vector' && n.vectorPoints?.length) {
        const d = n.vectorPoints
          .map((p, i) => `${i === 0 ? 'M' : 'L'} ${rx + p.x} ${ry + p.y}`)
          .join(' ') + (n.vectorClosed ? ' Z' : '');
        svgParts.push(
          `<path d="${d}" fill="${n.vectorClosed ? fillAttr : 'none'}" stroke="${strokeAttr !== 'none' ? strokeAttr : '#1E1E1E'}" stroke-width="${sw || 2}" opacity="${n.opacity}" />`
        );
      } else if (n.type !== 'group') {
        svgParts.push(
          `<rect x="${rx}" y="${ry}" width="${b.width}" height="${b.height}" rx="${n.cornerRadius || 0}" fill="${fillAttr}" stroke="${strokeAttr}" stroke-width="${sw}" opacity="${n.opacity}" />`
        );
      }
      if (n.childrenIds) n.childrenIds.forEach(renderSvgNode);
    };
    renderSvgNode(targetId);

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(bounds.width)}" height="${Math.round(bounds.height)}" viewBox="0 0 ${Math.round(bounds.width)} ${Math.round(bounds.height)}">\n${svgParts.join('\n')}\n</svg>`;
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `${safeName}.svg`;
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }

  // Raster PNG / JPG
  const pad = 2;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil((bounds.width + pad * 2) * scale));
  canvas.height = Math.max(1, Math.ceil((bounds.height + pad * 2) * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  if (format === 'jpg') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  ctx.scale(scale, scale);
  ctx.translate(-bounds.x + pad, -bounds.y + pad);

  const drawTree = (id: string) => {
    const node = nodes[id];
    if (!node || !node.visible) return;
    const b = getAbsoluteBounds(node, nodes);
    ctx.save();
    ctx.globalAlpha = node.opacity;
    const radii = getRadii(node, b.width, b.height);

    const traceRect = () => {
      ctx.beginPath();
      if (node.type === 'ellipse') {
        ctx.ellipse(b.x + b.width / 2, b.y + b.height / 2, Math.max(1, b.width / 2), Math.max(1, b.height / 2), 0, 0, Math.PI * 2);
      } else {
        ctx.roundRect(b.x, b.y, b.width, b.height, radii);
      }
    };

    if (node.type === 'text' && node.text) {
      const fill = node.fills.find((f) => f.visible);
      ctx.fillStyle = fill ? hexToRgba(fill.color, fill.opacity) : '#1E1E1E';
      ctx.font = `${node.text.fontWeight} ${node.text.fontSize}px ${node.text.fontFamily}, sans-serif`;
      ctx.textBaseline = 'top';
      ctx.fillText(node.text.content, b.x, b.y);
    } else if (node.type === 'line' || node.type === 'arrow') {
      const s = node.strokes.find((st) => st.visible);
      ctx.strokeStyle = s ? hexToRgba(s.color, s.opacity) : '#1E1E1E';
      ctx.lineWidth = s ? s.width : 2;
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.x + b.width, b.y + b.height);
      ctx.stroke();
    } else if (node.type !== 'group') {
      for (const f of node.fills) {
        if (!f.visible) continue;
        traceRect();
        if (f.type === 'linear') {
          const g = ctx.createLinearGradient(b.x, b.y, b.x + b.width, b.y + b.height);
          g.addColorStop(0, hexToRgba(f.color, f.opacity));
          g.addColorStop(1, hexToRgba(f.secondaryColor || '#9747FF', f.opacity));
          ctx.fillStyle = g;
        } else {
          ctx.fillStyle = hexToRgba(f.color, f.opacity);
        }
        ctx.fill();
      }
      for (const s of node.strokes) {
        if (!s.visible) continue;
        traceRect();
        ctx.strokeStyle = hexToRgba(s.color, s.opacity);
        ctx.lineWidth = s.width;
        if (s.dashed) ctx.setLineDash([s.width * 3, s.width * 2]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    ctx.restore();

    if (node.childrenIds) {
      for (const cid of node.childrenIds) drawTree(cid);
    }
  };

  drawTree(targetId);

  const link = document.createElement('a');
  const mime = format === 'jpg' ? 'image/jpeg' : 'image/png';
  link.download = `${safeName}@${scale}x.${format}`;
  link.href = canvas.toDataURL(mime, 0.92);
  link.click();
}
