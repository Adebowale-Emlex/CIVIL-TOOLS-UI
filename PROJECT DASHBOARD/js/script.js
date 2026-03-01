// Sample project data
let projects = JSON.parse(localStorage.getItem('projects')) || [
    {
        id: 1,
        name: 'Downtown Tower',
        location: 'New York, NY',
        startDate: '2025-01-15',
        endDate: '2027-06-30',
        budget: 50000000,
        status: 'in-progress',
        description: 'A 45-story commercial tower with modern architecture.',
        spent: 15000000,
        progress: 35
    },
    {
        id: 2,
        name: 'Residential Complex',
        location: 'Los Angeles, CA',
        startDate: '2025-03-01',
        endDate: '2026-12-31',
        budget: 30000000,
        status: 'planning',
        description: 'Mixed-use residential complex with retail spaces.',
        spent: 2000000,
        progress: 10
    },
    {
        id: 3,
        name: 'Bridge Renovation',
        location: 'Chicago, IL',
        startDate: '2024-06-01',
        endDate: '2025-12-15',
        budget: 25000000,
        status: 'completed',
        description: 'Structural renovation and modernization of historic bridge.',
        spent: 25000000,
        progress: 100
    }
];

let currentEditingId = null;

const projectGrid = document.getElementById('project-grid');
const noProjects = document.getElementById('no-projects');
const projectModal = document.getElementById('project-modal');
const detailsModal = document.getElementById('details-modal');
const addProjectBtn = document.getElementById('add-project-btn');
const searchBtn = document.getElementById('search-btn');
const searchInput = document.getElementById('search-input');
const projectForm = document.getElementById('project-form');
const editProjectBtn = document.getElementById('edit-project-btn');
const deleteProjectBtn = document.getElementById('delete-project-btn');

// Event listeners
addProjectBtn.addEventListener('click', openNewProjectModal);
searchBtn.addEventListener('click', searchProjects);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchProjects();
});
projectForm.addEventListener('submit', saveProject);
editProjectBtn.addEventListener('click', editProject);
deleteProjectBtn.addEventListener('click', deleteProject);

// Modal close handlers
document.querySelectorAll('.close').forEach(closeBtn => {
    closeBtn.addEventListener('click', (e) => {
        e.target.closest('.modal').classList.remove('show');
    });
});

document.querySelectorAll('.close-modal').forEach(closeBtn => {
    closeBtn.addEventListener('click', (e) => {
        projectModal.classList.remove('show');
    });
});

window.addEventListener('click', (e) => {
    if (e.target === projectModal) projectModal.classList.remove('show');
    if (e.target === detailsModal) detailsModal.classList.remove('show');
});

function openNewProjectModal() {
    currentEditingId = null;
    document.getElementById('modal-title').textContent = 'Add New Project';
    projectForm.reset();
    projectModal.classList.add('show');
}

function saveProject(e) {
    e.preventDefault();

    const name = document.getElementById('proj-name').value;
    const location = document.getElementById('proj-location').value;
    const startDate = document.getElementById('proj-start-date').value;
    const endDate = document.getElementById('proj-end-date').value;
    const budget = parseFloat(document.getElementById('proj-budget').value) || 0;
    const status = document.getElementById('proj-status').value;
    const description = document.getElementById('proj-description').value;

    if (currentEditingId) {
        // Update existing project
        const project = projects.find(p => p.id === currentEditingId);
        Object.assign(project, {
            name, location, startDate, endDate, budget, status, description
        });
    } else {
        // Create new project
        const newProject = {
            id: Date.now(),
            name,
            location,
            startDate,
            endDate,
            budget,
            status,
            description,
            spent: 0,
            progress: 0
        };
        projects.push(newProject);
    }

    saveToLocalStorage();
    projectModal.classList.remove('show');
    renderProjects();
}

function deleteProject() {
    if (confirm('Are you sure you want to delete this project?')) {
        projects = projects.filter(p => p.id !== currentEditingId);
        saveToLocalStorage();
        detailsModal.classList.remove('show');
        renderProjects();
    }
}

function editProject() {
    const project = projects.find(p => p.id === currentEditingId);
    if (!project) return;

    currentEditingId = project.id;
    document.getElementById('modal-title').textContent = 'Edit Project';
    document.getElementById('proj-name').value = project.name;
    document.getElementById('proj-location').value = project.location;
    document.getElementById('proj-start-date').value = project.startDate;
    document.getElementById('proj-end-date').value = project.endDate;
    document.getElementById('proj-budget').value = project.budget;
    document.getElementById('proj-status').value = project.status;
    document.getElementById('proj-description').value = project.description;

    detailsModal.classList.remove('show');
    projectModal.classList.add('show');
}

function searchProjects() {
    const query = searchInput.value.toLowerCase();
    const filtered = projects.filter(p =>
        p.name.toLowerCase().includes(query) ||
        p.location.toLowerCase().includes(query)
    );

    if (filtered.length === 0) {
        projectGrid.innerHTML = '';
        noProjects.style.display = 'block';
    } else {
        noProjects.style.display = 'none';
        renderProjectCards(filtered);
    }
}

function renderProjects() {
    searchInput.value = '';
    if (projects.length === 0) {
        projectGrid.innerHTML = '';
        noProjects.style.display = 'block';
    } else {
        noProjects.style.display = 'none';
        renderProjectCards(projects);
    }
}

function renderProjectCards(data) {
    projectGrid.innerHTML = data.map(project => {
        const daysRemaining = calculateDaysRemaining(project.endDate);
        const statusClass = `status-${project.status.replace(' ', '-')}`;

        return `
            <div class="project-card" onclick="openProjectDetails(${project.id})">
                <h3>${project.name}</h3>
                <p class="project-location">📍 ${project.location}</p>
                <span class="project-status ${statusClass}">${capitalize(project.status)}</span>
                
                <div class="project-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${project.progress}%"></div>
                    </div>
                    <small>${project.progress}% Complete</small>
                </div>

                <p><strong>Budget:</strong> ₹${formatCurrency(project.budget)}</p>
                <p><strong>Spent:</strong> ₹${formatCurrency(project.spent)}</p>

                <div class="project-footer">
                    <span>Ends: ${formatDate(project.endDate)}</span>
                    <span>${daysRemaining < 0 ? 'Overdue' : daysRemaining + ' days left'}</span>
                </div>
            </div>
        `;
    }).join('');
}

function openProjectDetails(projectId) {
    const project = projects.find(p => p.id === projectId);
    if (!project) return;

    currentEditingId = projectId;
    const statusClass = `status-${project.status.replace(' ', '-')}`;
    const remaining = project.budget - project.spent;

    const detailsHTML = `
        <div class="project-details-header">
            <h3>${project.name}</h3>
            <p>📍 ${project.location}</p>
        </div>

        <div class="details-grid">
            <div class="detail-item">
                <label>Status</label>
                <p><span class="project-status ${statusClass}">${capitalize(project.status)}</span></p>
            </div>
            <div class="detail-item">
                <label>Progress</label>
                <p>${project.progress}% Complete</p>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${project.progress}%"></div>
                </div>
            </div>
            <div class="detail-item">
                <label>Start Date</label>
                <p>${formatDate(project.startDate)}</p>
            </div>
            <div class="detail-item">
                <label>End Date</label>
                <p>${formatDate(project.endDate)}</p>
            </div>
            <div class="detail-item">
                <label>Total Budget</label>
                <p>₹${formatCurrency(project.budget)}</p>
            </div>
            <div class="detail-item">
                <label>Amount Spent</label>
                <p>₹${formatCurrency(project.spent)}</p>
            </div>
            <div class="detail-item">
                <label>Remaining Budget</label>
                <p>₹${formatCurrency(remaining)}</p>
            </div>
            <div class="detail-item">
                <label>Budget Used</label>
                <p>${((project.spent / project.budget) * 100).toFixed(1)}%</p>
            </div>
        </div>

        <div style="background: #f8f9fa; padding: 15px; border-radius: 6px; margin-bottom: 20px;">
            <label style="display: block; font-weight: 600; color: #667eea; margin-bottom: 10px;">Description</label>
            <p style="color: #333; line-height: 1.6;">${project.description}</p>
        </div>
    `;

    document.getElementById('project-details-content').innerHTML = detailsHTML;
    detailsModal.classList.add('show');
}

function saveToLocalStorage() {
    localStorage.setItem('projects', JSON.stringify(projects));
}

function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN').format(Math.round(amount));
}

function capitalize(str) {
    return str.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

function calculateDaysRemaining(endDate) {
    const today = new Date();
    const end = new Date(endDate);
    const diff = end - today;
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

// Initial render
renderProjects();
