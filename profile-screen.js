class ProfileScreen extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <style>
        h1 {
          color: var(--primary-color);
        }
        
        button {
            padding: 0.8rem;
            background-color: var(--primary-color);
            color: white;
            border: none;
            border-radius: 8px;
            font-size: 1rem;
            cursor: pointer;
        }
      </style>
      <h1>Member Profile</h1>
      <p>User profile information will be displayed here.</p>
      <button id="logout-btn">Logout</button>
    `;
  }

  connectedCallback() {
    const logoutBtn = this.shadowRoot.querySelector('#logout-btn');
    logoutBtn.addEventListener('click', () => {
        this.dispatchEvent(new CustomEvent('logout', { bubbles: true, composed: true }));
    });
  }
}

customElements.define('profile-screen', ProfileScreen);
