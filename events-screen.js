import { db, auth } from './firebase-config.js';
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-firestore.js";

class EventsScreen extends HTMLElement {
  constructor() {
    super();
    this.userRole = null;
    this.events = [];
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <style>
        /* Same as before */
        :host {
          display: block;
          padding: 1rem;
        }

        h1 {
          color: var(--primary-color);
          font-size: 2rem;
          margin-bottom: 1.5rem;
        }

        .event-list {
          display: grid;
          gap: 1.5rem;
        }

        .event-card {
          display: flex;
          background: var(--background-color, #fff);
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          overflow: hidden;
          position: relative;
        }

        .event-card img {
          width: 120px;
          height: 120px;
          object-fit: cover;
        }

        .event-details {
          padding: 1rem;
        }

        .event-details h2 {
          color: var(--primary-color);
          margin-top: 0;
          font-size: 1.25rem;
        }

        .event-details p {
          margin: 0.5rem 0 0;
          color: var(--dark-gray);
        }
        
        #admin-controls {
            margin-bottom: 1rem;
        }

        .admin-only {
            display: none;
        }

        .event-actions {
            position: absolute;
            top: 0.5rem;
            right: 0.5rem;
        }

        #event-form-modal {
            /* Basic modal styles */
        }
      </style>

      <h1>Events & Activities</h1>

      <div id="admin-controls" class="admin-only">
        <button id="create-event-btn">Create New Event</button>
      </div>

      <div id="event-list"></div>
      
      <div id="event-form-modal" class="hidden">
        <!-- Form for creating/editing events will be injected here -->
      </div>
    `;
  }

  updateRole(role) {
    this.userRole = role;
    this.render();
  }

  connectedCallback() {
    this.loadEvents();
    this.shadowRoot.querySelector('#create-event-btn').addEventListener('click', () => this.showForm());
  }

  loadEvents() {
    const eventsCol = collection(db, 'events');
    onSnapshot(eventsCol, (snapshot) => {
      this.events = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      this.render();
    });
  }

  render() {
    const eventList = this.shadowRoot.querySelector('#event-list');
    eventList.innerHTML = ''; // Clear existing list
    
    this.events.forEach(event => {
        const card = document.createElement('div');
        card.className = 'event-card';
        card.innerHTML = `
            <img src="${event.imageUrl || 'https://res.cloudinary.com/dbxktcwug/image/upload/v1716925738/event-placeholder-1_uylvaf.jpg'}" alt="Event Image">
            <div class="event-details">
                <h2>${event.title}</h2>
                <p><strong>Date:</strong> ${event.date}</p>
                <p><strong>Time:</strong> ${event.time}</p>
            </div>
            ${this.userRole === 'admin' ? `
            <div class="event-actions admin-only">
                <button class="edit-btn" data-id="${event.id}">Edit</button>
                <button class="delete-btn" data-id="${event.id}">Delete</button>
            </div>
            ` : ''}
        `;
        eventList.appendChild(card);
    });
    
    if (this.userRole === 'admin') {
      this.shadowRoot.querySelector('#admin-controls').classList.remove('admin-only');
      this.shadowRoot.querySelectorAll('.event-actions').forEach(el => el.classList.remove('admin-only'));
    }

    // Add event listeners for edit/delete buttons
    this.shadowRoot.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => this.showForm(e.target.dataset.id));
    });
    this.shadowRoot.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => this.deleteEvent(e.target.dataset.id));
    });
  }
  
  showForm(id = null) {
    const event = this.events.find(e => e.id === id);
    const modal = this.shadowRoot.querySelector('#event-form-modal');
    modal.innerHTML = `
        <form id="event-form">
            <input type="hidden" name="id" value="${id || ''}">
            <input type="text" name="title" placeholder="Event Title" value="${event?.title || ''}" required>
            <input type="date" name="date" value="${event?.date || ''}" required>
            <input type="time" name="time" value="${event?.time || ''}" required>
            <input type="url" name="imageUrl" placeholder="Image URL" value="${event?.imageUrl || ''}">
            <button type="submit">Save Event</button>
            <button type="button" id="cancel-btn">Cancel</button>
        </form>
    `;
    modal.classList.remove('hidden');

    this.shadowRoot.querySelector('#event-form').addEventListener('submit', (e) => this.saveEvent(e));
    this.shadowRoot.querySelector('#cancel-btn').addEventListener('click', () => modal.classList.add('hidden'));
  }

  async saveEvent(e) {
    e.preventDefault();
    const form = e.target;
    const eventData = {
        title: form.title.value,
        date: form.date.value,
        time: form.time.value,
        imageUrl: form.imageUrl.value,
    };

    const id = form.id.value;
    if (id) {
        await updateDoc(doc(db, 'events', id), eventData);
    } else {
        await addDoc(collection(db, 'events'), eventData);
    }

    this.shadowRoot.querySelector('#event-form-modal').classList.add('hidden');
  }

  async deleteEvent(id) {
      if (confirm('Are you sure you want to delete this event?')) {
          await deleteDoc(doc(db, 'events', id));
      }
  }
}

customElements.define('events-screen', EventsScreen);
