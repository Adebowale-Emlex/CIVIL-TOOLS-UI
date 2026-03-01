// Sample inspection data
let inspections = JSON.parse(localStorage.getItem('inspections')) || [
    {
        id: 1,
        siteName: 'Downtown Tower - Foundation',
        inspector: 'John Smith',
        date: '2025-02-28',
        weather: 'clear',
        temperature: 22,
        status: 'safe',
        notes: 'Concrete foundation curing progressing well. No visible cracks observed.',
        hasIssues: false,
        photos: [],
        createdAt: new Date().toISOString()
    },
    {
        id: 2,
        siteName: 'Residential Complex - Steel Work',
        inspector: 'Sarah Johnson',
        date: '2025-02-27',
        weather: 'cloudy',
        temperature: 18,
        status: 'hazardous',
        notes: 'Steel installation ongoing. Safety harnesses properly used. Minor welding issue detected.',
        hasIssues: true,
        issues: {
            type: 'quality',
            severity: 'medium',
            description: 'Welding joint not meeting specifications in column C3'
        },
        photos: [],
        createdAt: new Date().toISOString()
    }
];

let issues = JSON.parse(localStorage.getItem('issues')) || [
    {
        id: 1,
        site: 'Residential Complex - Steel Work',
        type: 'quality',
        severity: 'medium',
        description: 'Welding joint not meeting specifications in column C3',
        reportedDate: '2025-02-27',
        status: 'open'
    }
];

// DOM Elements
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const inspectionsGrid = document.getElementById('inspections-grid');
const noInspections = document.getElementById('no-inspections');
const newInspectionBtn = document.getElementById('new-inspection-btn');
const inspectionModal = document.getElementById('inspection-modal');
const inspectionForm = document.getElementById('inspection-form');
const hasIssuesCheckbox = document.getElementById('has-issues');
const issuesSection = document.getElementById('issues-section');
const reportsList = document.getElementById('reports-list');
const noReports = document.getElementById('no-reports');
const issuesGrid = document.getElementById('issues-grid');
const noIssues = document.getElementById('no-issues');

// Event Listeners
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

newInspectionBtn.addEventListener('click', () => openInspectionModal());
inspectionForm.addEventListener('submit', saveInspection);
hasIssuesCheckbox.addEventListener('change', toggleIssuesSection);

document.querySelectorAll('.close-modal, .close').forEach(btn => {
    btn.addEventListener('click', (e) => {
        inspectionModal.classList.remove('show');
    });
});

window.addEventListener('click', (e) => {
    if (e.target === inspectionModal) {
        inspectionModal.classList.remove('show');
    }
});

function switchTab(tabName) {
    // Update buttons
    tabBtns.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    // Update content
    tabContents.forEach(content => content.classList.remove('active'));
    document.getElementById(tabName).classList.add('active');

    // Load tab content
    if (tabName === 'inspections') {
        renderInspections();
    } else if (tabName === 'reports') {
        renderReports();
    } else if (tabName === 'issues') {
        renderIssues();
    }
}

function openInspectionModal() {
    inspectionForm.reset();
    issuesSection.style.display = 'none';
    inspectionModal.classList.add('show');
}

function toggleIssuesSection() {
    issuesSection.style.display = hasIssuesCheckbox.checked ? 'block' : 'none';
}

function saveInspection(e) {
    e.preventDefault();

    const inspection = {
        id: Date.now(),
        siteName: document.getElementById('site-name').value,
        inspector: document.getElementById('inspector-name').value,
        date: document.getElementById('inspection-date').value,
        weather: document.getElementById('weather').value,
        temperature: parseFloat(document.getElementById('temperature').value) || null,
        status: document.getElementById('site-status').value,
        notes: document.getElementById('notes').value,
        hasIssues: hasIssuesCheckbox.checked,
        photos: [],
        createdAt: new Date().toISOString()
    };

    if (hasIssuesCheckbox.checked) {
        inspection.issues = {
            type: document.getElementById('issue-type').value,
            severity: document.getElementById('issue-severity').value,
            description: document.getElementById('issue-description').value
        };

        // Also save as an issue
        const issue = {
            id: Date.now(),
            site: inspection.siteName,
            type: inspection.issues.type,
            severity: inspection.issues.severity,
            description: inspection.issues.description,
            reportedDate: inspection.date,
            status: 'open'
        };
        issues.push(issue);
    }

    inspections.push(inspection);
    saveToLocalStorage();
    inspectionModal.classList.remove('show');
    renderInspections();
}

function renderInspections() {
    if (inspections.length === 0) {
        inspectionsGrid.innerHTML = '';
        noInspections.style.display = 'block';
        return;
    }

    noInspections.style.display = 'none';
    inspectionsGrid.innerHTML = inspections.map(inspection => {
        const statusClass = `status-${inspection.status}`;
        const date = new Date(inspection.date).toLocaleDateString();

        return `
            <div class="inspection-card">
                <h3>${inspection.siteName}</h3>
                <div class="meta-info">
                    <div class="meta-item">
                        <span class="meta-label">Inspector:</span>
                        <span>${inspection.inspector}</span>
                    </div>
                    <div class="meta-item">
                        <span class="meta-label">Date:</span>
                        <span>${date}</span>
                    </div>
                    <div class="meta-item">
                        <span class="meta-label">Weather:</span>
                        <span>${capitalize(inspection.weather)}</span>
                    </div>
                    ${inspection.temperature ? `
                    <div class="meta-item">
                        <span class="meta-label">Temp:</span>
                        <span>${inspection.temperature}°C</span>
                    </div>
                    ` : ''}
                </div>
                <div>
                    <span class="status-badge ${statusClass}">${capitalize(inspection.status)}</span>
                    ${inspection.hasIssues ? '<span class="issue-badge">⚠️ Issues Found</span>' : ''}
                </div>
                <p style="margin-top: 15px; color: #666; font-size: 0.9em; max-height: 60px; overflow: hidden;">${inspection.notes}</p>
            </div>
        `;
    }).join('');
}

function renderReports() {
    if (inspections.length === 0) {
        reportsList.innerHTML = '';
        noReports.style.display = 'block';
        return;
    }

    noReports.style.display = 'none';
    reportsList.innerHTML = inspections.map(inspection => {
        const date = new Date(inspection.date).toLocaleDateString();
        const issueCount = inspection.hasIssues ? 1 : 0;

        return `
            <div class="report-item">
                <div class="report-info">
                    <h4>${inspection.siteName}</h4>
                    <div class="report-meta">
                        <span>📅 ${date}</span>
                        <span>👤 ${inspection.inspector}</span>
                        <span>⚠️ ${issueCount} Issue${issueCount !== 1 ? 's' : ''}</span>
                    </div>
                </div>
                <div class="report-actions">
                    <button onclick="downloadReport(${inspection.id})">📥 Download</button>
                    <button onclick="shareReport(${inspection.id})">📤 Share</button>
                </div>
            </div>
        `;
    }).join('');
}

function renderIssues() {
    if (issues.length === 0) {
        issuesGrid.innerHTML = '';
        noIssues.style.display = 'block';
        return;
    }

    noIssues.style.display = 'none';
    issuesGrid.innerHTML = issues.map(issue => {
        return `
            <div class="issue-card severity-${issue.severity}">
                <span class="severity-label">${capitalize(issue.severity)}</span>
                <h3>${issue.site}</h3>
                <p style="color: #666; margin: 10px 0; font-size: 0.9em;">
                    <strong>Type:</strong> ${capitalize(issue.type)}
                </p>
                <p style="color: #666; margin: 10px 0; font-size: 0.9em;">
                    <strong>Reported:</strong> ${new Date(issue.reportedDate).toLocaleDateString()}
                </p>
                <p style="color: #333; margin: 15px 0; line-height: 1.5;">${issue.description}</p>
                <button onclick="resolveIssue(${issue.id})" style="margin-top: 10px; padding: 8px 12px; background: #10b981; color: white; border: none; border-radius: 4px; cursor: pointer;">Mark as Resolved</button>
            </div>
        `;
    }).join('');
}

function downloadReport(inspectionId) {
    const inspection = inspections.find(i => i.id === inspectionId);
    if (!inspection) return;

    const date = new Date(inspection.date).toLocaleDateString();
    const reportHTML = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Inspection Report - ${inspection.siteName}</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.6; }
            h1 { color: #0072ff; }
            .section { margin: 20px 0; padding: 15px; background: #f8f9fa; border-radius: 6px; }
            .label { font-weight: bold; color: #333; }
            .value { color: #666; }
        </style>
    </head>
    <body>
        <h1>Site Inspection Report</h1>
        <div class="section">
            <p><span class="label">Site Name:</span> <span class="value">${inspection.siteName}</span></p>
            <p><span class="label">Inspector:</span> <span class="value">${inspection.inspector}</span></p>
            <p><span class="label">Date:</span> <span class="value">${date}</span></p>
            <p><span class="label">Weather:</span> <span class="value">${capitalize(inspection.weather)}</span></p>
            <p><span class="label">Temperature:</span> <span class="value">${inspection.temperature || 'N/A'}°C</span></p>
            <p><span class="label">Site Status:</span> <span class="value">${capitalize(inspection.status)}</span></p>
        </div>
        <div class="section">
            <h2>Inspection Notes</h2>
            <p>${inspection.notes}</p>
        </div>
        ${inspection.hasIssues ? `
        <div class="section">
            <h2>Issues Found</h2>
            <p><span class="label">Type:</span> <span class="value">${capitalize(inspection.issues.type)}</span></p>
            <p><span class="label">Severity:</span> <span class="value">${capitalize(inspection.issues.severity)}</span></p>
            <p><span class="label">Description:</span> <span class="value">${inspection.issues.description}</span></p>
        </div>
        ` : ''}
        <p style="margin-top: 30px; color: #999; font-size: 0.9em;">Generated on ${new Date().toLocaleString()}</p>
    </body>
    </html>`;

    const blob = new Blob([reportHTML], { type: 'text/html' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Report_${inspection.siteName}_${date}.html`;
    link.click();
}

function shareReport(inspectionId) {
    alert('Report sharing feature coming soon!');
}

function resolveIssue(issueId) {
    issues = issues.filter(i => i.id !== issueId);
    saveToLocalStorage();
    renderIssues();
}

function saveToLocalStorage() {
    localStorage.setItem('inspections', JSON.stringify(inspections));
    localStorage.setItem('issues', JSON.stringify(issues));
}

function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1).replace('-', ' ');
}

// Initial render
renderInspections();
