/**
 * optics.js
 * Holds shared application state, preset definitions, and New Cartesian optics math.
 */

const state = {
    type: 'concave-mirror', // 'concave-mirror', 'convex-mirror', 'plane-mirror', 'convex-lens', 'concave-lens'
    uMag: 30,               // Magnitude of object distance in cm (actual u = -uMag)
    fMag: 15,               // Magnitude of focal length in cm
    objHeight: 6,           // Object height in cm
    aperture: 24,           // Diameter/Height of mirror or lens in cm
    isInfinity: false,      // Special preset state for object at infinity
    showGrid: true,
    showThirdRay: true,
    pixelsPerCm: 9.5,       // Base zoom scale
    userZoomed: false,
    isDraggingObj: false,
    dragMode: null          // 'move' or 'resize'
};

const PRESETS = {
    'concave-mirror': [
        { id: 'inf', label: '1. At Infinity (∞)', desc: 'Parallel rays from ∞', uFactor: 'infinity' },
        { id: 'beyondC', label: '2. Beyond C', desc: 'u > 2f', uFactor: 2.6 },
        { id: 'atC', label: '3. At C (2F)', desc: 'u = 2f', uFactor: 2.0 },
        { id: 'betweenCF', label: '4. Between C & F', desc: 'f < u < 2f', uFactor: 1.5 },
        { id: 'atF', label: '5. At Focus (F)', desc: 'u = f', uFactor: 1.0 },
        { id: 'betweenFP', label: '6. Between F & P', desc: 'u < f', uFactor: 0.55 }
    ],
    'convex-lens': [
        { id: 'inf', label: '1. At Infinity (∞)', desc: 'Parallel rays from ∞', uFactor: 'infinity' },
        { id: 'beyond2F', label: '2. Beyond 2F₁', desc: 'u > 2f', uFactor: 2.6 },
        { id: 'at2F', label: '3. At 2F₁', desc: 'u = 2f', uFactor: 2.0 },
        { id: 'between2FF', label: '4. Between 2F₁ & F₁', desc: 'f < u < 2f', uFactor: 1.5 },
        { id: 'atF', label: '5. At Focus (F₁)', desc: 'u = f', uFactor: 1.0 },
        { id: 'betweenFO', label: '6. Between F₁ & O', desc: 'u < f', uFactor: 0.55 }
    ],
    'convex-mirror': [
        { id: 'inf', label: '1. At Infinity (∞)', desc: 'Parallel rays from ∞', uFactor: 'infinity' },
        { id: 'far', label: '2. Far from P', desc: 'u = 2.5f', uFactor: 2.5 },
        { id: 'at2F', label: '3. At Distance 2f', desc: 'u = 2f', uFactor: 2.0 },
        { id: 'mid', label: '4. At Distance 1.5f', desc: 'u = 1.5f', uFactor: 1.5 },
        { id: 'atF', label: '5. At Distance f', desc: 'u = f', uFactor: 1.0 },
        { id: 'nearP', label: '6. Close to Pole (P)', desc: 'u = 0.5f', uFactor: 0.5 }
    ],
    'concave-lens': [
        { id: 'inf', label: '1. At Infinity (∞)', desc: 'Parallel rays from ∞', uFactor: 'infinity' },
        { id: 'beyond2F', label: '2. Beyond 2F₁', desc: 'u = 2.5f', uFactor: 2.5 },
        { id: 'at2F', label: '3. At 2F₁', desc: 'u = 2f', uFactor: 2.0 },
        { id: 'between2FF', label: '4. Between 2F₁ & F₁', desc: 'u = 1.5f', uFactor: 1.5 },
        { id: 'atF', label: '5. At Focus (F₁)', desc: 'u = f', uFactor: 1.0 },
        { id: 'betweenFO', label: '6. Between F₁ & O', desc: 'u = 0.5f', uFactor: 0.5 }
    ],
    'plane-mirror': [
        { id: 'veryClose', label: '1. Very Close (5 cm)', desc: 'u = -5 cm', fixedU: 5 },
        { id: 'close', label: '2. Close (12 cm)', desc: 'u = -12 cm', fixedU: 12 },
        { id: 'medium', label: '3. Medium (20 cm)', desc: 'u = -20 cm', fixedU: 20 },
        { id: 'standard', label: '4. Standard (30 cm)', desc: 'u = -30 cm', fixedU: 30 },
        { id: 'far', label: '5. Far (45 cm)', desc: 'u = -45 cm', fixedU: 45 },
        { id: 'veryFar', label: '6. Very Far (65 cm)', desc: 'u = -65 cm', fixedU: 65 }
    ]
};

function calculateOptics() {
    const isMirror = state.type.includes('mirror');
    const isPlane = state.type === 'plane-mirror';
    const u = state.isInfinity ? -Infinity : -state.uMag;

    let f = 0;
    if (state.type === 'concave-mirror' || state.type === 'concave-lens') {
        f = -state.fMag;
    } else if (state.type === 'convex-mirror' || state.type === 'convex-lens') {
        f = state.fMag;
    } else {
        f = Infinity;
    }

    let v = 0, m = 0, hi = 0, isReal = false, isAtInfinity = false;

    if (isPlane) {
        v = -u;
        m = 1;
        hi = state.objHeight;
        isReal = false;
    } else if (state.isInfinity) {
        v = f;
        isReal = (state.type === 'concave-mirror' || state.type === 'convex-lens');
    } else if (isMirror) {
        if (Math.abs(u - f) < 0.05) {
            isAtInfinity = true;
            v = Infinity; m = Infinity; hi = Infinity; isReal = true;
        } else {
            v = (f * u) / (u - f);
            m = -v / u;
            hi = m * state.objHeight;
            isReal = v < 0;
        }
    } else {
        if (Math.abs(u + f) < 0.05) {
            isAtInfinity = true;
            v = Infinity; m = Infinity; hi = Infinity; isReal = true;
        } else {
            v = (f * u) / (u + f);
            m = v / u;
            hi = m * state.objHeight;
            isReal = v > 0;
        }
    }

    return { isMirror, isPlane, u, f, v, m, hi, isReal, isAtInfinity };
}

function getLocationDescription() {
    const u = state.uMag;
    const f = state.fMag;
    if (state.type === 'plane-mirror') {
        return `Virtual image formed ${u.toFixed(1)} cm behind the mirror, laterally inverted and identical in height.`;
    }
    if (state.type === 'concave-mirror') {
        if (Math.abs(u - 2 * f) < 0.4) return 'Image is formed right at the Center of Curvature (C), inverted and equal in size.';
        if (u > 2 * f) return 'Image is formed between Focus (F) and Center of Curvature (C) in front of the mirror.';
        if (u > f && u < 2 * f) return 'Image is formed beyond the Center of Curvature (C) in front of the mirror.';
        if (u < f) return 'Virtual and magnified image is formed behind the concave mirror.';
    }
    if (state.type === 'convex-lens') {
        if (Math.abs(u - 2 * f) < 0.4) return 'Real image is formed at 2F₂ on the opposite side of the lens, equal in size.';
        if (u > 2 * f) return 'Real image is formed between F₂ and 2F₂ on the other side of the lens.';
        if (u > f && u < 2 * f) return 'Real and magnified image is formed beyond 2F₂ on the other side of the lens.';
        if (u < f) return 'Virtual, erect, and magnified image is formed on the same side as the object.';
    }
    if (state.type === 'convex-mirror') {
        return 'Virtual, erect, and diminished image is always formed between Pole (P) and Focus (F) behind the mirror.';
    }
    if (state.type === 'concave-lens') {
        return 'Virtual, erect, and diminished image is always formed between Optical Center (O) and Focus (F₁) on the same side.';
    }
    return '';
}
