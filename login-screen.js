import { auth } from './firebase-config.js';
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-auth.js";

class LoginScreen extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <style>
        :host {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100%;
        }

        img {
            width: 150px;
            margin-bottom: 2rem;
        }

        form {
            display: flex;
            flex-direction: column;
            gap: 1rem;
            width: 80%;
            max-width: 400px;
        }

        input {
            padding: 0.8rem;
            border: 1px solid var(--dark-gray);
            border-radius: 8px;
            font-size: 1rem;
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

      <img src="assets/logo.png" alt="KARTEJI Logo">
      <form id="login-form">
        <input type="email" id="email" placeholder="Email" required>
        <input type="password" id="password" placeholder="Password" required>
        <button type="submit">Login</button>
      </form>
    `;
  }

  connectedCallback() {
    const loginForm = this.shadowRoot.querySelector('#login-form');
    const emailInput = this.shadowRoot.querySelector('#email');
    const passwordInput = this.shadowRoot.querySelector('#password');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            await signInWithEmailAndPassword(auth, emailInput.value, passwordInput.value);
            // The onAuthStateChanged listener in app-shell will handle the UI update
        } catch (error) {
            alert("Error logging in: " + error.message);
        }
    });
  }
}

customElements.define('login-screen', LoginScreen);
