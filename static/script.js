// --- Global Application State ---
let collections = [];
let activeCollectionId = null;
let activeTab = 'scribe'; // 'scribe' | 'contributions'

// --- DOM Element References ---
const viewDashboard = document.getElementById('view-dashboard');
const viewCollection = document.getElementById('view-collection');
const collectionsGrid = document.getElementById('collections-grid');
const dashboardEmptyState = document.getElementById('dashboard-empty-state');
const collectionsCounter = document.getElementById('collections-counter');

// Navigation elements
const btnHeaderHome = document.getElementById('btn-header-home');
const btnBackDashboard = document.getElementById('btn-back-dashboard');
const breadcrumbHome = document.getElementById('breadcrumb-home');

// Modal wizard references
const modalCreateCollection = document.getElementById('modal-create-collection');
const btnCreateTrigger = document.getElementById('btn-create-trigger');
const btnCreateHero = document.getElementById('btn-create-hero');
const btnCreateEmpty = document.getElementById('btn-create-empty');
const btnCloseCreate = document.getElementById('btn-close-create');
const btnCancelCreate = document.getElementById('btn-cancel-create');
const formCreateCollection = document.getElementById('form-create-collection');

// Contribution modal references
const modalSubmitContribution = document.getElementById('modal-submit-contribution');
const btnSubmitContributionTrigger = document.getElementById('btn-submit-contribution-trigger');
const btnCloseContribution = document.getElementById('btn-close-contribution');
const btnCancelContribution = document.getElementById('btn-cancel-contribution');
const formSubmitContribution = document.getElementById('form-submit-contribution');

// Dynamic notification banner
const notificationBanner = document.getElementById('notification-banner');
const notificationMessage = document.getElementById('notification-message');
const bannerIconSuccess = notificationBanner.querySelector('.banner-icon-success');
const bannerIconError = notificationBanner.querySelector('.banner-icon-error');

// Tab references
const tabBtnScribe = document.getElementById('tab-btn-scribe');
const tabBtnContributions = document.getElementById('tab-btn-contributions');
const tabContentScribe = document.getElementById('tab-content-scribe');
const tabContentContributions = document.getElementById('tab-content-contributions');

// Workspace text references
const pathAuthor = document.getElementById('path-author');
const pathCraftName = document.getElementById('path-craft-name');
const valRegion = document.getElementById('val-region');
const badgeAdopted = document.getElementById('badge-adopted');
const btnAdoptCraft = document.getElementById('btn-adopt-craft');
const timelineSteps = document.getElementById('timeline-steps');
const contributionsCount = document.getElementById('contributions-count');
const contributionsList = document.getElementById('contributions-list');

// Scribe chat references
const chatLog = document.getElementById('chat-log');
const formScribeChat = document.getElementById('form-scribe-chat');
const inputScribe = document.getElementById('input-scribe');
const btnScribeSend = document.getElementById('btn-scribe-send');

// Seeding trigger
const btnSeedData = document.getElementById('btn-seed-data');

// Footer
document.getElementById('current-year').textContent = new Date().getFullYear();

// --- Notification Banner Utility ---
function showNotification(message, type = 'success') {
    notificationMessage.textContent = message;
    
    if (type === 'error') {
        notificationBanner.className = 'banner error';
        bannerIconSuccess.style.display = 'none';
        bannerIconError.style.display = 'inline';
    } else {
        notificationBanner.className = 'banner success';
        bannerIconSuccess.style.display = 'inline';
        bannerIconError.style.display = 'none';
    }
    
    notificationBanner.style.display = 'flex';
    
    // Auto-dismiss banner after 4 seconds
    setTimeout(() => {
        notificationBanner.style.display = 'none';
    }, 4000);
}

// --- Fetch API Sync Handlers ---

async function fetchCollections() {
    try {
        const res = await fetch('/api/collections');
        if (!res.ok) throw new Error('Failed to load collections');
        collections = await res.json();
        renderApp();
    } catch (err) {
        showNotification(err.message, 'error');
    }
}

async function createCollection(name, region, stepsText) {
    try {
        const res = await fetch('/api/collections', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, region, steps: stepsText })
        });
        
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to create collection');
        
        showNotification(`Created Heritage Collection: "${name}"!`, 'success');
        collections.push(data);
        activeCollectionId = data.id;
        activeTab = 'scribe';
        
        // Reset form inputs
        formCreateCollection.reset();
        modalCreateCollection.style.display = 'none';
        
        renderApp();
    } catch (err) {
        showNotification(err.message, 'error');
    }
}

async function adoptCraft(cid) {
    try {
        const res = await fetch(`/api/collections/${cid}/adopt`, { method: 'POST' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to adopt craft');
        
        showNotification(`Adopted Craft! Created your personal branch: artisan-you / ${cid}`, 'success');
        
        // Update local state
        collections = collections.map(c => c.id === cid ? data : c);
        renderApp();
    } catch (err) {
        showNotification(err.message, 'error');
    }
}

async function submitProposedContribution(cid, text) {
    try {
        const res = await fetch(`/api/collections/${cid}/contribute`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text })
        });
        
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to submit contribution');
        
        showNotification('Proposed Contribution submitted successfully to the community review board!', 'success');
        
        // Update local state
        collections = collections.map(c => {
            if (c.id === cid) {
                return {
                    ...c,
                    proposedContributions: [...c.proposedContributions, data]
                };
            }
            return c;
        });
        
        formSubmitContribution.reset();
        modalSubmitContribution.style.display = 'none';
        activeTab = 'contributions'; // Auto focus contributions tab
        
        renderApp();
    } catch (err) {
        showNotification(err.message, 'error');
    }
}

async function weaveContribution(cid, contributionId) {
    try {
        const res = await fetch(`/api/collections/${cid}/weave`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contributionId })
        });
        
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to weave contribution');
        
        showNotification('Successfully woven contribution into the permanent playbook sequence!', 'success');
        
        // Update local state
        collections = collections.map(c => c.id === cid ? data : c);
        renderApp();
    } catch (err) {
        showNotification(err.message, 'error');
    }
}

async function sendScribeMessage(cid, text) {
    // Append User message to UI immediately for visual reactivity
    const userMsg = {
        id: `sc-user-temp`,
        sender: 'user',
        text: text
    };
    
    appendChatBubble(userMsg);
    inputScribe.value = '';
    
    // Disable inputs and show loading state
    inputScribe.disabled = true;
    btnScribeSend.disabled = true;
    
    const loadingBubble = appendScribeLoadingBubble();
    
    try {
        // Enforce the simulated 1-second loading state on backend response
        const [res] = await Promise.all([
            fetch(`/api/collections/${cid}/scribe`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text })
            }),
            new Promise(resolve => setTimeout(resolve, 1000)) // 1 second buffer
        ]);
        
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Scribe connection failed');
        
        // Remove loading bubble
        loadingBubble.remove();
        
        // Append response message
        appendChatBubble(data.scribe);
        
        // Update local state in-memory cache
        collections = collections.map(c => {
            if (c.id === cid) {
                return {
                    ...c,
                    scribeChat: [...c.scribeChat, userMsg, data.scribe]
                };
            }
            return c;
        });
        
    } catch (err) {
        loadingBubble.remove();
        showNotification(err.message, 'error');
    } finally {
        inputScribe.disabled = false;
        btnScribeSend.disabled = false;
        inputScribe.focus();
        chatLog.scrollTop = chatLog.scrollHeight;
    }
}

async function seedPlaybooks() {
    try {
        const res = await fetch('/api/seed', { method: 'POST' });
        if (!res.ok) throw new Error('Failed to seed playbooks');
        collections = await res.json();
        showNotification('Loaded heritage demo collections successfully!', 'success');
        renderApp();
    } catch (err) {
        showNotification(err.message, 'error');
    }
}

// --- Render Operations ---

function renderDashboard() {
    collectionsCounter.textContent = `${collections.length} ${collections.length === 1 ? 'collection' : 'collections'} registered`;
    
    if (collections.length === 0) {
        dashboardEmptyState.style.display = 'block';
        collectionsGrid.style.display = 'none';
        return;
    }
    
    dashboardEmptyState.style.display = 'none';
    collectionsGrid.style.display = 'grid';
    collectionsGrid.innerHTML = '';
    
    collections.forEach(c => {
        const card = document.createElement('div');
        card.className = 'glass-card border-gold animate-fade-in';
        card.innerHTML = `
            <div class="heritage-card-header">
                <div class="card-top">
                    <span class="card-region">
                        <i data-lucide="map-pin"></i> ${c.region}
                    </span>
                    ${c.isAdopted ? '<span class="badge-adopted-small"><i data-lucide="git-branch"></i> Adopted</span>' : ''}
                </div>
                <h4 class="card-title">${c.name}</h4>
            </div>
            <div class="card-body">
                <p class="card-author">
                    <i data-lucide="user"></i> Author: <code>${c.author}</code>
                </p>
                <p class="card-description">${c.steps[0] || 'No steps written.'}</p>
            </div>
            <div class="card-footer">
                <span>${c.steps.length} Core Steps</span>
                <span class="footer-action">Open Collection &rarr;</span>
            </div>
        `;
        
        card.addEventListener('click', () => {
            activeCollectionId = c.id;
            activeTab = 'scribe';
            renderApp();
        });
        
        collectionsGrid.appendChild(card);
    });
    
    // Reactivate icons
    lucide.createIcons();
}

function renderCollectionWorkspace() {
    const activeCollection = collections.find(c => c.id === activeCollectionId);
    if (!activeCollection) return;
    
    // Set headers
    pathAuthor.textContent = activeCollection.author;
    pathCraftName.textContent = activeCollection.name.toLowerCase().replace(/\s+/g, '-');
    valRegion.textContent = activeCollection.region;
    
    // Adopt badge
    if (activeCollection.isAdopted) {
        badgeAdopted.style.display = 'inline-flex';
        btnAdoptCraft.disabled = true;
        btnAdoptCraft.style.opacity = '0.7';
        btnAdoptCraft.style.cursor = 'not-allowed';
        btnAdoptCraft.innerHTML = '<i data-lucide="git-branch"></i> Adopted (Personal Fork Created)';
    } else {
        badgeAdopted.style.display = 'none';
        btnAdoptCraft.disabled = false;
        btnAdoptCraft.style.opacity = '1';
        btnAdoptCraft.style.cursor = 'pointer';
        btnAdoptCraft.innerHTML = '<i data-lucide="git-branch"></i> Adopt Craft';
    }
    
    // Render timeline steps
    timelineSteps.innerHTML = '';
    activeCollection.steps.forEach((step, idx) => {
        const node = document.createElement('div');
        node.className = 'timeline-node animate-fade-in';
        node.style.animationDelay = `${idx * 0.05}s`;
        node.innerHTML = `
            <div class="timeline-dot"></div>
            <div class="timeline-content">
                <span class="step-label">STEP ${idx + 1}</span>
                <p>${step}</p>
            </div>
        `;
        timelineSteps.appendChild(node);
    });
    
    // Render Scribe Chat log
    chatLog.innerHTML = '';
    activeCollection.scribeChat.forEach(msg => {
        appendChatBubble(msg);
    });
    chatLog.scrollTop = chatLog.scrollHeight;
    
    // Render Contributions
    contributionsCount.textContent = activeCollection.proposedContributions.length;
    contributionsList.innerHTML = '';
    
    if (activeCollection.proposedContributions.length === 0) {
        contributionsList.innerHTML = `
            <div class="contribution-empty-state">
                <i data-lucide="check"></i>
                <p>No pending suggestions.</p>
                <span>Submit a new contribution using the header button above to simulate review.</span>
            </div>
        `;
    } else {
        activeCollection.proposedContributions.forEach(pc => {
            const card = document.createElement('div');
            card.className = 'glass-card contribution-card animate-fade-in';
            
            // Build styles and classes dynamically
            let approveBtnStyle = 'background-color: var(--primary); border-color: var(--primary-dark); cursor: pointer;';
            let approveBtnText = 'Approve & Weave into Heritage';
            let badgeHTML = '<span class="contribution-badge">Pending Review</span>';
            const isApproved = pc.status === 'approved';
            
            if (isApproved) {
                approveBtnStyle = 'background-color: #10B981; border-color: #059669; cursor: default; opacity: 1;';
                approveBtnText = 'Approved & Woven';
                badgeHTML = '<span class="contribution-badge" style="background-color: #D1FAE5; color: #065F46; display: inline-flex; align-items: center; gap: 4px;"><i data-lucide="check" style="width: 12px; height: 12px;"></i>Woven</span>';
                card.style.borderColor = '#10B981';
                card.style.boxShadow = '0 0 10px rgba(16, 185, 129, 0.15)';
            }
            
            card.innerHTML = `
                <div class="contribution-header">
                    <span class="contribution-header-meta">
                        <i data-lucide="user"></i> Suggested by: <code>${pc.author}</code>
                    </span>
                    ${badgeHTML}
                </div>
                <p class="contribution-text">${pc.text}</p>
                <div class="contribution-actions">
                    <button class="btn-primary btn-weave" data-id="${pc.id}" style="${approveBtnStyle}" ${isApproved ? 'disabled' : ''}>
                        <i data-lucide="check"></i> ${approveBtnText}
                    </button>
                </div>
            `;
            
            // Approve action handler
            card.querySelector('.btn-weave').addEventListener('click', (e) => {
                if (isApproved) return;
                weaveContribution(activeCollectionId, pc.id);
            });
            
            contributionsList.appendChild(card);
        });
    }
    
    lucide.createIcons();
}

function appendChatBubble(msg) {
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${msg.sender}`;
    bubble.innerHTML = `
        <div class="bubble-sender">${msg.sender === 'scribe' ? 'Cultural Scribe [Gemini]' : 'Master Artisan [You]'}</div>
        <div>${msg.text}</div>
    `;
    chatLog.appendChild(bubble);
}

function appendScribeLoadingBubble() {
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble scribe';
    bubble.innerHTML = `
        <div class="bubble-sender">Scribe is reflecting...</div>
        <div class="scribe-loading">
            <span></span><span></span><span></span>
        </div>
    `;
    chatLog.appendChild(bubble);
    chatLog.scrollTop = chatLog.scrollHeight;
    return bubble;
}

function renderApp() {
    if (activeCollectionId === null) {
        viewDashboard.style.display = 'block';
        viewCollection.style.display = 'none';
        btnBackDashboard.style.display = 'none';
        renderDashboard();
    } else {
        viewDashboard.style.display = 'none';
        viewCollection.style.display = 'flex';
        btnBackDashboard.style.display = 'inline-flex';
        renderCollectionWorkspace();
        
        // Sync tabs panel visibility
        if (activeTab === 'scribe') {
            tabBtnScribe.className = 'tab-btn active';
            tabBtnContributions.className = 'tab-btn';
            tabContentScribe.style.display = 'flex';
            tabContentContributions.style.display = 'none';
        } else {
            tabBtnScribe.className = 'tab-btn';
            tabBtnContributions.className = 'tab-btn active';
            tabContentScribe.style.display = 'none';
            tabContentContributions.style.display = 'block';
        }
    }
}

// --- Event Registrations ---

// Modal Toggle utilities
function openModal(modal) {
    modal.style.display = 'flex';
}
function closeModal(modal) {
    modal.style.display = 'none';
}

btnCreateTrigger.addEventListener('click', () => openModal(modalCreateCollection));
btnCreateHero.addEventListener('click', () => openModal(modalCreateCollection));
btnCreateEmpty.addEventListener('click', () => openModal(modalCreateCollection));
btnCloseCreate.addEventListener('click', () => closeModal(modalCreateCollection));
btnCancelCreate.addEventListener('click', () => closeModal(modalCreateCollection));

btnSubmitContributionTrigger.addEventListener('click', () => openModal(modalSubmitContribution));
btnCloseContribution.addEventListener('click', () => closeModal(modalSubmitContribution));
btnCancelContribution.addEventListener('click', () => closeModal(modalSubmitContribution));

// Back actions
btnBackDashboard.addEventListener('click', () => {
    activeCollectionId = null;
    renderApp();
});
btnHeaderHome.addEventListener('click', () => {
    activeCollectionId = null;
    renderApp();
});
breadcrumbHome.addEventListener('click', () => {
    activeCollectionId = null;
    renderApp();
});

// Tab controls
tabBtnScribe.addEventListener('click', () => {
    activeTab = 'scribe';
    renderApp();
});
tabBtnContributions.addEventListener('click', () => {
    activeTab = 'contributions';
    renderApp();
});

// Seed data button
btnSeedData.addEventListener('click', seedPlaybooks);

// Adopt craft button
btnAdoptCraft.addEventListener('click', () => {
    if (activeCollectionId) {
        adoptCraft(activeCollectionId);
    }
});

// Forms submission handlers
formCreateCollection.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('input-craft-name').value.strip ? document.getElementById('input-craft-name').value.strip() : document.getElementById('input-craft-name').value.trim();
    const region = document.getElementById('input-region').value.trim();
    const steps = document.getElementById('input-steps').value.trim();
    
    if (name && region && steps) {
        createCollection(name, region, steps);
    }
});

formSubmitContribution.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = document.getElementById('input-contribution-text').value.trim();
    if (activeCollectionId && text) {
        submitProposedContribution(activeCollectionId, text);
    }
});

formScribeChat.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = inputScribe.value.trim();
    if (activeCollectionId && text) {
        sendScribeMessage(activeCollectionId, text);
    }
});

// --- Initialization ---
window.addEventListener('DOMContentLoaded', () => {
    fetchCollections();
});
