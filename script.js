// --- State Management ---
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';
let currentSort = 'default';

// --- DOM Elements ---
const themeToggleBtn = document.getElementById('theme-toggle');
const sunIcon = document.getElementById('sun-icon');
const moonIcon = document.getElementById('moon-icon');
const taskForm = document.getElementById('task-form');
const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const filterBtns = document.querySelectorAll('.filter-btn');
const sortSelect = document.getElementById('sort-tasks');

// --- Initialization ---
function init() {
    initTheme();
    renderTasks();
    setupEventListeners();
    setupDomConcepts();
}

// --- Theme Management ---
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.body.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

function toggleTheme() {
    const currentTheme = document.body.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    document.body.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
    if (theme === 'dark') {
        sunIcon.style.display = 'block';
        moonIcon.style.display = 'none';
    } else {
        sunIcon.style.display = 'none';
        moonIcon.style.display = 'block';
    }
}

// --- Task Management ---

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function handleAddTask(e) {
    e.preventDefault(); // Prevent page refresh
    
    const titleInput = document.getElementById('task-title');
    const descInput = document.getElementById('task-desc');
    const dateInput = document.getElementById('task-date');
    const prioritySelect = document.getElementById('task-priority');
    
    const newTask = {
        id: Date.now().toString(),
        title: titleInput.value.trim(),
        description: descInput.value.trim(),
        dueDate: dateInput.value,
        priority: prioritySelect.value,
        status: 'active'
    };
    
    tasks.push(newTask);
    saveTasks();
    
    // Reset form
    taskForm.reset();
    
    
    addTaskToDOM(newTask, true);
    updateEmptyState();
}

function renderTasks() {
    // Clear current tasks in DOM, except empty state
    const cards = taskList.querySelectorAll('.task-card');
    cards.forEach(card => card.remove());
    
    let filteredTasks = tasks.filter(task => {
        if (currentFilter === 'active') return task.status === 'active';
        if (currentFilter === 'completed') return task.status === 'completed';
        return true; // 'all'
    });
    
    if (currentSort === 'priority') {
        const priorityWeight = { high: 3, medium: 2, low: 1 };
        filteredTasks.sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]);
    } else if (currentSort === 'dueDate') {
        filteredTasks.sort((a, b) => {
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            return new Date(a.dueDate) - new Date(b.dueDate);
        });
    }
    
    filteredTasks.forEach(task => addTaskToDOM(task, false));
    updateEmptyState();
}

function updateEmptyState() {
    const cards = taskList.querySelectorAll('.task-card');
    if (cards.length === 0) {
        emptyState.classList.add('show');
    } else {
        emptyState.classList.remove('show');
    }
}

// --- Core DOM Manipulation Methods Demonstrated Here ---
function addTaskToDOM(task, prepend = false) {
    // 1. document.createElement() - Creating main container
    const card = document.createElement('div');
    
    // Setting properties vs attributes for demonstration
    card.className = `task-card ${task.status === 'completed' ? 'completed' : ''}`;
    card.setAttribute('data-id', task.id);
    card.setAttribute('data-priority', task.priority);
    card.setAttribute('data-status', task.status);
    card.draggable = true; // For drag and drop
    
    // Checkbox container
    const checkboxContainer = document.createElement('div');
    checkboxContainer.className = 'task-checkbox-container';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.status === 'completed';
    
    // 2. element.appendChild() - Appending child elements
    checkboxContainer.appendChild(checkbox);
    card.appendChild(checkboxContainer);
    
    // Content container
    const content = document.createElement('div');
    content.className = 'task-content';
    
    const header = document.createElement('div');
    header.className = 'task-header';
    
    const title = document.createElement('h3');
    title.className = 'task-title';
    // 3. document.createTextNode() - Creating text safely
    const titleText = document.createTextNode(task.title);
    title.appendChild(titleText);
    
    const actions = document.createElement('div');
    actions.className = 'task-actions';
    
    const editBtn = document.createElement('button');
    editBtn.className = 'action-btn edit-btn';
    editBtn.innerHTML = '✏️'; // Edit icon
    editBtn.setAttribute('aria-label', 'Edit task');
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'action-btn delete-btn';
    deleteBtn.innerHTML = '🗑️'; // Delete icon
    deleteBtn.setAttribute('aria-label', 'Delete task');
    
    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);
    
    header.appendChild(title);
    header.appendChild(actions);
    content.appendChild(header);
    
    if (task.description) {
        const desc = document.createElement('p');
        desc.className = 'task-desc';
        desc.appendChild(document.createTextNode(task.description));
        content.appendChild(desc);
    }
    
    const meta = document.createElement('div');
    meta.className = 'task-meta';
    
    if (task.dueDate) {
        const dateSpan = document.createElement('span');
        dateSpan.innerHTML = `📅 ${task.dueDate}`;
        meta.appendChild(dateSpan);
    }
    
    const priorityBadge = document.createElement('span');
    priorityBadge.className = `badge priority-${task.priority}`;
    priorityBadge.appendChild(document.createTextNode(task.priority));
    meta.appendChild(priorityBadge);
    
    content.appendChild(meta);
    card.appendChild(content);
    
    // Drag and drop listeners on individual card
    card.addEventListener('dragstart', handleDragStart);
    card.addEventListener('dragend', handleDragEnd);
    
    if (prepend && taskList.firstChild) {
        // 4. element.insertBefore() - Inserting at the beginning
        taskList.insertBefore(card, taskList.children[1]); // Insert after empty state
    } else {
        taskList.appendChild(card);
    }
}



function handleTaskListClick(e) {
    const target = e.target;
    
    // Find closest task card
    const card = target.closest('.task-card');
    if (!card) return;
    
    const taskId = card.getAttribute('data-id');
    
    // Handle Delete
    if (target.closest('.delete-btn')) {
        deleteTask(taskId, card);
    }
    
    // Handle Complete/Status Toggle
    else if (target.classList.contains('task-checkbox')) {
        toggleTaskStatus(taskId, card, target.checked);
    }
    
    // Handle Edit
    else if (target.closest('.edit-btn')) {
        enterEditMode(taskId, card);
    }
    
    // Handle Edit Save
    else if (target.classList.contains('save-edit-btn')) {
        saveEdit(taskId, card);
    }
    
    // Handle Edit Cancel
    else if (target.classList.contains('cancel-edit-btn')) {
        renderTasks(); // Re-render to cancel edit
    }
}

function deleteTask(id, cardElement) {
    cardElement.classList.add('deleting');
    
    // Wait for animation to finish
    setTimeout(() => {
        // 5. element.removeChild() - Removing element from DOM
        if (cardElement.parentNode === taskList) {
            taskList.removeChild(cardElement);
        }
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        updateEmptyState();
    }, 300);
}

function toggleTaskStatus(id, cardElement, isCompleted) {
    const status = isCompleted ? 'completed' : 'active';
    
    // Update data array
    const taskIndex = tasks.findIndex(t => t.id === id);
    if (taskIndex !== -1) {
        tasks[taskIndex].status = status;
        saveTasks();
    }
    
    // Update DOM
    cardElement.setAttribute('data-status', status);
    if (isCompleted) {
        cardElement.classList.add('completed');
    } else {
        cardElement.classList.remove('completed');
    }
    
    // Re-render if filtering is active and status changed doesn't match filter
    if (currentFilter !== 'all' && currentFilter !== status) {
        setTimeout(renderTasks, 300); // Slight delay for visual feedback
    }
}

function enterEditMode(id, cardElement) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    // 6. element.cloneNode() - Cloning template for edit form
    const template = document.getElementById('task-edit-template');
    const editForm = template.content.cloneNode(true).querySelector('form');
    
    // Populate form
    editForm.querySelector('.edit-title').value = task.title;
    editForm.querySelector('.edit-desc').value = task.description || '';
    editForm.querySelector('.edit-date').value = task.dueDate || '';
    editForm.querySelector('.edit-priority').value = task.priority;
    
    const contentDiv = cardElement.querySelector('.task-content');
    
    // 7. element.replaceChild() - Replacing view mode with edit mode
    cardElement.replaceChild(editForm, contentDiv);
}

function saveEdit(id, cardElement) {
    const form = cardElement.querySelector('.edit-task-form');
    
    const newTitle = form.querySelector('.edit-title').value.trim();
    if (!newTitle) return; // Basic validation
    
    const taskIndex = tasks.findIndex(t => t.id === id);
    if (taskIndex !== -1) {
        tasks[taskIndex].title = newTitle;
        tasks[taskIndex].description = form.querySelector('.edit-desc').value.trim();
        tasks[taskIndex].dueDate = form.querySelector('.edit-date').value;
        tasks[taskIndex].priority = form.querySelector('.edit-priority').value;
        saveTasks();
    }
    
    renderTasks();
}

// --- Drag and Drop ---
let draggedCard = null;

function handleDragStart(e) {
    draggedCard = this;
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', this.innerHTML);
}

function handleDragEnd(e) {
    this.classList.remove('dragging');
    draggedCard = null;
}

function handleDrop(e) {
    e.preventDefault();
    
    // Update order in array based on DOM
    const currentDOMOrder = Array.from(taskList.querySelectorAll('.task-card')).map(card => card.getAttribute('data-id'));
    
    const newTasksArray = [];
    currentDOMOrder.forEach(id => {
        const task = tasks.find(t => t.id === id);
        if (task) newTasksArray.push(task);
    });
    
    tasks = newTasksArray;
    saveTasks();
}

function handleDragOver(e) {
    e.preventDefault(); // Necessary to allow dropping
    e.dataTransfer.dropEffect = 'move';
    
    const targetCard = e.target.closest('.task-card');
    if (targetCard && targetCard !== draggedCard) {
        const bounding = targetCard.getBoundingClientRect();
        const offset = bounding.y + (bounding.height / 2);
        
        if (e.clientY - offset > 0) {
            targetCard.after(draggedCard);
        } else {
            targetCard.before(draggedCard);
        }
    }
}

// --- Event Setup ---
function setupEventListeners() {
    // 8. addEventListener()
    themeToggleBtn.addEventListener('click', toggleTheme);
    taskForm.addEventListener('submit', handleAddTask);
    
    // Event Delegation for Task List
    taskList.addEventListener('click', handleTaskListClick);
    
    // Drag and drop on container
    taskList.addEventListener('dragover', handleDragOver);
    taskList.addEventListener('drop', handleDrop);
    
    // Filter controls
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.getAttribute('data-filter');
            renderTasks();
        });
    });
    
    // Sort controls
    sortSelect.addEventListener('change', (e) => {
        currentSort = e.target.value;
        renderTasks();
    });
}

// --- DOM Educational Concepts Sections ---
function setupDomConcepts() {
    // 1. Attributes vs Properties
    const demoElement = document.getElementById('attr-prop-element');
    const outputConsole = document.getElementById('attr-prop-output');
    
    const logAttrProp = (msg) => {
        outputConsole.innerHTML += `<div>> ${msg}</div>`;
        outputConsole.scrollTop = outputConsole.scrollHeight;
    };
    
    document.getElementById('btn-set-attr-id').addEventListener('click', () => {
        const newId = 'attr-id-' + Math.floor(Math.random() * 100);
        // Using getAttribute / setAttribute
        demoElement.setAttribute('id', newId);
        logAttrProp(`setAttribute('id', '${newId}') executed. getAttribute('id') is now: ${demoElement.getAttribute('id')}`);
    });
    
    document.getElementById('btn-prop-id').addEventListener('click', () => {
        const newId = 'prop-id-' + Math.floor(Math.random() * 100);
        // Using property
        demoElement.id = newId;
        logAttrProp(`element.id = '${newId}' executed. element.id is now: ${demoElement.id}`);
    });
    
    document.getElementById('btn-set-attr-class').addEventListener('click', () => {
        demoElement.setAttribute('class', 'demo-box custom-class-1');
        logAttrProp(`setAttribute('class', '...') executed. className property is: ${demoElement.className}`);
    });
    
    document.getElementById('btn-prop-classlist').addEventListener('click', () => {
        demoElement.classList.toggle('custom-class-2');
        logAttrProp(`classList.toggle('custom-class-2') executed. Contains? ${demoElement.classList.contains('custom-class-2')}`);
    });
    
    // 2. Event Propagation (Bubbling vs Capturing)
    const outer = document.getElementById('outer');
    const middle = document.getElementById('middle');
    const inner = document.getElementById('inner');
    const propLog = document.getElementById('propagation-log');
    
    const btnBubbling = document.getElementById('btn-mode-bubbling');
    const btnCapturing = document.getElementById('btn-mode-capturing');
    let useCapture = false;
    
    // Handlers
    const propHandler = function(e) {
        // Visual feedback
        this.classList.add('highlight');
        setTimeout(() => this.classList.remove('highlight'), 300);
        
        // Log entry
        const phase = e.eventPhase === 1 ? 'CAPTURING' : e.eventPhase === 2 ? 'TARGET' : 'BUBBLING';
        const msg = `<div class="log-entry" style="border-color: ${window.getComputedStyle(this).borderColor}">
            Event on <strong>${this.id}</strong> (Phase: ${phase})
        </div>`;
        
        if (propLog.querySelector('.log-placeholder')) {
            propLog.innerHTML = '';
        }
        propLog.innerHTML += msg;
        propLog.scrollTop = propLog.scrollHeight;
    };
    
    // Array to hold references to remove them later
    let currentListeners = [];
    
    const applyPropagationListeners = (capture) => {
        // Remove existing listeners
        currentListeners.forEach(listener => {
            listener.element.removeEventListener('click', listener.fn, listener.capture);
        });
        currentListeners = [];
        
        // Add new listeners
        [outer, middle, inner].forEach(el => {
            el.addEventListener('click', propHandler, capture);
            currentListeners.push({ element: el, fn: propHandler, capture: capture });
        });
    };
    
    // Initial setup
    applyPropagationListeners(useCapture);
    
    btnBubbling.addEventListener('click', () => {
        useCapture = false;
        btnBubbling.classList.replace('secondary-btn', 'primary-btn');
        btnCapturing.classList.replace('primary-btn', 'secondary-btn');
        applyPropagationListeners(useCapture);
        propLog.innerHTML = '<div class="log-placeholder">Switched to Bubbling Mode. Click the Inner button.</div>';
    });
    
    btnCapturing.addEventListener('click', () => {
        useCapture = true;
        btnCapturing.classList.replace('secondary-btn', 'primary-btn');
        btnBubbling.classList.replace('primary-btn', 'secondary-btn');
        applyPropagationListeners(useCapture);
        propLog.innerHTML = '<div class="log-placeholder">Switched to Capturing Mode. Click the Inner button.</div>';
    });
    
    document.getElementById('btn-clear-log').addEventListener('click', () => {
        propLog.innerHTML = '<div class="log-placeholder">Log cleared.</div>';
    });

    // 3. Browser Rendering Pipeline
    const pipelineData = {
        'html': { title: '1. HTML Parsing', text: 'The browser receives the HTML document as a stream of bytes. It decodes them into characters, tokenizes them, and builds nodes to construct the DOM Tree.' },
        'dom': { title: '2. DOM Tree Creation', text: 'The Document Object Model (DOM) is a tree representation of the HTML document. It represents the hierarchical relationship of all elements.' },
        'css': { title: '3. CSS Parsing / CSSOM', text: 'Simultaneously, the browser parses CSS (inline, internal, and external) to build the CSS Object Model (CSSOM) tree, which holds styling rules.' },
        'render': { title: '4. Render Tree Construction', text: 'The browser combines the DOM and CSSOM to create the Render Tree. It ONLY includes nodes required to render the page (e.g., hidden elements are excluded).' },
        'layout': { title: '5. Layout (Reflow)', text: 'The browser calculates the exact size and position of each node in the Render Tree relative to the viewport. This is also called Reflow.' },
        'paint': { title: '6. Paint', text: 'The browser converts each node in the Render Tree to actual pixels on the screen, dealing with text, colors, images, borders, and shadows.' },
        'composite': { title: '7. Composite', text: 'If elements are drawn on different layers (e.g., due to z-index, transforms, or opacity), the browser composites these layers together in the correct order.' },
        'screen': { title: '8. Display on Screen', text: 'Finally, the GPU sends the rendered pixels to the screen, and the user sees the styled webpage!' }
    };
    
    const steps = document.querySelectorAll('.pipeline-step');
    const panel = document.getElementById('pipeline-panel');
    
    steps.forEach(step => {
        step.addEventListener('click', function() {
            // Remove active from all
            steps.forEach(s => s.classList.remove('active'));
            // Add active to clicked
            this.classList.add('active');
            
            const stepId = this.getAttribute('data-step');
            const data = pipelineData[stepId];
            
            // Update panel
            panel.innerHTML = `
                <h4>${data.title}</h4>
                <p>${data.text}</p>
            `;
            
            // Animation effect
            panel.style.opacity = '0';
            panel.style.transform = 'translateY(10px)';
            setTimeout(() => {
                panel.style.transition = 'all 0.3s ease';
                panel.style.opacity = '1';
                panel.style.transform = 'translateY(0)';
            }, 50);
        });
    });
}

// Boot up app
document.addEventListener('DOMContentLoaded', init);
