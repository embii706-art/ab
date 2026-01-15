import { auth, db } from './firebase-config.js';
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-firestore.js";

class AppShell extends HTMLElement {
  constructor() {
    super();
    this.userRole = null;
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          height: 100vh;
          width: 100vw;
          overflow: hidden;
        }

        main {
          height: calc(100% - 60px);
          overflow-y: auto;
          padding: 1rem;
        }

        nav {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          height: 60px;
          background-color: var(--background-color, #fff);
          display: flex;
          justify-content: space-around;
          align-items: center;
          box-shadow: 0 -2px 5px rgba(0,0,0,0.1);
          z-index: 1000;
        }

        nav button {
          background: none;
          border: none;
          color: var(--dark-gray, #a9a9a9);
          display: flex;
          flex-direction: column;
          align-items: center;
          font-size: 12px;
          cursor: pointer;
        }

        nav button.active {
          color: var(--primary-color, #0A2463);
        }
        
        nav button svg {
            width: 24px;
            height: 24px;
            margin-bottom: 4px;
        }

        .screen {
            display: none;
        }

        .screen.active {
            display: block;
        }

        #login-screen-wrapper {
            height: 100%;
        }
        
        .hidden {
            display: none !important;
        }

      </style>
      
      <main id="content">
        <div id="login-screen-wrapper">
            <login-screen></login-screen>
        </div>
        <div id="main-app" class="hidden">
            <home-dashboard class="screen active"></home-dashboard>
            <events-screen class="screen"></events-screen>
            <community-screen class="screen"></community-screen>
            <finance-screen class="screen"></finance-screen>
            <profile-screen class="screen"></profile-screen>
        </div>
      </main>

      <nav id="nav" class="hidden">
        <button id="home-btn" class="active">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
            Home
        </button>
        <button id="events-btn">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M17 12h-5v5h5v-5zM16 1v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2h-1V1h-2zm3 18H5V8h14v11z"/></svg>
            Events
        </button>
        <button id="community-btn">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/></svg>
            Community
        </button>
        <button id="finance-btn">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z"/></svg>
            Finance
        </button>
        <button id="profile-btn">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
            Profile
        </button>
      </nav>
    `;
  }

  connectedCallback() {
    this.content = this.shadowRoot.querySelector('#content');
    this.loginScreenWrapper = this.shadowRoot.querySelector('#login-screen-wrapper');
    this.mainApp = this.shadowRoot.querySelector('#main-app');
    this.nav = this.shadowRoot.querySelector('#nav');

    onAuthStateChanged(auth, async (user) => {
        if (user) {
            await this.fetchUserRole(user.uid);
            this.loginScreenWrapper.classList.add('hidden');
            this.mainApp.classList.remove('hidden');
            this.nav.classList.remove('hidden');
            this.updateComponentRoles();
        } else {
            this.userRole = null;
            this.loginScreenWrapper.classList.remove('hidden');
            this.mainApp.classList.add('hidden');
            this.nav.classList.add('hidden');
        }
    });

    this.nav.addEventListener('click', (e) => {
        const target = e.target.closest('button');
        if (!target) return;

        this.handleNav(target.id);
    });

    this.shadowRoot.addEventListener('navigate', (e) => {
        this.handleNav(e.detail.targetId);
    });
    
    const profileScreen = this.shadowRoot.querySelector('profile-screen');
    profileScreen.addEventListener('logout', () => {
        signOut(auth);
    });
  }

  async fetchUserRole(uid) {
    const userDocRef = doc(db, 'users', uid);
    const userDoc = await getDoc(userDocRef);
    if (userDoc.exists() && userDoc.data().role) {
        this.userRole = userDoc.data().role;
    } else {
        this.userRole = 'member'; // Default role
    }
  }

  updateComponentRoles() {
      const screens = this.shadowRoot.querySelectorAll('.screen');
      screens.forEach(screen => {
          if(screen.updateRole) {
              screen.updateRole(this.userRole);
          }
      });
  }

  handleNav(targetId) {
    this.shadowRoot.querySelectorAll('nav button').forEach(btn => btn.classList.remove('active'));
    this.shadowRoot.querySelector(`#${targetId}`).classList.add('active');

    this.shadowRoot.querySelectorAll('.screen').forEach(screen => screen.classList.remove('active'));

    let screenName = targetId.replace('-btn', '');
    if(screenName === 'home') screenName = 'home-dashboard';
    else if(screenName === 'events') screenName = 'events-screen';
    else if(screenName === 'community') screenName = 'community-screen';
    else if(screenName === 'finance') screenName = 'finance-screen';
    else if(screenName === 'profile') screenName = 'profile-screen';

    const activeScreen = this.shadowRoot.querySelector(`${screenName}`);
    activeScreen.classList.add('active');
    if(activeScreen.updateRole) {
        activeScreen.updateRole(this.userRole);
    }
  }
}

customElements.define('app-shell', AppShell);
