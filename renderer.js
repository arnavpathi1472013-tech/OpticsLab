/**
 * renderer.js
 * Handles HTML5 Canvas drawing: grids, mirrors, lenses, labels, and light rays.
 */

const canvas = document.getElementById('opticsCanvas');
const ctx = canvas.getContext('2d');
const container = document.getElementById('canvasContainer');

function render() {
    const rect = container.getBoundingClientRect();
    const width = rect.width || window.innerWidth;
    const height = rect.height || Math.max(380, window.innerHeight * 0.5);
    const scale = state.pixelsPerCm;

    const originX = state.type.includes('mirror') ? width * 0.62 : width * 0.5;
    const originY = height * 0.52;

    ctx.clearRect(0, 0, width, height);

    if (state.showGrid) {
        drawGrid(width, height, originX, originY, scale);
    }

    drawPrincipalAxis(width, originX, originY);
    drawOpticalDevice(originX, originY, scale);
    drawCardinalPoints(originX, originY, scale);

    const optics = calculateOptics();
    if (state.isInfinity) {
        drawInfinityRays(originX, originY, scale, width, optics);
    } else {
        drawFiniteObjectAndRays(originX, originY, scale, width, height, optics);
    }
}

function drawGrid(width, height, ox, oy, scale) {
    const step = scale * 5;
    const minorStep = scale;

    if (minorStep >= 7) {
        ctx.strokeStyle = 'rgba(30, 41, 59, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = ox % minorStep; x < width; x += minorStep) { ctx.moveTo(x, 0); ctx.lineTo(x, height); }
        for (let y = oy % minorStep; y < height; y += minorStep) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
        ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(51, 65, 85, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = ox % step; x < width; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, height); }
    for (let y = oy % step; y < height; y += step) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
    ctx.stroke();

    ctx.fillStyle = '#475569';
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    for (let cm = -100; cm <= 100; cm += 10) {
        if (cm === 0) continue;
        const x = ox + cm * scale;
        if (x > 20 && x < width - 20) ctx.fillText(`${cm}`, x, height - 10);
    }
}

function drawPrincipalAxis(width, ox, oy) {
    ctx.save();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(0, oy);
    ctx.lineTo(width, oy);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#64748b';
    ctx.font = '500 11px "Inter", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Principal Axis', 14, oy - 8);
}

function drawOpticalDevice(ox, oy, scale) {
    const halfH = (state.aperture / 2) * scale;
    const R = 2 * state.fMag * scale;
    ctx.save();

    if (state.type === 'plane-mirror') {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(ox, oy - halfH);
        ctx.lineTo(ox, oy + halfH);
        ctx.stroke();

        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.5;
        for (let y = oy - halfH; y <= oy + halfH; y += 8) {
            ctx.beginPath();
            ctx.moveTo(ox, y);
            ctx.lineTo(ox + 8, y + 6);
            ctx.stroke();
        }
    } else if (state.type === 'concave-mirror') {
        const safeR = Math.max(R, halfH * 1.05);
        const maxAngle = Math.asin(Math.min(0.95, halfH / safeR));
        const centerX = ox - safeR;

        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(centerX, oy, safeR, -maxAngle, maxAngle);
        ctx.stroke();

        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.5;
        const steps = Math.max(10, Math.floor((2 * maxAngle * safeR) / 9));
        for (let i = 0; i <= steps; i++) {
            const a = -maxAngle + (2 * maxAngle * i) / steps;
            const px = centerX + safeR * Math.cos(a);
            const py = oy + safeR * Math.sin(a);
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(px + 8 * Math.cos(a), py + 8 * Math.sin(a) + 4);
            ctx.stroke();
        }
    } else if (state.type === 'convex-mirror') {
        const safeR = Math.max(R, halfH * 1.05);
        const maxAngle = Math.asin(Math.min(0.95, halfH / safeR));
        const centerX = ox + safeR;

        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(centerX, oy, safeR, Math.PI - maxAngle, Math.PI + maxAngle);
        ctx.stroke();

        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.5;
        const steps = Math.max(10, Math.floor((2 * maxAngle * safeR) / 9));
        for (let i = 0; i <= steps; i++) {
            const a = Math.PI - maxAngle + (2 * maxAngle * i) / steps;
            const px = centerX + safeR * Math.cos(a);
            const py = oy + safeR * Math.sin(a);
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(px + 8, py + 5);
            ctx.stroke();
        }
    } else if (state.type === 'convex-lens') {
        const bulge = Math.min(halfH * 0.45, Math.max(8, (halfH * halfH) / (2.2 * R)));
        const safeR = (halfH * halfH + bulge * bulge) / (2 * bulge);
        const angle = Math.asin(halfH / safeR);

        ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(ox - safeR + bulge, oy, safeR, -angle, angle);
        ctx.arc(ox + safeR - bulge, oy, safeR, Math.PI - angle, Math.PI + angle);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        drawOpticalCenterLine(ox, oy, halfH);
    } else if (state.type === 'concave-lens') {
        const edgeHalfThick = Math.min(28, Math.max(11, (halfH * halfH) / (2.4 * R) + 7));
        const centerHalfThick = 4;
        const indent = edgeHalfThick - centerHalfThick;
        const safeR = (halfH * halfH + indent * indent) / (2 * indent);
        const angle = Math.asin(halfH / safeR);

        ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(ox - edgeHalfThick, oy - halfH);
        ctx.lineTo(ox + edgeHalfThick, oy - halfH);
        ctx.arc(ox + centerHalfThick + safeR, oy, safeR, Math.PI + angle, Math.PI - angle, true);
        ctx.lineTo(ox - edgeHalfThick, oy + halfH);
        ctx.arc(ox - centerHalfThick - safeR, oy, safeR, angle, -angle, true);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        drawOpticalCenterLine(ox, oy, halfH);
    }

    ctx.restore();
}

function drawOpticalCenterLine(ox, oy, halfH) {
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(ox, oy - halfH - 8);
    ctx.lineTo(ox, oy + halfH + 8);
    ctx.stroke();
    ctx.setLineDash([]);
}

function drawCardinalPoints(ox, oy, scale) {
    const isMirror = state.type.includes('mirror');
    const fPx = state.fMag * scale;

    drawPointMarker(ox, oy, isMirror ? 'P' : 'O', '#f8fafc', 14);
    if (state.type === 'plane-mirror') return;

    if (state.type === 'concave-mirror') {
        drawPointMarker(ox - fPx, oy, 'F', '#fbbf24', 16);
        drawPointMarker(ox - 2 * fPx, oy, 'C', '#38bdf8', 16);
    } else if (state.type === 'convex-mirror') {
        drawPointMarker(ox + fPx, oy, 'F', '#fbbf24', 16);
        drawPointMarker(ox + 2 * fPx, oy, 'C', '#38bdf8', 16);
    } else {
        drawPointMarker(ox - fPx, oy, 'F₁', '#fbbf24', 16);
        drawPointMarker(ox - 2 * fPx, oy, '2F₁', '#38bdf8', 16);
        drawPointMarker(ox + fPx, oy, 'F₂', '#fbbf24', 16);
        drawPointMarker(ox + 2 * fPx, oy, '2F₂', '#38bdf8', 16);
    }
}

function drawPointMarker(x, y, label, color, yOffset) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = '700 12px "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y + yOffset + 4);
    ctx.restore();
}

function drawRay(x1, y1, x2, y2, color, isDashed = false, hasArrow = true) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = isDashed ? 1.6 : 2;
    if (isDashed) ctx.setLineDash([5, 5]);

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.setLineDash([]);

    if (hasArrow && Math.hypot(x2 - x1, y2 - y1) > 28) {
        const mx = (x1 + x2) * 0.5;
        const my = (y1 + y2) * 0.5;
        const angle = Math.atan2(y2 - y1, x2 - x1);
        const headLen = 7;

        ctx.beginPath();
        ctx.moveTo(mx + headLen * Math.cos(angle), my + headLen * Math.sin(angle));
        ctx.lineTo(mx - headLen * Math.cos(angle - Math.PI / 6), my - headLen * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(mx - headLen * 0.5 * Math.cos(angle), my - headLen * 0.5 * Math.sin(angle));
        ctx.lineTo(mx - headLen * Math.cos(angle + Math.PI / 6), my - headLen * Math.sin(angle + Math.PI / 6));
        ctx.closePath();
        ctx.fill();
    }
    ctx.restore();
}

function drawArrowObject(x, yBase, heightPx, color, label, isVirtual = false, isInteractive = false) {
    const yTip = yBase - heightPx;
    const dir = heightPx >= 0 ? -1 : 1;
    const headSize = Math.min(11, Math.max(6, Math.abs(heightPx) * 0.25));

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3;
    if (isVirtual) ctx.setLineDash([4, 3]);

    ctx.beginPath();
    ctx.moveTo(x, yBase);
    ctx.lineTo(x, yTip);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.moveTo(x, yTip);
    ctx.lineTo(x - 5.5, yTip - dir * headSize);
    ctx.lineTo(x + 5.5, yTip - dir * headSize);
    ctx.closePath();
    ctx.fill();

    if (isInteractive) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.beginPath();
        ctx.arc(x, yTip, 10, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.font = '600 11px "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, heightPx >= 0 ? yTip - 10 : yTip + 16);
    ctx.restore();
}

function drawInfinityRays(ox, oy, scale, width, optics) {
    const halfH = (state.aperture / 2) * scale * 0.85;
    const rayOffsets = [-halfH * 0.8, -halfH * 0.4, halfH * 0.4, halfH * 0.8];
    const fPx = state.fMag * scale;

    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(16, 48, 175, 28, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.font = '600 11px "Inter", sans-serif';
    ctx.fillText('Object at Infinity (u = -∞)', 26, 66);
    ctx.restore();

    rayOffsets.forEach(dy => {
        const yHit = oy + dy;
        drawRay(10, yHit, ox, yHit, '#fbbf24', false, true);

        if (state.type === 'plane-mirror') {
            drawRay(ox, yHit + 3, 10, yHit + 3, '#34d399', false, true);
        } else if (state.type === 'concave-mirror') {
            const fx = ox - fPx;
            const slope = (oy - yHit) / (fx - ox);
            drawRay(ox, yHit, 0, yHit + slope * (0 - ox), '#34d399', false, true);
        } else if (state.type === 'convex-mirror') {
            const fx = ox + fPx;
            const slope = (yHit - oy) / (ox - fx);
            drawRay(ox, yHit, 0, yHit + slope * (0 - ox), '#34d399', false, true);
            drawRay(ox, yHit, fx, oy, '#fb7185', true, false);
        } else if (state.type === 'convex-lens') {
            const fx = ox + fPx;
            const slope = (oy - yHit) / (fx - ox);
            drawRay(ox, yHit, width, yHit + slope * (width - ox), '#34d399', false, true);
        } else if (state.type === 'concave-lens') {
            const fx = ox - fPx;
            const slope = (yHit - oy) / (ox - fx);
            drawRay(ox, yHit, width, yHit + slope * (width - ox), '#34d399', false, true);
            drawRay(ox, yHit, fx, oy, '#fb7185', true, false);
        }
    });

    if (!optics.isPlane) {
        const imgX = ox + optics.f * scale;
        ctx.save();
        ctx.fillStyle = optics.isReal ? '#34d399' : '#fb7185';
        ctx.beginPath();
        ctx.arc(imgX, oy, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '600 11px "Inter", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Point Image', imgX, oy - 12);
        ctx.restore();
    }
}

function drawFiniteObjectAndRays(ox, oy, scale, width, height, optics) {
    const objX = ox + optics.u * scale;
    const objH = state.objHeight * scale;
    const tipX = objX;
    const tipY = oy - objH;
    const fPx = state.fMag * scale;

    const incCol = '#fbbf24';
    const outCol = '#34d399';
    const virCol = '#fb7185';

    function extendRay(x1, y1, x2, y2, goRight) {
        const dx = x2 - x1;
        if (Math.abs(dx) < 0.001) return { x: x2, y: goRight ? height : 0 };
        const slope = (y2 - y1) / dx;
        const targetX = goRight ? width + 50 : -50;
        return { x: targetX, y: y1 + slope * (targetX - x1) };
    }

    if (state.type === 'plane-mirror') {
        const imgX = ox + optics.v * scale;
        drawRay(tipX, tipY, ox, tipY, incCol);
        drawRay(ox, tipY + 2, -50, tipY + 2, outCol);
        drawRay(ox, tipY, imgX, tipY, virCol, true, false);

        drawRay(tipX, tipY, ox, oy, incCol);
        const end2 = extendRay(imgX, tipY, ox, oy, false);
        drawRay(ox, oy, end2.x, end2.y, outCol);
        drawRay(ox, oy, imgX, tipY, virCol, true, false);

        if (state.showThirdRay) {
            const hitY3 = Math.min(oy + (state.aperture * 0.35) * scale, oy + objH * 0.7);
            drawRay(tipX, tipY, ox, hitY3, incCol);
            const end3 = extendRay(imgX, tipY, ox, hitY3, false);
            drawRay(ox, hitY3, end3.x, end3.y, outCol);
            drawRay(ox, hitY3, imgX, tipY, virCol, true, false);
        }
        drawArrowObject(imgX, oy, objH, virCol, 'Virtual Image', true, false);
    } else if (state.type === 'concave-mirror') {
        const fx = ox - fPx;
        const cx = ox - 2 * fPx;
        const imgX = ox + optics.v * scale;
        const imgTipY = oy - optics.hi * scale;

        drawRay(tipX, tipY, ox, tipY, incCol);
        const end1 = extendRay(ox, tipY, fx, oy, false);
        drawRay(ox, tipY, end1.x, end1.y, outCol);
        if (!optics.isReal && !optics.isAtInfinity) drawRay(ox, tipY, imgX, imgTipY, virCol, true, false);

        drawRay(tipX, tipY, ox, oy, incCol);
        const end2 = extendRay(ox, oy, objX, oy + objH, false);
        drawRay(ox, oy, end2.x, end2.y, outCol);
        if (!optics.isReal && !optics.isAtInfinity) drawRay(ox, oy, imgX, imgTipY, virCol, true, false);

        if (state.showThirdRay && Math.abs(tipX - fx) > 4) {
            const slopeF = (oy - tipY) / (fx - tipX);
            const hitY = tipY + slopeF * (ox - tipX);
            if (Math.abs(hitY - oy) <= (state.aperture * 0.75) * scale) {
                drawRay(tipX, tipY, ox, hitY, incCol);
                drawRay(ox, hitY, -50, hitY, outCol);
                if (!optics.isReal && !optics.isAtInfinity) drawRay(ox, hitY, imgX, imgTipY, virCol, true, false);
            } else if (Math.abs(tipX - cx) > 4) {
                const slopeC = (oy - tipY) / (cx - tipX);
                const hitYC = tipY + slopeC * (ox - tipX);
                drawRay(tipX, tipY, ox, hitYC, incCol);
                const end3 = extendRay(ox, hitYC, cx, oy, false);
                drawRay(ox, hitYC, end3.x, end3.y, outCol);
                if (!optics.isReal && !optics.isAtInfinity) drawRay(ox, hitYC, imgX, imgTipY, virCol, true, false);
            }
        }
    } else if (state.type === 'convex-mirror') {
        const fx = ox + fPx;
        const cx = ox + 2 * fPx;
        const imgX = ox + optics.v * scale;
        const imgTipY = oy - optics.hi * scale;

        drawRay(tipX, tipY, ox, tipY, incCol);
        const end1 = extendRay(fx, oy, ox, tipY, false);
        drawRay(ox, tipY, end1.x, end1.y, outCol);
        drawRay(ox, tipY, fx, oy, virCol, true, false);

        drawRay(tipX, tipY, ox, oy, incCol);
        const end2 = extendRay(ox, oy, objX, oy + objH, false);
        drawRay(ox, oy, end2.x, end2.y, outCol);
        drawRay(ox, oy, imgX, imgTipY, virCol, true, false);

        if (state.showThirdRay) {
            const slopeC = (oy - tipY) / (cx - tipX);
            const hitY = tipY + slopeC * (ox - tipX);
            drawRay(tipX, tipY, ox, hitY, incCol);
            const end3 = extendRay(cx, oy, ox, hitY, false);
            drawRay(ox, hitY, end3.x, end3.y, outCol);
            drawRay(ox, hitY, cx, oy, virCol, true, false);
        }
    } else if (state.type === 'convex-lens') {
        const f2x = ox + fPx;
        const f1x = ox - fPx;
        const imgX = ox + optics.v * scale;
        const imgTipY = oy - optics.hi * scale;

        drawRay(tipX, tipY, ox, tipY, incCol);
        const end1 = extendRay(ox, tipY, f2x, oy, true);
        drawRay(ox, tipY, end1.x, end1.y, outCol);
        if (!optics.isReal && !optics.isAtInfinity) drawRay(ox, tipY, imgX, imgTipY, virCol, true, false);

        drawRay(tipX, tipY, ox, oy, incCol);
        const end2 = extendRay(tipX, tipY, ox, oy, true);
        drawRay(ox, oy, end2.x, end2.y, outCol);
        if (!optics.isReal && !optics.isAtInfinity) drawRay(ox, oy, imgX, imgTipY, virCol, true, false);

        if (state.showThirdRay && Math.abs(tipX - f1x) > 4) {
            const slopeF1 = (oy - tipY) / (f1x - tipX);
            const hitY = tipY + slopeF1 * (ox - tipX);
            if (Math.abs(hitY - oy) < (state.aperture * 0.65) * scale) {
                drawRay(tipX, tipY, ox, hitY, incCol);
                drawRay(ox, hitY, width + 50, hitY, outCol);
                if (!optics.isReal && !optics.isAtInfinity) drawRay(ox, hitY, imgX, imgTipY, virCol, true, false);
            }
        }
    } else if (state.type === 'concave-lens') {
        const f1x = ox - fPx;
        const f2x = ox + fPx;
        const imgX = ox + optics.v * scale;
        const imgTipY = oy - optics.hi * scale;

        drawRay(tipX, tipY, ox, tipY, incCol);
        const end1 = extendRay(f1x, oy, ox, tipY, true);
        drawRay(ox, tipY, end1.x, end1.y, outCol);
        drawRay(ox, tipY, f1x, oy, virCol, true, false);

        drawRay(tipX, tipY, ox, oy, incCol);
        const end2 = extendRay(tipX, tipY, ox, oy, true);
        drawRay(ox, oy, end2.x, end2.y, outCol);

        if (state.showThirdRay) {
            const slopeF2 = (oy - tipY) / (f2x - tipX);
            const hitY = tipY + slopeF2 * (ox - tipX);
            drawRay(tipX, tipY, ox, hitY, incCol);
            drawRay(ox, hitY, width + 50, hitY, outCol);
            drawRay(ox, hitY, imgX, imgTipY, virCol, true, false);
        }
    }

    if (!optics.isPlane && !optics.isAtInfinity && Math.abs(optics.v) < 400) {
        const imgX = ox + optics.v * scale;
        const imgH = optics.hi * scale;
        drawArrowObject(imgX, oy, imgH, optics.isReal ? outCol : virCol, optics.isReal ? 'Real Image' : 'Virtual Image', !optics.isReal, false);
    }

    drawArrowObject(objX, oy, objH, '#38bdf8', 'Object', false, true);
}
