import { db, auth } from './firebase-config.js';
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-firestore.js";

class CommunityScreen extends HTMLElement {
    constructor() {
        super();
        this.userRole = null;
        this.posts = [];
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: block;
                    padding: 1rem;
                }
                h1 {
                    color: var(--primary-color);
                }
                /* Add other styles from the original component here */
                 .new-post-btn {
                    padding: 0.8rem 1.2rem;
                    background-color: var(--primary-color);
                    color: white;
                    border: none;
                    border-radius: 8px;
                    font-size: 1rem;
                    cursor: pointer;
                    margin-bottom: 1.5rem;
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                }

                .thread-list {
                  display: grid;
                  gap: 1.5rem;
                }

                .thread-card {
                  background: var(--background-color, #fff);
                  border-radius: 12px;
                  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
                  padding: 1.5rem;
                  position: relative;
                }

                .post-actions {
                    position: absolute;
                    top: 0.5rem;
                    right: 0.5rem;
                }
                
                .hidden {
                    display: none;
                }
            </style>

            <h1>Community Board</h1>
            <button id="new-post-btn" class="new-post-btn">New Post</button>

            <div id="post-form-modal" class="hidden">
                <!-- Form for creating/editing posts -->
            </div>

            <div id="thread-list"></div>
        `;
    }

    updateRole(role) {
        this.userRole = role;
        this.render();
    }

    connectedCallback() {
        this.loadPosts();
        this.shadowRoot.querySelector('#new-post-btn').addEventListener('click', () => this.showForm());
    }

    loadPosts() {
        const postsCol = collection(db, 'community');
        onSnapshot(postsCol, (snapshot) => {
            this.posts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            this.render();
        });
    }

    render() {
        const threadList = this.shadowRoot.querySelector('#thread-list');
        threadList.innerHTML = '';

        this.posts.forEach(post => {
            const card = document.createElement('div');
            card.className = 'thread-card';
            card.innerHTML = `
                <h2>${post.title}</h2>
                <div class="thread-meta">Posted by: ${post.authorName || 'Unknown'}</div>
                <p>${post.content}</p>
                ${this.canEdit(post) ? `
                <div class="post-actions">
                    <button class="edit-btn" data-id="${post.id}">Edit</button>
                    <button class="delete-btn" data-id="${post.id}">Delete</button>
                </div>
                ` : ''}
            `;
            threadList.appendChild(card);
        });
        
        this.shadowRoot.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', e => this.showForm(e.target.dataset.id));
        });
        this.shadowRoot.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', e => this.deletePost(e.target.dataset.id));
        });
    }

    canEdit(post) {
        if (!auth.currentUser) return false;
        return this.userRole === 'admin' || post.authorId === auth.currentUser.uid;
    }

    showForm(id = null) {
        const post = this.posts.find(p => p.id === id);
        const modal = this.shadowRoot.querySelector('#post-form-modal');
        modal.innerHTML = `
            <form id="post-form">
                <input type="hidden" name="id" value="${id || ''}">
                <input type="text" name="title" placeholder="Post Title" value="${post?.title || ''}" required>
                <textarea name="content" placeholder="Your post content..." required>${post?.content || ''}</textarea>
                <button type="submit">Save Post</button>
                <button type="button" id="cancel-btn">Cancel</button>
            </form>
        `;
        modal.classList.remove('hidden');

        this.shadowRoot.querySelector('#post-form').addEventListener('submit', e => this.savePost(e));
        this.shadowRoot.querySelector('#cancel-btn').addEventListener('click', () => modal.classList.add('hidden'));
    }

    async savePost(e) {
        e.preventDefault();
        const form = e.target;
        const postData = {
            title: form.title.value,
            content: form.content.value,
            authorId: auth.currentUser.uid,
            authorName: auth.currentUser.displayName || auth.currentUser.email,
            createdAt: serverTimestamp()
        };
        
        const id = form.id.value;
        if (id) {
            await updateDoc(doc(db, 'community', id), postData);
        } else {
            await addDoc(collection(db, 'community'), postData);
        }

        this.shadowRoot.querySelector('#post-form-modal').classList.add('hidden');
    }

    async deletePost(id) {
        if(confirm('Are you sure you want to delete this post?')) {
            await deleteDoc(doc(db, 'community', id));
        }
    }
}

customElements.define('community-screen', CommunityScreen);
