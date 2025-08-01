// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// Global state
let batches = [];
let currentBatch = null;

// Utility functions
function showAlert(message, type = 'success') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.textContent = message;
    
    const container = document.querySelector('.container');
    container.insertBefore(alertDiv, container.firstChild);
    
    setTimeout(() => {
        alertDiv.remove();
    }, 5000);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleString();
}

function getStatusBadgeClass(status) {
    const statusMap = {
        'active': 'status-active',
        'inactive': 'status-inactive',
        'pending': 'status-pending',
        'running': 'status-running',
        'completed': 'status-success',
        'failed': 'status-error'
    };
    return statusMap[status] || 'status-inactive';
}

// Modal functions
function openModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
    if (modalId === 'batchModal') {
        document.getElementById('batchForm').reset();
    } else if (modalId === 'jobModal') {
        document.getElementById('jobForm').reset();
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
}

// API functions
async function fetchBatches() {
    try {
        const response = await fetch(`${API_BASE_URL}/batches`);
        if (!response.ok) {
            throw new Error('Failed to fetch batches');
        }
        batches = await response.json();
        return batches;
    } catch (error) {
        console.error('Error fetching batches:', error);
        showAlert('Failed to load batches', 'error');
        return [];
    }
}

async function createBatch(batchData) {
    try {
        const response = await fetch(`${API_BASE_URL}/batches`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(batchData)
        });
        
        if (!response.ok) {
            throw new Error('Failed to create batch');
        }
        
        const newBatch = await response.json();
        showAlert('Batch created successfully!');
        return newBatch;
    } catch (error) {
        console.error('Error creating batch:', error);
        showAlert('Failed to create batch', 'error');
        throw error;
    }
}

async function deleteBatch(batchId) {
    try {
        const response = await fetch(`${API_BASE_URL}/batches/${batchId}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            throw new Error('Failed to delete batch');
        }
        
        showAlert('Batch deleted successfully!');
        return true;
    } catch (error) {
        console.error('Error deleting batch:', error);
        showAlert('Failed to delete batch', 'error');
        throw error;
    }
}

async function createJob(batchId, jobData) {
    try {
        const response = await fetch(`${API_BASE_URL}/batches/${batchId}/jobs`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(jobData)
        });
        
        if (!response.ok) {
            throw new Error('Failed to create job');
        }
        
        const newJob = await response.json();
        showAlert('Job added successfully!');
        return newJob;
    } catch (error) {
        console.error('Error creating job:', error);
        showAlert('Failed to create job', 'error');
        throw error;
    }
}

async function deleteJob(batchId, jobId) {
    try {
        const response = await fetch(`${API_BASE_URL}/batches/${batchId}/jobs/${jobId}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) {
            throw new Error('Failed to delete job');
        }
        
        showAlert('Job deleted successfully!');
        return true;
    } catch (error) {
        console.error('Error deleting job:', error);
        showAlert('Failed to delete job', 'error');
        throw error;
    }
}

// UI rendering functions
function renderStats() {
    const totalBatches = batches.length;
    const activeBatches = batches.filter(b => b.status === 'active').length;
    const totalJobs = batches.reduce((sum, b) => sum + (b.job_count || 0), 0);
    const runningJobs = batches.reduce((sum, b) => sum + (b.jobs?.filter(j => j.status === 'running').length || 0), 0);
    
    document.getElementById('totalBatches').textContent = totalBatches;
    document.getElementById('activeBatches').textContent = activeBatches;
    document.getElementById('totalJobs').textContent = totalJobs;
    document.getElementById('runningJobs').textContent = runningJobs;
}

function renderBatchesList() {
    const batchesList = document.getElementById('batchesList');
    
    if (batches.length === 0) {
        batchesList.innerHTML = `
            <div class="card" style="text-align: center; padding: 60px 20px;">
                <i class="fas fa-inbox" style="font-size: 3rem; color: #9ca3af; margin-bottom: 20px;"></i>
                <h3 style="color: #6b7280; margin-bottom: 10px;">No batches found</h3>
                <p style="color: #9ca3af;">Create your first batch to get started</p>
                <button class="btn" onclick="openModal('batchModal')" style="margin-top: 20px;">
                    <i class="fas fa-plus"></i> Create First Batch
                </button>
            </div>
        `;
        return;
    }
    
    batchesList.innerHTML = batches.map(batch => `
        <div class="card">
            <div class="card-header">
                <div>
                    <div class="card-title">${batch.name}</div>
                    <div class="card-subtitle">
                        Created: ${formatDate(batch.created_at)} | 
                        Jobs: ${batch.job_count || 0} | 
                        Schedules: ${batch.schedule_count || 0}
                    </div>
                </div>
                <div style="display: flex; gap: 10px; align-items: center;">
                    <span class="status-badge ${getStatusBadgeClass(batch.status)}">
                        ${batch.status}
                    </span>
                    <button class="btn btn-sm" onclick="openJobModal(${batch.id})">
                        <i class="fas fa-plus"></i> Add Job
                    </button>
                    <button class="btn btn-sm btn-danger" onclick="deleteBatchConfirm(${batch.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            ${batch.description ? `<p style="color: #6b7280; margin-bottom: 16px;">${batch.description}</p>` : ''}
            <div id="jobs-${batch.id}">
                <button class="btn btn-sm btn-secondary" onclick="loadBatchJobs(${batch.id})">
                    <i class="fas fa-eye"></i> View Jobs
                </button>
            </div>
        </div>
    `).join('');
}

function renderRecentBatches() {
    const recentBatches = document.getElementById('recentBatches');
    const recent = batches.slice(0, 5);
    
    if (recent.length === 0) {
        recentBatches.innerHTML = '<p style="color: #9ca3af; font-style: italic;">No batches yet</p>';
        return;
    }
    
    recentBatches.innerHTML = recent.map(batch => `
        <div style="padding: 12px; border-bottom: 1px solid #e5e7eb; cursor: pointer;" 
             onclick="loadBatchJobs(${batch.id})">
            <div style="font-weight: 600; color: #111827;">${batch.name}</div>
            <div style="font-size: 0.875rem; color: #6b7280;">
                ${batch.job_count || 0} jobs • ${batch.status}
            </div>
        </div>
    `).join('');
}

async function loadBatchJobs(batchId) {
    try {
        const response = await fetch(`${API_BASE_URL}/batches/${batchId}`);
        if (!response.ok) {
            throw new Error('Failed to fetch batch details');
        }
        
        const batch = await response.json();
        const jobsContainer = document.getElementById(`jobs-${batchId}`);
        
        if (!batch.jobs || batch.jobs.length === 0) {
            jobsContainer.innerHTML = `
                <div style="text-align: center; padding: 20px; color: #9ca3af;">
                    <i class="fas fa-tasks" style="font-size: 2rem; margin-bottom: 10px;"></i>
                    <p>No jobs in this batch</p>
                    <button class="btn btn-sm" onclick="openJobModal(${batchId})">
                        <i class="fas fa-plus"></i> Add First Job
                    </button>
                </div>
            `;
            return;
        }
        
        jobsContainer.innerHTML = `
            <div style="margin-bottom: 16px;">
                <h4 style="color: #374151; margin-bottom: 12px;">Jobs (${batch.jobs.length})</h4>
                <button class="btn btn-sm" onclick="openJobModal(${batchId})">
                    <i class="fas fa-plus"></i> Add Job
                </button>
            </div>
            <div class="job-list">
                ${batch.jobs.map(job => `
                    <div class="job-item">
                        <h4>${job.name}</h4>
                        <p><strong>Command:</strong> ${job.command}</p>
                        ${job.parameters ? `<p><strong>Parameters:</strong> ${job.parameters}</p>` : ''}
                        <p><strong>Timeout:</strong> ${job.timeout}ms | <strong>Retries:</strong> ${job.retry_count}</p>
                        <div class="job-actions">
                            <span class="status-badge ${getStatusBadgeClass(job.status)}">
                                ${job.status}
                            </span>
                            <button class="btn btn-sm btn-danger" onclick="deleteJobConfirm(${batchId}, ${job.id})">
                                <i class="fas fa-trash"></i> Delete
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    } catch (error) {
        console.error('Error loading batch jobs:', error);
        showAlert('Failed to load batch jobs', 'error');
    }
}

// Event handlers
async function refreshBatches() {
    const refreshBtn = document.querySelector('button[onclick="refreshBatches()"]');
    const originalContent = refreshBtn.innerHTML;
    refreshBtn.innerHTML = '<div class="loading"></div>';
    
    try {
        await fetchBatches();
        renderBatchesList();
        renderRecentBatches();
        renderStats();
    } finally {
        refreshBtn.innerHTML = originalContent;
    }
}

function openJobModal(batchId) {
    document.getElementById('jobBatchId').value = batchId;
    openModal('jobModal');
}

function deleteBatchConfirm(batchId) {
    if (confirm('Are you sure you want to delete this batch? This action cannot be undone.')) {
        deleteBatch(batchId).then(() => {
            refreshBatches();
        });
    }
}

function deleteJobConfirm(batchId, jobId) {
    if (confirm('Are you sure you want to delete this job? This action cannot be undone.')) {
        deleteJob(batchId, jobId).then(() => {
            loadBatchJobs(batchId);
        });
    }
}

// Form submissions
document.getElementById('batchForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('batchName').value,
        description: document.getElementById('batchDescription').value
    };
    
    try {
        await createBatch(formData);
        closeModal('batchModal');
        refreshBatches();
    } catch (error) {
        // Error already handled in createBatch function
    }
});

document.getElementById('jobForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const batchId = document.getElementById('jobBatchId').value;
    const formData = {
        name: document.getElementById('jobName').value,
        command: document.getElementById('jobCommand').value,
        parameters: document.getElementById('jobParameters').value || null,
        timeout: parseInt(document.getElementById('jobTimeout').value) || 300000,
        retry_count: parseInt(document.getElementById('jobRetryCount').value) || 0
    };
    
    try {
        await createJob(batchId, formData);
        closeModal('jobModal');
        loadBatchJobs(batchId);
        refreshBatches();
    } catch (error) {
        // Error already handled in createJob function
    }
});

// Initialize application
async function init() {
    try {
        await fetchBatches();
        renderBatchesList();
        renderRecentBatches();
        renderStats();
    } catch (error) {
        console.error('Failed to initialize application:', error);
        showAlert('Failed to initialize application', 'error');
    }
}

// Start the application when DOM is loaded
document.addEventListener('DOMContentLoaded', init); 