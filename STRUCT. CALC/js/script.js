// Tab switching
document.querySelectorAll('.calc-tab').forEach(tab => {
    tab.addEventListener('click', () => {
        const calcName = tab.dataset.calc;
        
        // Update active tab
        document.querySelectorAll('.calc-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        // Update active calculator
        document.querySelectorAll('.calculator').forEach(calc => calc.classList.remove('active'));
        document.getElementById(calcName).classList.add('active');
    });
});

// ============= BEAM CALCULATOR =============
function calculateBeam() {
    const length = parseFloat(document.getElementById('beam-length').value);
    const load = parseFloat(document.getElementById('beam-load').value);
    const width = parseFloat(document.getElementById('beam-width').value);
    const depth = parseFloat(document.getElementById('beam-depth').value);
    const type = document.getElementById('beam-type').value;
    const loadType = document.getElementById('beam-load-type').value;

    if (!length || !load || !width || !depth) {
        alert('Please fill in all required fields');
        return;
    }

    // Calculate maximum bending moment
    let maxBM = 0;
    if (type === 'simply-supported' && loadType === 'udl') {
        maxBM = (load * length * length) / 8;
    } else if (type === 'cantilever' && loadType === 'udl') {
        maxBM = (load * length * length) / 2;
    } else if (type === 'fixed' && loadType === 'udl') {
        maxBM = (load * length * length) / 12;
    }

    // Calculate shear force
    const shearForce = load * length;

    // Calculate moment of inertia (I = b*d³/12 for rectangular section)
    const momentOfInertia = (width * Math.pow(depth, 3)) / (12 * 1e9); // Convert to m⁴

    // Calculate bending stress (σ = M*y/I, where y = d/2)
    const bendingStress = (maxBM * 1e6 * (depth / 2)) / momentOfInertia;

    // Calculate deflection (δ = 5*w*L⁴ / (384*E*I), E = 30,000 MPa for concrete)
    const E = 30000; // MPa
    let deflection = 0;
    if (type === 'simply-supported' && loadType === 'udl') {
        deflection = (5 * load * Math.pow(length, 4)) / (384 * E * momentOfInertia / 1e6);
    }

    // Display results
    document.getElementById('max-bm').textContent = maxBM.toFixed(2);
    document.getElementById('shear-force').textContent = shearForce.toFixed(2);
    document.getElementById('bend-stress').textContent = bendingStress.toFixed(2);
    document.getElementById('deflection').textContent = deflection.toFixed(2);

    document.getElementById('beam-results').style.display = 'block';
}

// ============= COLUMN CALCULATOR =============
function calculateColumn() {
    const height = parseFloat(document.getElementById('col-height').value);
    const axialLoad = parseFloat(document.getElementById('col-axial').value);
    const lateralLoad = parseFloat(document.getElementById('col-lateral').value);
    const width = parseFloat(document.getElementById('col-width').value);
    const depth = parseFloat(document.getElementById('col-depth').value);
    const type = document.getElementById('col-type').value;

    if (!height || !axialLoad || !width || !depth) {
        alert('Please fill in all required fields');
        return;
    }

    // Cross-sectional area
    const area = (width * depth) / 1e6; // Convert mm² to m²

    // Load capacity (Safe Load = 0.4 * fck * Area for RC)
    const fck = type === 'rc' ? 20 : (type === 'steel' ? 250 : 30);
    const capacity = 0.4 * fck * area * 1000; // in kN

    // Compressive stress
    const stress = (axialLoad * 1e3) / (width * depth); // MPa

    // Slenderness ratio
    const effectiveLength = height * 1000; // mm
    const leastRadius = depth > width ? width : depth;
    const slender = effectiveLength / leastRadius;

    // Buckling load (Euler's formula for RC columns)
    const PI = Math.PI;
    const E = 5000 * fck; // MPa
    const I = (width * Math.pow(depth, 3)) / 12; // mm⁴
    const bucklingLoad = (PI * PI * E * I) / (effectiveLength * effectiveLength) / 1e9; // kN

    // Safety factor
    const safetyFactor = bucklingLoad / axialLoad;

    // Display results
    document.getElementById('col-capacity').textContent = capacity.toFixed(2);
    document.getElementById('col-stress').textContent = stress.toFixed(2);
    document.getElementById('buckling').textContent = bucklingLoad.toFixed(2);
    document.getElementById('sf-col').textContent = safetyFactor.toFixed(2);

    document.getElementById('column-results').style.display = 'block';
}

// ============= SLAB CALCULATOR =============
function calculateSlab() {
    const length = parseFloat(document.getElementById('slab-length').value);
    const width = parseFloat(document.getElementById('slab-width').value);
    const thickness = parseFloat(document.getElementById('slab-thickness').value);
    const liveLoad = parseFloat(document.getElementById('slab-load').value);
    const support = document.getElementById('slab-support').value;

    if (!length || !width || !thickness || !liveLoad) {
        alert('Please fill in all required fields');
        return;
    }

    // Dead load (Self weight of concrete = 0.025 kN/m³ * 1000 = 25 kN/m³)
    const deadLoad = 25 * (thickness / 1000); // kN/m²
    const totalLoadPerM2 = deadLoad + liveLoad;

    // Total load
    const totalLoad = totalLoadPerM2 * length * width;

    // Maximum moment calculation
    let maxMoment = 0;
    const L = support === 'two-way' ? (length < width ? length : width) : length;
    const w = totalLoadPerM2;

    if (support === 'two-way') {
        maxMoment = (w * L * L) / 24; // Two-way slab
    } else {
        maxMoment = (w * L * L) / 10; // One-way slab
    }

    // Reinforcement required
    // Using: M = 0.138 * fck * b * d²
    // Assuming d = t - cover(40mm), b = 1000mm per meter width
    const fck = 20; // MPa
    const cover = 40; // mm
    const d = thickness - cover;
    const requiredReinf = (maxMoment * 1e6) / (0.87 * 500 * d); // mm² per meter

    // Deflection limit (L/250)
    const deflectionLimit = L * 1000 / 250;

    // Display results
    document.getElementById('total-load').textContent = totalLoad.toFixed(2);
    document.getElementById('max-moment').textContent = maxMoment.toFixed(2);
    document.getElementById('reinf').textContent = requiredReinf.toFixed(2);
    document.getElementById('defl-limit').textContent = deflectionLimit.toFixed(2);

    document.getElementById('slab-results').style.display = 'block';
}

// ============= FOOTING CALCULATOR =============
function calculateFooting() {
    const axialLoad = parseFloat(document.getElementById('foot-axial').value);
    const length = parseFloat(document.getElementById('foot-length').value);
    const width = parseFloat(document.getElementById('foot-width').value);
    const depth = parseFloat(document.getElementById('foot-depth').value);
    const soilCapacity = parseFloat(document.getElementById('soil-capacity').value);

    if (!axialLoad || !length || !width || !depth || !soilCapacity) {
        alert('Please fill in all required fields');
        return;
    }

    // Self-weight of footing (25 kN/m³ for concrete)
    const footingWeight = 25 * length * width * depth;
    const totalLoad = axialLoad + footingWeight;

    // Required area
    const areaRequired = totalLoad / soilCapacity;

    // Actual area
    const areaActual = length * width;

    // Bearing pressure
    const bearingPressure = totalLoad / areaActual;

    // Check if safe
    const isSafe = bearingPressure <= soilCapacity * 0.9; // With 10% safety factor

    // Display results
    document.getElementById('area-req').textContent = areaRequired.toFixed(3);
    document.getElementById('area-actual').textContent = areaActual.toFixed(3);
    document.getElementById('bearing-press').textContent = bearingPressure.toFixed(2);
    document.getElementById('is-safe').textContent = isSafe ? '✓ Safe' : '✗ Unsafe';
    document.getElementById('is-safe').style.color = isSafe ? '#10b981' : '#ef4444';

    document.getElementById('footing-results').style.display = 'block';
}

// Prevent form submission on Enter key
document.addEventListener('DOMContentLoaded', () => {
    const inputs = document.querySelectorAll('.calc-form input, .calc-form select');
    inputs.forEach(input => {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
            }
        });
    });
});
