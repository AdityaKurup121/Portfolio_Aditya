document.addEventListener('DOMContentLoaded', function() {
    const contactForm = document.getElementById('contactForm');
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const phoneInput = document.getElementById('phone');
    const addBtn = document.getElementById('addBtn');
    const contactsList = document.getElementById('contacts');
    const searchInput = document.getElementById('search');

    let contacts = JSON.parse(localStorage.getItem('contacts')) || [];
    let editingIndex = -1;

    function renderContacts(filteredContacts = contacts) {
        const isFiltered = filteredContacts.length !== contacts.length;
        contactsList.innerHTML = '';
        filteredContacts.forEach((contact, index) => {
            const li = document.createElement('li');
            li.className = 'contact-item';
            li.draggable = !isFiltered;
            li.innerHTML = `
                <div class="contact-info">
                    <p><strong>Name:</strong> ${contact.name}</p>
                    <p><strong>Email:</strong> ${contact.email}</p>
                    <p><strong>Phone:</strong> ${contact.phone}</p>
                </div>
                <div class="button-group">
                    <button class="edit-btn" data-index="${contacts.indexOf(contact)}">Edit</button>
                    <button class="delete-btn" data-index="${contacts.indexOf(contact)}">Delete</button>
                </div>
            `;
            contactsList.appendChild(li);
        });
    }

    function saveContacts() {
        localStorage.setItem('contacts', JSON.stringify(contacts));
    }

    function validateInputs(name, email, phone) {
        if (!name.trim() || !email.trim() || !phone.trim()) {
            alert('All fields are required!');
            return false;
        }
        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            alert('Please enter a valid email address!');
            return false;
        }
        return true;
    }

    function clearForm() {
        nameInput.value = '';
        emailInput.value = '';
        phoneInput.value = '';
        editingIndex = -1;
        addBtn.textContent = 'Add Contact';
    }

    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const name = nameInput.value;
        const email = emailInput.value;
        const phone = phoneInput.value;

        if (!validateInputs(name, email, phone)) return;

        if (editingIndex === -1) {
            // Add new contact
            contacts.push({ name, email, phone });
        } else {
            // Update existing contact
            contacts[editingIndex] = { name, email, phone };
        }

        saveContacts();
        renderContacts();
        clearForm();
        searchInput.value = '';
    });

    contactsList.addEventListener('click', function(e) {
        if (e.target.classList.contains('delete-btn')) {
            const index = parseInt(e.target.getAttribute('data-index'));
            contacts.splice(index, 1);
            saveContacts();
            renderContacts();
        } else if (e.target.classList.contains('edit-btn')) {
            const index = parseInt(e.target.getAttribute('data-index'));
            const contact = contacts[index];
            nameInput.value = contact.name;
            emailInput.value = contact.email;
            phoneInput.value = contact.phone;
            editingIndex = index;
            addBtn.textContent = 'Update Contact';
        }
    });

    searchInput.addEventListener('input', function() {
        const searchTerm = searchInput.value.toLowerCase();
        const filteredContacts = contacts.filter(contact =>
            contact.name.toLowerCase().includes(searchTerm) ||
            contact.email.toLowerCase().includes(searchTerm)
        );
        renderContacts(filteredContacts);
    });

    function getDragAfterElement(container, y) {
        const draggableElements = [...container.querySelectorAll('.contact-item:not(.dragging)')];
        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            } else {
                return closest;
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }

    contactsList.addEventListener('dragstart', function(e) {
        if (e.target.classList.contains('contact-item') && e.target.draggable) {
            e.target.classList.add('dragging');
            e.dataTransfer.setData('text/plain', Array.from(contactsList.children).indexOf(e.target));
        }
    });

    contactsList.addEventListener('dragend', function(e) {
        if (e.target.classList.contains('contact-item')) {
            e.target.classList.remove('dragging');
        }
    });

    contactsList.addEventListener('dragover', function(e) {
        e.preventDefault();
        const afterElement = getDragAfterElement(contactsList, e.clientY);
        const dragging = document.querySelector('.dragging');
        if (dragging && afterElement == null) {
            contactsList.appendChild(dragging);
        } else if (dragging) {
            contactsList.insertBefore(dragging, afterElement);
        }
    });

    contactsList.addEventListener('drop', function(e) {
        e.preventDefault();
        const dragging = document.querySelector('.dragging');
        if (!dragging) return;
        const draggedIndex = parseInt(e.dataTransfer.getData('text/plain'));
        const droppedIndex = Array.from(contactsList.children).indexOf(dragging);
        if (draggedIndex !== droppedIndex) {
            const [removed] = contacts.splice(draggedIndex, 1);
            contacts.splice(droppedIndex, 0, removed);
            saveContacts();
            renderContacts();
        }
    });

    // Initial render
    renderContacts();
});
