const API_URL = 'http://localhost:3000';
let token = '';
let isSignUpMode = false;
let editingUid = null;

// Show message
function showMessage(elementId, message, isError = false) {
    const messageEl = document.getElementById(elementId);
    messageEl.textContent = message;
    messageEl.className = `message ${isError ? 'error' : 'success'} show`;
    setTimeout(() => {
        messageEl.classList.remove('show');
    }, 3000);
}

// Toggle between Sign In and Sign Up
function toggleAuthMode() {
    isSignUpMode = !isSignUpMode;
    const authButton = document.getElementById('authButton');
    const toggleText = document.getElementById('toggleText');
    
    if (isSignUpMode) {
        authButton.textContent = 'Sign Up';
        toggleText.textContent = 'Already have an account? Sign In';
    } else {
        authButton.textContent = 'Sign In';
        toggleText.textContent = "Don't have an account? Sign Up";
    }
}

// Handle authentication
async function handleAuth() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    if (!username || !password) {
        showMessage('authMessage', 'Please fill in all fields', true);
        return;
    }

    const endpoint = isSignUpMode ? '/signup' : '/signin';
    
    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (response.ok) {
            if (isSignUpMode) {
                showMessage('authMessage', data.message);
                toggleAuthMode();
                document.getElementById('username').value = '';
                document.getElementById('password').value = '';
            } else {
                token = data.token;
                document.getElementById('authContainer').classList.remove('active');
                document.getElementById('todoContainer').classList.add('active');
                fetchTodos();
            }
        } else {
            showMessage('authMessage', data.message, true);
        }
    } catch (error) {
        showMessage('authMessage', 'Error connecting to server', true);
    }
}

// Sign out
function handleSignOut() {
    token = '';
    document.getElementById('todoContainer').classList.remove('active');
    document.getElementById('authContainer').classList.add('active');
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
    document.getElementById('todoList').innerHTML = '';
}

// Fetch todos
async function fetchTodos() {
    try {
        const response = await fetch(`${API_URL}/todos-get`, {
            headers: { 'token': token }
        });
        const data = await response.json();
        renderTodos(data.todos);
    } catch (error) {
        showMessage('todoMessage', 'Error fetching todos', true);
    }
}

// Render todos
function renderTodos(todos) {
    const todoList = document.getElementById('todoList');
    
    if (todos.length === 0) {
        todoList.innerHTML = '<div class="empty-state">No todos yet. Add one above!</div>';
        return;
    }

    todoList.innerHTML = todos.map(item => `
        <li class="todo-item" id="todo-${item.uid}">
            ${editingUid === item.uid ? `
                <div class="edit-container">
                    <input type="text" id="edit-input-${item.uid}" value="${item.todos[0]}">
                    <button class="btn-save" onclick="saveEdit(${item.uid})">Save</button>
                    <button class="btn-cancel" onclick="cancelEdit()">Cancel</button>
                </div>
            ` : `
                <span class="todo-text">${item.todos[0]}</span>
                <div class="todo-actions">
                    <button class="btn-edit" onclick="startEdit(${item.uid}, '${item.todos[0].replace(/'/g, "\\'")}')">Edit</button>
                    <button class="btn-delete" onclick="deleteTodo(${item.uid})">Delete</button>
                </div>
            `}
        </li>
    `).join('');
}

// Add todo
async function addTodo() {
    const newTodoInput = document.getElementById('newTodo');
    const todo = newTodoInput.value.trim();

    if (!todo) {
        showMessage('todoMessage', 'Please enter a todo', true);
        return;
    }

    try {
        const response = await fetch(`${API_URL}/todos-post`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'token': token
            },
            body: JSON.stringify({ todo })
        });

        const data = await response.json();
        showMessage('todoMessage', data.message);
        newTodoInput.value = '';
        fetchTodos();
    } catch (error) {
        showMessage('todoMessage', 'Error adding todo', true);
    }
}

// Start editing
function startEdit(uid, text) {
    editingUid = uid;
    fetchTodos();
}

// Save edit
async function saveEdit(uid) {
    const editInput = document.getElementById(`edit-input-${uid}`);
    const newTodo = editInput.value.trim();

    if (!newTodo) {
        showMessage('todoMessage', 'Todo cannot be empty', true);
        return;
    }

    try {
        const response = await fetch(`${API_URL}/todos-update/${uid}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'token': token
            },
            body: JSON.stringify({ todo: newTodo })
        });

        const data = await response.json();
        showMessage('todoMessage', data.message);
        editingUid = null;
        fetchTodos();
    } catch (error) {
        showMessage('todoMessage', 'Error updating todo', true);
    }
}

// Cancel edit
function cancelEdit() {
    editingUid = null;
    fetchTodos();
}

// Delete todo
async function deleteTodo(uid) {
    if (!confirm('Are you sure you want to delete this todo?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/todos-delete/${uid}`, {
            method: 'DELETE',
            headers: { 'token': token }
        });

        const data = await response.json();
        showMessage('todoMessage', data.message);
        fetchTodos();
    } catch (error) {
        showMessage('todoMessage', 'Error deleting todo', true);
    }
}

// Enter key support
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('password').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleAuth();
    });
    
    document.getElementById('newTodo').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });
});