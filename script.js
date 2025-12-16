// script.js
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const themeSwitch = document.getElementById('checkbox');
    const currentDateElement = document.getElementById('current-date');
    const entryTimeElement = document.getElementById('entry-time');
    const newEntryBtn = document.getElementById('new-entry-btn');
    const saveEntryBtn = document.getElementById('save-entry');
    const clearEntryBtn = document.getElementById('clear-entry');
    const entryTitleInput = document.getElementById('entry-title');
    const entryContentInput = document.getElementById('entry-content');
    const entriesContainer = document.getElementById('entries-container');
    const recentEntriesContainer = document.getElementById('recent-entries');
    const browseButtons = document.querySelectorAll('.browse-btn');
    const viewButtons = document.querySelectorAll('.view-btn');
    const addTaskBtn = document.getElementById('add-task-btn');
    const newTaskInput = document.getElementById('new-task');
    const totalEntriesElement = document.getElementById('total-entries');
    const thisMonthElement = document.getElementById('this-month');
    const thisWeekElement = document.getElementById('this-week');
    const modal = document.getElementById('entry-modal');
    const closeModalBtn = document.querySelector('.close-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalTime = document.getElementById('modal-time');
    const modalText = document.getElementById('modal-text');
    const modalChecklist = document.getElementById('modal-checklist');
    
    // Initialize variables
    let entries = JSON.parse(localStorage.getItem('journalEntries')) || [];
    let currentFilter = 'today';
    let currentView = 'list';
    
    // Initialize date
    updateCurrentDate();
    updateEntryTime();
    
    // Set current year in footer
    document.getElementById('current-year').textContent = new Date().getFullYear();
    
    // Theme switch functionality
    themeSwitch.addEventListener('change', function() {
        if (this.checked) {
            document.body.classList.remove('light-mode');
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
            document.body.classList.add('light-mode');
        }
    });
    
    // Update current date display
    function updateCurrentDate() {
        const now = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        currentDateElement.textContent = now.toLocaleDateString('en-US', options);
    }
    
    // Update entry time display
    function updateEntryTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        const dateString = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        entryTimeElement.textContent = `${dateString}, ${timeString}`;
    }
    
    // Generate a unique ID for entries
    function generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
    
    // Format date for display
    function formatDate(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
            return `Yesterday, ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
        } else if (diffDays === 0) {
            return `Today, ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
        } else if (diffDays < 7) {
            return `${date.toLocaleDateString('en-US', { weekday: 'long' })}, ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
        } else {
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
        }
    }
    
    // Format date for storage
    function formatDateForStorage(date) {
        return date.toISOString();
    }
    
    // Get checklist items
    function getChecklistItems() {
        const checklistItems = [];
        const checklistElements = document.querySelectorAll('.checklist-item:not(.new-task) input[type="checkbox"]');
        
        checklistElements.forEach(item => {
            checklistItems.push({
                id: item.id,
                text: item.nextElementSibling.textContent,
                checked: item.checked
            });
        });
        
        return checklistItems;
    }
    
    // Add a new task to checklist
    function addNewTask() {
        const taskText = newTaskInput.value.trim();
        if (taskText === '') return;
        
        const taskId = `task-${Date.now()}`;
        const checklist = document.querySelector('.checklist');
        const newTaskItem = document.createElement('div');
        newTaskItem.className = 'checklist-item';
        newTaskItem.innerHTML = `
            <input type="checkbox" id="${taskId}">
            <label for="${taskId}">${taskText}</label>
        `;
        
        // Insert before the new-task div
        const newTaskDiv = document.querySelector('.new-task');
        checklist.insertBefore(newTaskItem, newTaskDiv);
        
        // Clear input
        newTaskInput.value = '';
    }
    
    // Save entry to localStorage
    function saveEntry() {
        const title = entryTitleInput.value.trim();
        const content = entryContentInput.value.trim();
        const checklist = getChecklistItems();
        
        if (content === '' && checklist.length === 0) {
            alert('Please write something or add checklist items before saving.');
            return;
        }
        
        const entry = {
            id: generateId(),
            title: title || 'Untitled Entry',
            content: content,
            checklist: checklist,
            timestamp: formatDateForStorage(new Date()),
            date: new Date().toISOString().split('T')[0] // YYYY-MM-DD format
        };
        
        entries.unshift(entry); // Add to beginning of array
        localStorage.setItem('journalEntries', JSON.stringify(entries));
        
        // Clear form
        clearEntryForm();
        
        // Update UI
        loadEntries();
        updateStats();
        
        // Show success message
        showNotification('Entry saved successfully!');
    }
    
    // Clear entry form
    function clearEntryForm() {
        entryTitleInput.value = '';
        entryContentInput.value = '';
        
        // Uncheck all checkboxes
        document.querySelectorAll('.checklist-item:not(.new-task) input[type="checkbox"]').forEach(checkbox => {
            checkbox.checked = false;
        });
        
        // Remove dynamically added tasks (keep the default 4)
        const defaultTasks = ['task1', 'task2', 'task3', 'task4'];
        document.querySelectorAll('.checklist-item:not(.new-task)').forEach(item => {
            const checkbox = item.querySelector('input[type="checkbox"]');
            if (!defaultTasks.includes(checkbox.id)) {
                item.remove();
            }
        });
        
        updateEntryTime();
    }
    
    // Load entries based on current filter
    function loadEntries() {
        const now = new Date();
        const today = now.toISOString().split('T')[0];
        const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const startOfYear = new Date(now.getFullYear(), 0, 1);
        
        let filteredEntries = [];
        
        switch(currentFilter) {
            case 'today':
                filteredEntries = entries.filter(entry => entry.date === today);
                break;
            case 'week':
                filteredEntries = entries.filter(entry => new Date(entry.timestamp) >= startOfWeek);
                break;
            case 'month':
                filteredEntries = entries.filter(entry => new Date(entry.timestamp) >= startOfMonth);
                break;
            case 'year':
                filteredEntries = entries.filter(entry => new Date(entry.timestamp) >= startOfYear);
                break;
            case 'all':
                filteredEntries = [...entries];
                break;
        }
        
        renderEntries(filteredEntries);
        updateRecentEntries();
    }
    
    // Render entries to the UI
    function renderEntries(entriesToRender) {
        if (entriesToRender.length === 0) {
            entriesContainer.innerHTML = `
                <div class="no-entries">
                    <i class="fas fa-feather-alt"></i>
                    <h4>No journal entries found</h4>
                    <p>Try changing your filter or create a new entry.</p>
                </div>
            `;
            return;
        }
        
        let entriesHTML = '';
        
        if (currentView === 'list') {
            entriesHTML = '<div class="entries-list">';
            entriesToRender.forEach(entry => {
                const completedTasks = entry.checklist.filter(task => task.checked).length;
                const totalTasks = entry.checklist.length;
                
                entriesHTML += `
                    <div class="entry-card" data-id="${entry.id}">
                        <div class="entry-card-header">
                            <div>
                                <div class="entry-card-title">${entry.title}</div>
                                <div class="entry-card-time">${formatDate(entry.timestamp)}</div>
                            </div>
                        </div>
                        <div class="entry-card-content">
                            ${entry.content.substring(0, 150)}${entry.content.length > 150 ? '...' : ''}
                        </div>
                        ${totalTasks > 0 ? `
                            <div class="entry-card-tasks">
                                <i class="fas fa-tasks"></i>
                                ${completedTasks}/${totalTasks} tasks completed
                            </div>
                        ` : ''}
                    </div>
                `;
            });
            entriesHTML += '</div>';
        } else {
            // Grid view (more compact)
            entriesHTML = '<div class="entries-grid">';
            entriesToRender.forEach(entry => {
                const completedTasks = entry.checklist.filter(task => task.checked).length;
                const totalTasks = entry.checklist.length;
                
                entriesHTML += `
                    <div class="entry-card grid-card" data-id="${entry.id}">
                        <div class="entry-card-header">
                            <div class="entry-card-title">${entry.title}</div>
                            <div class="entry-card-time">${formatDate(entry.timestamp).split(',')[0]}</div>
                        </div>
                        <div class="entry-card-content">
                            ${entry.content.substring(0, 80)}${entry.content.length > 80 ? '...' : ''}
                        </div>
                        ${totalTasks > 0 ? `
                            <div class="entry-card-tasks">
                                <i class="fas fa-tasks"></i>
                                ${completedTasks}/${totalTasks}
                            </div>
                        ` : ''}
                    </div>
                `;
            });
            entriesHTML += '</div>';
        }
        
        entriesContainer.innerHTML = entriesHTML;
        
        // Add click event to each entry card
        document.querySelectorAll('.entry-card').forEach(card => {
            card.addEventListener('click', function() {
                const entryId = this.getAttribute('data-id');
                openEntryModal(entryId);
            });
        });
    }
    
    // Update recent entries sidebar
    function updateRecentEntries() {
        const recentEntries = entries.slice(0, 5); // Get 5 most recent entries
        let recentHTML = '';
        
        if (recentEntries.length === 0) {
            recentHTML = '<p class="no-recent">No recent entries</p>';
        } else {
            recentEntries.forEach(entry => {
                recentHTML += `
                    <div class="recent-entry" data-id="${entry.id}">
                        <div class="recent-entry-title">${entry.title}</div>
                        <div class="recent-entry-time">${formatDate(entry.timestamp)}</div>
                    </div>
                `;
            });
        }
        
        recentEntriesContainer.innerHTML = recentHTML;
        
        // Add click event to recent entries
        document.querySelectorAll('.recent-entry').forEach(entry => {
            entry.addEventListener('click', function() {
                const entryId = this.getAttribute('data-id');
                openEntryModal(entryId);
            });
        });
    }
    
    // Update statistics
    function updateStats() {
        const now = new Date();
        const today = now.toISOString().split('T')[0];
        const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        
        const total = entries.length;
        const thisMonth = entries.filter(entry => new Date(entry.timestamp) >= startOfMonth).length;
        const thisWeek = entries.filter(entry => new Date(entry.timestamp) >= startOfWeek).length;
        
        totalEntriesElement.textContent = total;
        thisMonthElement.textContent = thisMonth;
        thisWeekElement.textContent = thisWeek;
    }
    
    // Open entry in modal
    function openEntryModal(entryId) {
        const entry = entries.find(e => e.id === entryId);
        if (!entry) return;
        
        modalTitle.textContent = entry.title;
        modalTime.textContent = formatDate(entry.timestamp);
        modalText.textContent = entry.content;
        
        // Render checklist in modal
        if (entry.checklist && entry.checklist.length > 0) {
            let checklistHTML = '<h4>Checklist</h4><ul class="modal-checklist-list">';
            entry.checklist.forEach(task => {
                checklistHTML += `
                    <li class="${task.checked ? 'checked' : ''}">
                        <i class="fas fa-${task.checked ? 'check-circle' : 'circle'}"></i>
                        ${task.text}
                    </li>
                `;
            });
            checklistHTML += '</ul>';
            modalChecklist.innerHTML = checklistHTML;
        } else {
            modalChecklist.innerHTML = '';
        }
        
        modal.style.display = 'flex';
    }
    
    // Show notification
    function showNotification(message) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background-color: var(--success-color);
            color: white;
            padding: 1rem 1.5rem;
            border-radius: var(--radius-sm);
            z-index: 1001;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
    }
    
    // Add CSS animations for notification
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
        
        .modal-checklist-list {
            list-style: none;
            padding: 0;
        }
        
        .modal-checklist-list li {
            padding: 0.5rem 0;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }
        
        .modal-checklist-list li.checked {
            color: var(--success-color);
            text-decoration: line-through;
        }
        
        .entries-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
            gap: 1rem;
        }
        
        .grid-card {
            height: 180px;
            display: flex;
            flex-direction: column;
        }
        
        .grid-card .entry-card-content {
            flex-grow: 1;
        }
    `;
    document.head.appendChild(style);
    
    // Event Listeners
    newEntryBtn.addEventListener('click', function() {
        entryTitleInput.focus();
    });
    
    saveEntryBtn.addEventListener('click', saveEntry);
    
    clearEntryBtn.addEventListener('click', clearEntryForm);
    
    addTaskBtn.addEventListener('click', addNewTask);
    
    newTaskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addNewTask();
        }
    });
    
    // Browse buttons event listeners
    browseButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            browseButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            // Update current filter
            currentFilter = this.getAttribute('data-filter');
            // Load entries with new filter
            loadEntries();
        });
    });
    
    // View buttons event listeners
    viewButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            viewButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            // Update current view
            currentView = this.getAttribute('data-view');
            // Reload entries with new view
            loadEntries();
        });
    });
    
    // Modal close functionality
    closeModalBtn.addEventListener('click', function() {
        modal.style.display = 'none';
    });
    
    window.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
    
    // Initialize the app
    loadEntries();
    updateStats();
    
    // Update time every minute
    setInterval(updateEntryTime, 60000);
});