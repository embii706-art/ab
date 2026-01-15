class HomeDashboard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          padding: 1rem;
        }

        h1 {
          color: var(--primary-color);
          font-size: 2rem;
          margin-bottom: 1.5rem;
        }

        .card {
          background: var(--background-color, #fff);
          border-radius: 12px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          padding: 1.5rem;
          margin-bottom: 1.5rem;
        }

        .card h2 {
          color: var(--primary-color);
          margin-top: 0;
          font-size: 1.5rem;
          border-bottom: 2px solid var(--primary-color);
          padding-bottom: 0.5rem;
          margin-bottom: 1rem;
        }

        .announcements ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .announcements li {
          padding: 0.8rem 0;
          border-bottom: 1px solid var(--light-gray, #eee);
        }

        .announcements li:last-child {
          border-bottom: none;
        }

        .quick-links {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
          gap: 1rem;
          text-align: center;
        }

        .quick-links a {
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 1rem;
            background: var(--background-color, #fff);
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.08);
            text-decoration: none;
            color: var(--dark-gray);
            transition: transform 0.2s, box-shadow 0.2s;
        }

        .quick-links a:hover {
            transform: translateY(-5px);
            box-shadow: 0 6px 16px rgba(0,0,0,0.12);
        }

        .quick-links svg {
            width: 40px;
            height: 40px;
            margin-bottom: 0.5rem;
            color: var(--primary-color);
        }

      </style>

      <h1>Home Dashboard</h1>

      <div class="card announcements">
        <h2>Announcements</h2>
        <ul>
          <li>Welcome to the new KARTEJI app!</li>
          <li>The next community meeting will be on Saturday.</li>
          <li>Please update your profile information.</li>
        </ul>
      </div>

      <div class="card">
          <h2>Quick Links</h2>
          <div class="quick-links">
            <a href="#" data-nav="events-btn">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z"/></svg>
              <span>Events</span>
            </a>
            <a href="#" data-nav="community-btn">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>
                <span>Community</span>
            </a>
            <a href="#" data-nav="finance-btn">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z"/></svg>
                <span>Finance</span>
            </a>
            <a href="#" data-nav="profile-btn">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
              <span>Profile</span>
            </a>
          </div>
      </div>
    `;
  }

  connectedCallback() {
    this.shadowRoot.querySelectorAll('.quick-links a').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const navTarget = e.currentTarget.dataset.nav;
        if (navTarget) {
          this.dispatchEvent(new CustomEvent('navigate', { 
            bubbles: true, 
            composed: true, 
            detail: { targetId: navTarget }
          }));
        }
      });
    });
  }
}

customElements.define('home-dashboard', HomeDashboard);
