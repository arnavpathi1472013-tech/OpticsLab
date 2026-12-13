
/**
 * main.js
 * Manages welcome modal, DOM sliders, presets, mouse/touch dragging on canvas, and initialization.
 */

const objDistSlider = document.getElementById('objDistSlider');
const focalSlider = document.getElementById('focalSlider');
const objHeightSlider = document.getElementById('objHeightSlider');
const apertureSlider = document.getElementById('apertureSlider');
const focalLengthControl = document.getElementById('focalLengthControl');

const objDistVal = document.getElementById('objDistVal');
const focalVal = document.getElementById('focalVal');
const objHeightVal = document.getElementById('objHeightVal');
const apertureVal = document.getElementById('apertureVal');

const presetsGrid = document.getElementById('presetsGrid');
const presetSectionTitle = document.getElementById('presetSectionTitle');
const activeCaseBadge = document.getElementById('activeCaseBadge');

// Welcome Modal Controls
const welcomeModal = document.getElementById('welcomeModal');
let welcomeHideTimer = null;

function closeWelcomeModal() {
    if (!welcomeModal) return;

    clearTimeout(welcomeHideTimer);

    welcomeModal.style.opacity = '0';
    welcomeModal.style.pointerEvents = 'none';

    welcomeHideTimer = setTimeout(() => {
        welcomeModal.style.display = 'none';
    }, 300);
}

function openWelcomeModal() {
    if (!welcomeModal) return;

    clearTimeout(welcomeHideTimer);

    welcomeModal.style.display = 'flex';
    welcomeModal.style.pointerEvents = 'auto';
    welcomeModal.style.opacity = '1';
}

if (welcomeModal) {
    welcomeModal.style.display = 'flex';
    welcomeModal.style.opacity = '1';
    welcomeModal.style.pointerEvents = 'auto';
    welcomeModal.style.transition = 'opacity 300ms ease';
}

document.getElementById('launchSimBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    closeWelcomeModal();
});

document.getElementById('closeWelcomeBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    closeWelcomeModal();
});

document.getElementById('openAboutBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    openWelcomeModal();
});

function resizeCanvas() {
    const rect = container.getBoundingClientRect();
    const width = rect.width || window.innerWidth;
    const height = rect.height || Math.max(380, window.innerHeight * 0.5);
    const dpr = window.devicePixelRatio || 1;

    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (!state.userZoomed) {
        state.pixelsPerCm = Math.min(9.5, Math.max(3.5, width / 88));
        document.getElementById('zoomLabel').textContent = Math.round((state.pixelsPerCm / 9.5) * 100) + '%';
    }

    render();
}

window.addEventListener('resize', resizeCanvas);

if (window.ResizeObserver) {
    new ResizeObserver(() => resizeCanvas()).observe(container);
}

function renderPresets() {
    const list = PRESETS[state.type];

    presetSectionTitle.textContent =
        (state.type === 'concave-mirror' || state.type === 'convex-lens')
            ? '6 Standard Object Positions'
            : '6 Preset Object Positions';

    presetsGrid.innerHTML = '';

    list.forEach(preset => {
        const btn = document.createElement('button');

        btn.className = 'preset-btn text-left p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-sky-500/50 transition-all group';

        btn.dataset.presetId = preset.id;

        btn.innerHTML = `
            <div class="text-xs font-medium text-slate-200 group-hover:text-sky-300 truncate">${preset.label}</div>
            <div class="text-[10px] font-mono text-slate-500">${preset.desc}</div>
        `;

        btn.addEventListener('click', () => applyPreset(preset));

        presetsGrid.appendChild(btn);
    });
}

function applyPreset(preset) {
    if (preset.uFactor === 'infinity') {
        state.isInfinity = true;
        state.uMag = 85;
        objDistSlider.value = 85;
    } else if (preset.fixedU !== undefined) {
        state.isInfinity = false;
        state.uMag = preset.fixedU;
        objDistSlider.value = preset.fixedU;
    } else {
        state.isInfinity = false;
        const targetU = Math.min(90, Math.max(2, preset.uFactor * state.fMag));
        state.uMag = targetU;
        objDistSlider.value = targetU;
    }

    updateUI();
    render();
}

function getShortLocationBadge() {
    const u = state.uMag;
    const f = state.fMag;

    if (state.isInfinity) {
        if (state.type === 'plane-mirror') return 'At Infinity (∞)';
        if (state.type === 'convex-lens') return 'At Focus (F₂)';
        if (state.type === 'concave-lens') return 'At Focus (F₁)';
        return 'At Principal Focus (F)';
    }

    if (state.type === 'plane-mirror') return `${u.toFixed(1)} cm Behind Mirror`;

    if (state.type === 'concave-mirror') {
        if (Math.abs(u - f) < 0.05) return 'At Infinity (∞)';
        if (Math.abs(u - 2 * f) < 0.4) return 'At Center of Curvature (C)';
        if (u > 2 * f) return 'Between F and C';
        if (u > f && u < 2 * f) return 'Beyond C';
        return 'Behind the Mirror';
    }

    if (state.type === 'convex-lens') {
        if (Math.abs(u - f) < 0.05) return 'At Infinity (∞)';
        if (Math.abs(u - 2 * f) < 0.4) return 'At 2F₂ (Opposite Side)';
        if (u > 2 * f) return 'Between F₂ and 2F₂';
        if (u > f && u < 2 * f) return 'Beyond 2F₂';
        return 'Same Side as Object';
    }

    if (state.type === 'convex-mirror') return 'Between P & F (Behind)';
    if (state.type === 'concave-lens') return 'Between O & F₁ (Same Side)';

    return '';
}

function updateUI() {
    const optics = calculateOptics();

    objDistVal.textContent = state.isInfinity ? '∞ (Infinity)' : `${state.uMag.toFixed(1)} cm`;
    focalVal.textContent = state.type === 'plane-mirror' ? '∞ (Flat)' : `${state.fMag.toFixed(1)} cm`;
    objHeightVal.textContent = `${state.objHeight.toFixed(1)} cm`;
    apertureVal.textContent = `${state.aperture} cm`;

    if (state.type === 'plane-mirror') {
        focalLengthControl.classList.add('opacity-40', 'pointer-events-none');
        document.getElementById('formulaTag').textContent = 'v = -u | m = +1';
    } else {
        focalLengthControl.classList.remove('opacity-40', 'pointer-events-none');
        document.getElementById('formulaTag').textContent =
            optics.isMirror ? '1/f = 1/v + 1/u' : '1/f = 1/v - 1/u';
    }

    document.getElementById('statU').textContent = state.isInfinity ? '-∞' : `${optics.u.toFixed(1)} cm`;
    document.getElementById('statF').textContent = optics.isPlane ? '∞' : `${optics.f > 0 ? '+' : ''}${optics.f.toFixed(1)} cm`;
    document.getElementById('statR').textContent = optics.isPlane ? '∞' : `${optics.f > 0 ? '+' : ''}${(optics.f * 2).toFixed(1)} cm`;

    const natureEl = document.getElementById('natureVal');
    const sizeEl = document.getElementById('relativeSizeVal');
    const descEl = document.getElementById('imageLocationDesc');
    const locBadgeEl = document.getElementById('imageLocationBadge');

    locBadgeEl.textContent = getShortLocationBadge();

    if (state.isInfinity) {
        document.getElementById('statV').textContent = `${optics.f > 0 ? '+' : ''}${optics.f.toFixed(1)} cm`;
        document.getElementById('statHi').textContent = '0.0 cm (Point)';
        document.getElementById('statM').textContent = '0.00×';

        natureEl.textContent = optics.isReal ? 'Real & Inverted' : 'Virtual & Erect';
        natureEl.className = `text-xs sm:text-sm font-bold ${optics.isReal ? 'text-emerald-400' : 'text-rose-400'}`;

        sizeEl.textContent = 'Highly Diminished (Point)';
        sizeEl.className = 'text-xs sm:text-sm font-bold text-amber-400';

        const focusLabel = optics.isMirror
            ? 'Principal Focus (F)'
            : (state.type === 'convex-lens' ? 'Focus (F₂)' : 'Focus (F₁)');

        descEl.textContent = `Parallel rays from infinity converge/appear to diverge at ${focusLabel}.`;

    } else if (optics.isAtInfinity) {
        document.getElementById('statV').textContent = '±∞ (Infinity)';
        document.getElementById('statHi').textContent = '∞';
        document.getElementById('statM').textContent = '∞';

        natureEl.textContent = 'Real & Inverted (at ∞)';
        natureEl.className = 'text-xs sm:text-sm font-bold text-emerald-400';

        sizeEl.textContent = 'Infinitely Magnified';
        sizeEl.className = 'text-xs sm:text-sm font-bold text-purple-400';

        descEl.textContent = 'Reflected/refracted rays emerge completely parallel and meet at infinity.';

    } else {
        const vSign = optics.v > 0 ? '+' : '';
        const mSign = optics.m > 0 ? '+' : '';
        const hiSign = optics.hi > 0 ? '+' : '';

        document.getElementById('statV').textContent = `${vSign}${optics.v.toFixed(1)} cm`;
        document.getElementById('statHi').textContent = `${hiSign}${optics.hi.toFixed(1)} cm`;
        document.getElementById('statM').textContent = `${mSign}${optics.m.toFixed(2)}×`;

        natureEl.textContent = `${optics.isReal ? 'Real' : 'Virtual'} & ${optics.m > 0 ? 'Erect (Upright)' : 'Inverted'}`;
        natureEl.className = `text-xs sm:text-sm font-bold ${optics.isReal ? 'text-emerald-400' : 'text-rose-400'}`;

        const absM = Math.abs(optics.m);
        const sizeLabel = Math.abs(absM - 1) < 0.03
            ? 'Same Size'
            : (absM < 1 ? 'Diminished' : 'Magnified');

        sizeEl.textContent = `${sizeLabel} (${absM.toFixed(2)}×)`;
        sizeEl.className = 'text-xs sm:text-sm font-bold text-sky-400';

        descEl.textContent = getLocationDescription();
    }

    highlightMatchingPreset();
}

function highlightMatchingPreset() {
    const list = PRESETS[state.type];
    let matched = null;

    for (const p of list) {
        if (p.uFactor === 'infinity' && state.isInfinity) {
            matched = p;
            break;
        }

        if (!state.isInfinity && p.fixedU !== undefined && Math.abs(state.uMag - p.fixedU) < 0.4) {
            matched = p;
            break;
        }

        if (!state.isInfinity && typeof p.uFactor === 'number') {
            const targetU = Math.min(90, Math.max(2, p.uFactor * state.fMag));

            if (Math.abs(state.uMag - targetU) < 0.4) {
                matched = p;
                break;
            }
        }
    }

    document.querySelectorAll('.preset-btn').forEach(btn => {
        const isMatch = matched && btn.dataset.presetId === matched.id;

        btn.classList.toggle('border-sky-400', isMatch);
        btn.classList.toggle('bg-sky-500/15', isMatch);
        btn.classList.toggle('border-slate-800', !isMatch);
        btn.classList.toggle('bg-slate-900', !isMatch);
    });

    activeCaseBadge.textContent = matched
        ? matched.label.replace(/^\d+\.\s*/, '')
        : 'Custom Position';
}

// Mouse & Touch Canvas Dragging

function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();

    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    return {
        x: clientX - rect.left,
        y: clientY - rect.top,
        width: rect.width,
        height: rect.height
    };
}

function handlePointerDown(e) {
    const pos = getCanvasCoords(e);

    const originX = state.type.includes('mirror') ? pos.width * 0.62 : pos.width * 0.5;
    const originY = pos.height * 0.52;
    const scale = state.pixelsPerCm;

    const objX = originX - state.uMag * scale;
    const objTipY = originY - state.objHeight * scale;

    const distToTip = Math.hypot(pos.x - objX, pos.y - objTipY);

    const nearShaft =
        Math.abs(pos.x - objX) < 22 &&
        pos.y >= Math.min(originY, objTipY) - 10 &&
        pos.y <= Math.max(originY, objTipY) + 10;

    if (distToTip < 22) {
        state.isDraggingObj = true;
        state.dragMode = 'resize';
        state.isInfinity = false;

    } else if (nearShaft || Math.abs(pos.x - objX) < 18) {
        state.isDraggingObj = true;
        state.dragMode = 'move';
        state.isInfinity = false;
    }
}

function handlePointerMove(e) {
    const pos = getCanvasCoords(e);

    const originX = state.type.includes('mirror') ? pos.width * 0.62 : pos.width * 0.5;
    const originY = pos.height * 0.52;
    const scale = state.pixelsPerCm;

    if (!state.isDraggingObj) {
        const objX = originX - state.uMag * scale;
        const objTipY = originY - state.objHeight * scale;

        const distToTip = Math.hypot(pos.x - objX, pos.y - objTipY);

        const nearShaft =
            Math.abs(pos.x - objX) < 18 &&
            pos.y >= Math.min(originY, objTipY) - 10 &&
            pos.y <= Math.max(originY, objTipY) + 10;

        container.style.cursor =
            distToTip < 20 ? 'ns-resize' : (nearShaft ? 'ew-resize' : 'crosshair');

        return;
    }

    if (e.cancelable) e.preventDefault();

    const newUMag = (originX - pos.x) / scale;

    state.uMag = Math.round(Math.min(90, Math.max(2, newUMag)) * 2) / 2;
    objDistSlider.value = state.uMag;

    if (state.dragMode === 'resize') {
        const newH = (originY - pos.y) / scale;

        state.objHeight = Math.round(Math.min(14, Math.max(1.5, newH)) * 2) / 2;
        objHeightSlider.value = state.objHeight;
    }

    updateUI();
    render();
}

canvas.addEventListener('mousedown', handlePointerDown);
window.addEventListener('mousemove', handlePointerMove);

window.addEventListener('mouseup', () => {
    state.isDraggingObj = false;
    state.dragMode = null;
});

canvas.addEventListener('touchstart', handlePointerDown, { passive: false });
window.addEventListener('touchmove', handlePointerMove, { passive: false });

window.addEventListener('touchend', () => {
    state.isDraggingObj = false;
    state.dragMode = null;
});

// UI Listeners

document.querySelectorAll('.element-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.element-btn').forEach(b => {
            b.classList.remove('active', 'bg-sky-500', 'text-slate-950', 'shadow-sm');
            b.classList.add('text-slate-400');
        });

        btn.classList.add('active', 'bg-sky-500', 'text-slate-950', 'shadow-sm');
        btn.classList.remove('text-slate-400');

        state.type = btn.dataset.type;
        state.isInfinity = false;

        renderPresets();
        updateUI();
        render();
    });
});

objDistSlider.addEventListener('input', (e) => {
    state.isInfinity = false;
    state.uMag = parseFloat(e.target.value);
    updateUI();
    render();
});

focalSlider.addEventListener('input', (e) => {
    state.fMag = parseFloat(e.target.value);
    updateUI();
    render();
});

objHeightSlider.addEventListener('input', (e) => {
    state.objHeight = parseFloat(e.target.value);
    updateUI();
    render();
});

apertureSlider.addEventListener('input', (e) => {
    state.aperture = parseFloat(e.target.value);
    updateUI();
    render();
});

document.getElementById('toggleGridBtn').addEventListener('click', (e) => {
    state.showGrid = !state.showGrid;

    e.currentTarget.classList.toggle('text-sky-400', state.showGrid);
    e.currentTarget.classList.toggle('text-slate-400', !state.showGrid);

    render();
});

document.getElementById('toggleRaysBtn').addEventListener('click', (e) => {
    state.showThirdRay = !state.showThirdRay;

    e.currentTarget.classList.toggle('border-amber-500/50', state.showThirdRay);
    e.currentTarget.classList.toggle('opacity-60', !state.showThirdRay);

    render();
});

document.getElementById('resetBtn').addEventListener('click', () => {
    Object.assign(state, {
        uMag: 30,
        fMag: 15,
        objHeight: 6,
        aperture: 24,
        isInfinity: false,
        userZoomed: false
    });

    objDistSlider.value = 30;
    focalSlider.value = 15;
    objHeightSlider.value = 6;
    apertureSlider.value = 24;

    updateUI();
    resizeCanvas();
});

document.getElementById('zoomInBtn').addEventListener('click', () => {
    state.userZoomed = true;
    state.pixelsPerCm = Math.min(20, state.pixelsPerCm + 1.2);

    document.getElementById('zoomLabel').textContent =
        Math.round((state.pixelsPerCm / 9.5) * 100) + '%';

    render();
});

document.getElementById('zoomOutBtn').addEventListener('click', () => {
    state.userZoomed = true;
    state.pixelsPerCm = Math.max(2.5, state.pixelsPerCm - 1.2);

    document.getElementById('zoomLabel').textContent =
        Math.round((state.pixelsPerCm / 9.5) * 100) + '%';

    render();
});

// Initialize App

renderPresets();
updateUI();
resizeCanvas();

window.addEventListener('load', resizeCanvas);
