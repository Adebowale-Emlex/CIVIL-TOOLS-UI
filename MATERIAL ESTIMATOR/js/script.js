// Material densities and conversions
const materialData = {
    concrete: {
        density: 2400, // kg/m³
        unit: 'kg',
        unitCost: 150,
        conversionFactor: 1
    },
    brick: {
        density: 1900, // kg/m³
        unit: 'pieces',
        bricksPerM2: 60,
        weight: 2.5, // kg per brick
        unitCost: 10,
        conversionFactor: 1
    },
    steel: {
        density: 7850, // kg/m³
        unit: 'kg',
        unitCost: 60,
        conversionFactor: 1
    },
    sand: {
        density: 1600, // kg/m³
        unit: 'kg',
        unitCost: 40,
        conversionFactor: 1
    },
    cement: {
        density: 1440, // kg/m³
        unit: 'bags',
        bagsPerM3: 8,
        unitCost: 400,
        conversionFactor: 1
    },
    wood: {
        density: 600, // kg/m³
        unit: 'kg',
        unitCost: 200,
        conversionFactor: 1
    }
};

// DOM Elements
const projectNameInput = document.getElementById('project-name');
const lengthInput = document.getElementById('length');
const widthInput = document.getElementById('width');
const heightInput = document.getElementById('height');
const materialTypeSelect = document.getElementById('material-type');
const wasteFactorInput = document.getElementById('waste-factor');
const calculateBtn = document.getElementById('calculate-btn');
const resetBtn = document.getElementById('reset-btn');
const resultsSection = document.getElementById('results');
const totalAreaEl = document.getElementById('total-area');
const totalVolumeEl = document.getElementById('total-volume');
const materialQtyEl = document.getElementById('material-qty');
const totalWithWasteEl = document.getElementById('total-with-waste');
const materialUnitEl = document.getElementById('material-unit');
const wasteUnitEl = document.getElementById('waste-unit');
const breakdownTbody = document.getElementById('breakdown-tbody');
const exportBtn = document.getElementById('export-btn');

// Event listeners
calculateBtn.addEventListener('click', calculateMaterials);
resetBtn.addEventListener('click', resetForm);
exportBtn.addEventListener('click', exportReport);

function calculateMaterials() {
    const length = parseFloat(lengthInput.value);
    const width = parseFloat(widthInput.value);
    const height = parseFloat(heightInput.value);
    const materialType = materialTypeSelect.value;
    const wasteFactor = parseFloat(wasteFactorInput.value);

    // Validation
    if (!length || !width || !materialType) {
        alert('Please fill in all required fields');
        return;
    }

    if (length <= 0 || width <= 0) {
        alert('Length and width must be greater than 0');
        return;
    }

    const material = materialData[materialType];
    let totalArea = length * width;
    let volume = length * width * (height || 1);
    let materialQuantity = 0;
    let unit = material.unit;

    // Calculate quantity based on material type
    if (materialType === 'brick') {
        materialQuantity = totalArea * material.bricksPerM2;
    } else if (materialType === 'cement') {
        materialQuantity = volume * material.bagsPerM3;
    } else {
        materialQuantity = volume * material.density;
    }

    const wasteAmount = materialQuantity * (wasteFactor / 100);
    const totalWithWaste = materialQuantity + wasteAmount;

    // Update display
    totalAreaEl.textContent = totalArea.toFixed(2);
    totalVolumeEl.textContent = volume.toFixed(2);
    materialQtyEl.textContent = materialQuantity.toFixed(2);
    totalWithWasteEl.textContent = totalWithWaste.toFixed(2);
    materialUnitEl.textContent = unit;
    wasteUnitEl.textContent = unit;

    // Generate breakdown
    generateBreakdown(materialType, materialQuantity, totalWithWaste, material);

    // Show results
    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth' });
}

function generateBreakdown(materialType, quantity, totalQuantity, material) {
    const rows = [];
    const unitCost = material.unitCost;
    const totalCost = totalQuantity * unitCost;

    rows.push(
        `<tr>
            <td>${materialType.charAt(0).toUpperCase() + materialType.slice(1)}</td>
            <td>${quantity.toFixed(2)}</td>
            <td>${material.unit}</td>
            <td>₹${unitCost.toFixed(2)}</td>
            <td>₹${(quantity * unitCost).toFixed(2)}</td>
        </tr>`
    );

    const wasteFactor = parseFloat(wasteFactorInput.value);
    if (wasteFactor > 0) {
        const wasteQty = quantity * (wasteFactor / 100);
        rows.push(
            `<tr>
                <td>Waste (${wasteFactor}%)</td>
                <td>${wasteQty.toFixed(2)}</td>
                <td>${material.unit}</td>
                <td>₹${unitCost.toFixed(2)}</td>
                <td>₹${(wasteQty * unitCost).toFixed(2)}</td>
            </tr>`
        );
    }

    rows.push(
        `<tr style="background: #f0f0f0; font-weight: bold;">
            <td colspan="4">TOTAL COST</td>
            <td>₹${totalCost.toFixed(2)}</td>
        </tr>`
    );

    breakdownTbody.innerHTML = rows.join('');
}

function resetForm() {
    projectNameInput.value = '';
    lengthInput.value = '';
    widthInput.value = '';
    heightInput.value = '';
    materialTypeSelect.value = '';
    wasteFactorInput.value = '10';
    resultsSection.style.display = 'none';
}

function exportReport() {
    const projectName = projectNameInput.value || 'Material Estimation';
    const date = new Date().toLocaleDateString();
    
    let reportHTML = `
    <html>
    <head>
        <title>${projectName} - Material Estimation Report</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .results { margin: 20px 0; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
            th { background-color: #667eea; color: white; }
            tr:nth-child(even) { background-color: #f9f9f9; }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>${projectName}</h1>
            <p>Material Estimation Report</p>
            <p>Generated on: ${date}</p>
        </div>
        
        <div class="results">
            <h2>Project Details</h2>
            <p><strong>Project Name:</strong> ${projectName}</p>
            <p><strong>Material Type:</strong> ${materialTypeSelect.value}</p>
            <p><strong>Total Area (m²):</strong> ${totalAreaEl.textContent}</p>
            <p><strong>Volume (m³):</strong> ${totalVolumeEl.textContent}</p>
        </div>

        <div class="results">
            <h2>Material Summary</h2>
            <p><strong>Material Required:</strong> ${materialQtyEl.textContent} ${materialUnitEl.textContent}</p>
            <p><strong>With Waste (${wasteFactorInput.value}%):</strong> ${totalWithWasteEl.textContent} ${wasteUnitEl.textContent}</p>
        </div>

        <h2>Detailed Breakdown</h2>
        ${breakdownTbody.parentElement.parentElement.outerHTML}
    </body>
    </html>`;

    const blob = new Blob([reportHTML], { type: 'text/html' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${projectName}_Estimation_${date}.html`;
    link.click();
}
