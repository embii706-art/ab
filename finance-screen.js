import { db } from './firebase-config.js';
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-firestore.js";

class FinanceScreen extends HTMLElement {
  constructor() {
    super();
    this.userRole = null;
    this.transactions = [];
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          padding: 1rem;
        }

        .admin-only {
            display: none;
        }

        .hidden {
            display: none;
        }

        /* Add original styles */
        h1 {
          color: var(--primary-color);
          font-size: 2rem;
          margin-bottom: 1.5rem;
        }

        .summary {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 1.5rem;
            margin-bottom: 2rem;
        }

        .summary-card {
            background: var(--background-color, #fff);
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            padding: 1.5rem;
            text-align: center;
        }

        .summary-card h2 {
            color: var(--primary-color);
            margin-top: 0;
            font-size: 1.25rem;
        }

        .summary-card p {
            font-size: 2rem;
            font-weight: bold;
            margin: 0.5rem 0 0;
            color: var(--text-color);
        }

        .transaction-list {
            background: var(--background-color, #fff);
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            padding: 1.5rem;
        }
        
        .transaction-list h2 {
            color: var(--primary-color);
            margin-top: 0;
            font-size: 1.5rem;
            border-bottom: 2px solid var(--primary-color);
            padding-bottom: 0.5rem;
            margin-bottom: 1rem;
        }

        .transaction-list table {
            width: 100%;
            border-collapse: collapse;
        }
        
        .transaction-list th, .transaction-list td {
            padding: 0.8rem;
            text-align: left;
            border-bottom: 1px solid var(--light-gray, #eee);
        }

      </style>

      <div id="finance-content" class="hidden">
        <h1>Finance / Kas</h1>

        <div class="summary">
            <div class="summary-card">
                <h2>Total Income</h2>
                <p id="total-income"></p>
            </div>
            <div class="summary-card">
                <h2>Total Expenses</h2>
                <p id="total-expenses"></p>
            </div>
            <div class="summary-card">
                <h2>Current Balance</h2>
                <p id="current-balance"></p>
            </div>
        </div>

        <div id="admin-controls" class="admin-only">
            <button id="add-transaction-btn">Add Transaction</button>
        </div>
        
        <div id="transaction-form-modal" class="hidden"></div>

        <div class="transaction-list">
            <h2>Recent Transactions</h2>
            <table>
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Description</th>
                        <th>Amount</th>
                        <th class="admin-only">Actions</th>
                    </tr>
                </thead>
                <tbody id="transaction-table-body"></tbody>
            </table>
        </div>
      </div>
      <div id="access-denied" class="hidden">
        <p>You do not have permission to view this page.</p>
      </div>
    `;
  }

  updateRole(role) {
    this.userRole = role;
    if(this.userRole === 'admin'){
        this.shadowRoot.querySelector('#finance-content').classList.remove('hidden');
        this.shadowRoot.querySelector('#access-denied').classList.add('hidden');
        this.render();
    } else {
        this.shadowRoot.querySelector('#finance-content').classList.add('hidden');
        this.shadowRoot.querySelector('#access-denied').classList.remove('hidden');
    }
  }

  connectedCallback() {
    this.loadTransactions();
    this.shadowRoot.querySelector('#add-transaction-btn').addEventListener('click', () => this.showForm());
  }

  loadTransactions() {
    const transCol = collection(db, 'finance');
    onSnapshot(transCol, (snapshot) => {
      this.transactions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      if(this.userRole === 'admin'){
        this.render();
      }
    });
  }

  render() {
    const transactionTableBody = this.shadowRoot.querySelector('#transaction-table-body');
    transactionTableBody.innerHTML = '';

    let totalIncome = 0;
    let totalExpenses = 0;

    this.transactions.forEach(t => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${t.date}</td>
            <td>${t.description}</td>
            <td>${t.type === 'income' ? '+' : '-'} Rp ${t.amount}</td>
            ${this.userRole === 'admin' ? `
            <td class="admin-only">
                <button class="edit-btn" data-id="${t.id}">Edit</button>
                <button class="delete-btn" data-id="${t.id}">Delete</button>
            </td>
            ` : ''}
        `;
        transactionTableBody.appendChild(row);
        
        if(t.type === 'income') totalIncome += t.amount;
        else totalExpenses += t.amount;
    });
    
    this.shadowRoot.querySelector('#total-income').textContent = `Rp ${totalIncome.toLocaleString()}`;
    this.shadowRoot.querySelector('#total-expenses').textContent = `Rp ${totalExpenses.toLocaleString()}`;
    this.shadowRoot.querySelector('#current-balance').textContent = `Rp ${(totalIncome - totalExpenses).toLocaleString()}`;

    if (this.userRole === 'admin') {
      this.shadowRoot.querySelector('#admin-controls').classList.remove('admin-only');
      this.shadowRoot.querySelectorAll('.admin-only').forEach(el => el.style.display = 'table-cell');
    }
    
    this.shadowRoot.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => this.showForm(e.target.dataset.id));
    });
    this.shadowRoot.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => this.deleteTransaction(e.target.dataset.id));
    });
  }
  
  showForm(id = null) {
    const transaction = this.transactions.find(t => t.id === id);
    const modal = this.shadowRoot.querySelector('#transaction-form-modal');
    modal.innerHTML = `
        <form id="transaction-form">
            <input type="hidden" name="id" value="${id || ''}">
            <input type="date" name="date" value="${transaction?.date || ''}" required>
            <input type="text" name="description" placeholder="Description" value="${transaction?.description || ''}" required>
            <input type="number" name="amount" placeholder="Amount" value="${transaction?.amount || ''}" required>
            <select name="type">
                <option value="income" ${transaction?.type === 'income' ? 'selected' : ''}>Income</option>
                <option value="expense" ${transaction?.type === 'expense' ? 'selected' : ''}>Expense</option>
            </select>
            <button type="submit">Save Transaction</button>
            <button type="button" id="cancel-btn">Cancel</button>
        </form>
    `;
    modal.classList.remove('hidden');

    this.shadowRoot.querySelector('#transaction-form').addEventListener('submit', (e) => this.saveTransaction(e));
    this.shadowRoot.querySelector('#cancel-btn').addEventListener('click', () => modal.classList.add('hidden'));
  }

  async saveTransaction(e) {
    e.preventDefault();
    const form = e.target;
    const transactionData = {
        date: form.date.value,
        description: form.description.value,
        amount: parseFloat(form.amount.value),
        type: form.type.value,
    };

    const id = form.id.value;
    if (id) {
        await updateDoc(doc(db, 'finance', id), transactionData);
    } else {
        await addDoc(collection(db, 'finance'), transactionData);
    }

    this.shadowRoot.querySelector('#transaction-form-modal').classList.add('hidden');
  }

  async deleteTransaction(id) {
      if (confirm('Are you sure you want to delete this transaction?')) {
          await deleteDoc(doc(db, 'finance', id));
      }
  }
}

customElements.define('finance-screen', FinanceScreen);
