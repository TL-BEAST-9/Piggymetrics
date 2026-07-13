import React, { useState, useEffect } from 'react';

const GATEWAY_URL = 'http://localhost:8080';

export default function App() {
  const [username, setUsername] = useState('john_doe');
  const [activeUser, setActiveUser] = useState('john_doe');
  
  // Data states
  const [account, setAccount] = useState({
    username: '',
    email: '',
    savingGoal: 1000,
    incomes: [],
    expenses: [],
    note: ''
  });
  
  const [statistics, setStatistics] = useState({
    username: '',
    totalIncome: 0,
    totalExpense: 0,
    netSavings: 0,
    savingGoal: 1000,
    history: [],
    isFallback: false,
    fallbackReason: ''
  });
  
  const [notifications, setNotifications] = useState([]);
  
  // Health states
  const [status, setStatus] = useState({
    account: false,
    statistics: false,
    notification: false
  });

  // Form states
  const [incTitle, setIncTitle] = useState('');
  const [incAmount, setIncAmount] = useState('');
  const [incCategory, setIncCategory] = useState('Salary');
  
  const [expTitle, setExpTitle] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expCategory, setExpCategory] = useState('Groceries');

  const [savingGoalInput, setSavingGoalInput] = useState('1000');
  const [emailInput, setEmailInput] = useState('');
  const [noteInput, setNoteInput] = useState('');

  // Fetch all data for the active user
  const loadUserData = (user) => {
    fetchAccount(user);
    fetchStatistics(user);
    fetchNotifications(user);
  };

  useEffect(() => {
    loadUserData(activeUser);
  }, [activeUser]);

  // Periodic health check
  useEffect(() => {
    const interval = setInterval(() => {
      checkServicesHealth();
    }, 5000);
    checkServicesHealth();
    return () => clearInterval(interval);
  }, [activeUser]);

  const checkServicesHealth = async () => {
    // We check health by querying lightweight operations or just catching errors
    let accountOk = false;
    let statsOk = false;
    let notifyOk = false;

    try {
      const res = await fetch(`${GATEWAY_URL}/accounts/${activeUser}`);
      if (res.ok) accountOk = true;
    } catch (e) {}

    try {
      const res = await fetch(`${GATEWAY_URL}/statistics/${activeUser}`);
      if (res.ok) statsOk = true;
    } catch (e) {}

    try {
      const res = await fetch(`${GATEWAY_URL}/notifications/${activeUser}`);
      if (res.ok) notifyOk = true;
    } catch (e) {}

    setStatus({
      account: accountOk,
      statistics: statsOk,
      notification: notifyOk
    });
  };

  const fetchAccount = async (user) => {
    try {
      const response = await fetch(`${GATEWAY_URL}/accounts/${user}`);
      if (response.ok) {
        const data = await response.json();
        setAccount(data);
        setSavingGoalInput(data.savingGoal.toString());
        setEmailInput(data.email || '');
        setNoteInput(data.note || '');
      }
    } catch (error) {
      console.error('Error fetching account:', error);
    }
  };

  const fetchStatistics = async (user) => {
    try {
      const response = await fetch(`${GATEWAY_URL}/statistics/${user}`);
      if (response.ok) {
        const data = await response.json();
        setStatistics(data);
      }
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  };

  const fetchNotifications = async (user) => {
    try {
      const response = await fetch(`${GATEWAY_URL}/notifications/${user}`);
      if (response.ok) {
        const data = await response.json();
        setNotifications(data);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const updateAccountOnServer = async (updatedAccount) => {
    try {
      const response = await fetch(`${GATEWAY_URL}/accounts/${activeUser}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updatedAccount)
      });
      if (response.ok) {
        const data = await response.json();
        setAccount(data);
        // Refresh statistics and notifications since they depend on account updates
        setTimeout(() => {
          fetchStatistics(activeUser);
          fetchNotifications(activeUser);
        }, 300);
      }
    } catch (error) {
      console.error('Error updating account:', error);
      alert('Failed to update account on server. Account service might be down.');
    }
  };

  const handleUserChangeSubmit = (e) => {
    e.preventDefault();
    if (username.trim()) {
      setActiveUser(username.trim());
    }
  };

  const handleAddIncome = (e) => {
    e.preventDefault();
    if (!incTitle.trim() || !incAmount) return;
    const newItem = {
      title: incTitle.trim(),
      amount: parseFloat(incAmount),
      category: incCategory
    };
    const updatedIncomes = [...account.incomes, newItem];
    const updatedAccount = { ...account, incomes: updatedIncomes };
    setAccount(updatedAccount);
    updateAccountOnServer(updatedAccount);
    setIncTitle('');
    setIncAmount('');
  };

  const handleDeleteIncome = (indexToDelete) => {
    const updatedIncomes = account.incomes.filter((_, idx) => idx !== indexToDelete);
    const updatedAccount = { ...account, incomes: updatedIncomes };
    setAccount(updatedAccount);
    updateAccountOnServer(updatedAccount);
  };

  const handleAddExpense = (e) => {
    e.preventDefault();
    if (!expTitle.trim() || !expAmount) return;
    const newItem = {
      title: expTitle.trim(),
      amount: parseFloat(expAmount),
      category: expCategory
    };
    const updatedExpenses = [...account.expenses, newItem];
    const updatedAccount = { ...account, expenses: updatedExpenses };
    setAccount(updatedAccount);
    updateAccountOnServer(updatedAccount);
    setExpTitle('');
    setExpAmount('');
  };

  const handleDeleteExpense = (indexToDelete) => {
    const updatedExpenses = account.expenses.filter((_, idx) => idx !== indexToDelete);
    const updatedAccount = { ...account, expenses: updatedExpenses };
    setAccount(updatedAccount);
    updateAccountOnServer(updatedAccount);
  };

  const handleSaveGoalAndEmail = () => {
    const updatedAccount = {
      ...account,
      savingGoal: parseFloat(savingGoalInput) || 0,
      email: emailInput,
      note: noteInput
    };
    updateAccountOnServer(updatedAccount);
  };

  // Calculations
  const totalIncome = account.incomes?.reduce((acc, item) => acc + item.amount, 0) || 0;
  const totalExpense = account.expenses?.reduce((acc, item) => acc + item.amount, 0) || 0;
  const netSavings = totalIncome - totalExpense;
  const savingGoal = account.savingGoal || 0;
  const progressPercent = savingGoal > 0 ? Math.min(100, Math.max(0, (netSavings / savingGoal) * 100)) : 0;

  // Custom SVG Chart Coordinates Calculator
  const renderTrendChart = () => {
    const history = statistics.history || [];
    if (history.length < 2) {
      return (
        <div className="empty-state">
          Need at least 2 historical updates to display savings trend. Add transactions to save history points!
        </div>
      );
    }

    // Limit to last 6 datapoints
    const chartPoints = [...history].sort((a, b) => a.id - b.id).slice(-6);
    const width = 340;
    const height = 150;
    const padding = 20;

    const xStep = (width - padding * 2) / (chartPoints.length - 1);
    
    // Find min and max for scaling Y
    const values = chartPoints.map(p => p.netSavings);
    const maxVal = Math.max(...values, 100);
    const minVal = Math.min(...values, 0);
    const range = maxVal - minVal === 0 ? 100 : maxVal - minVal;

    const points = chartPoints.map((p, idx) => {
      const x = padding + idx * xStep;
      const y = height - padding - ((p.netSavings - minVal) / range) * (height - padding * 2);
      return { x, y, val: p.netSavings, date: p.date };
    });

    const linePath = points.reduce((path, p, idx) => {
      return idx === 0 ? `M ${p.x} ${p.y}` : `${path} L ${p.x} ${p.y}`;
    }, '');

    return (
      <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: 'visible' }}>
        {/* Zero baseline */}
        {minVal < 0 && (
          <line 
            x1={padding} 
            y1={height - padding - ((0 - minVal) / range) * (height - padding * 2)} 
            x2={width - padding} 
            y2={height - padding - ((0 - minVal) / range) * (height - padding * 2)} 
            stroke="rgba(255,255,255,0.1)" 
            strokeDasharray="4 4"
          />
        )}
        
        {/* Connection Line */}
        <path
          d={linePath}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Data points */}
        {points.map((p, idx) => (
          <g key={idx}>
            <circle
              cx={p.x}
              cy={p.y}
              r="5"
              fill="#0b0f19"
              stroke="var(--success)"
              strokeWidth="2.5"
            />
            {/* Tooltip text showing values */}
            <text
              x={p.x}
              y={p.y - 10}
              fill="var(--text-primary)"
              fontSize="9"
              fontWeight="bold"
              textAnchor="middle"
            >
              ${p.val.toFixed(0)}
            </text>
          </g>
        ))}
      </svg>
    );
  };

  return (
    <div className="app-container">
      {/* HEADER SECTION */}
      <header>
        <div className="logo-section">
          <span className="logo-icon">🐷</span>
          <div className="logo-text">
            <h1>PiggyMetrics</h1>
            <p>Personal Finance Microservices Dashboard</p>
          </div>
        </div>

        {/* Microservices Health Checklist */}
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div className="status-pill">
            <span className={`status-dot ${status.account ? 'status-online' : 'status-offline'}`}></span>
            Account Service
          </div>
          <div className="status-pill">
            <span className={`status-dot ${status.statistics ? 'status-online' : 'status-offline'}`}></span>
            Stats Service
          </div>
          <div className="status-pill">
            <span className={`status-dot ${status.notification ? 'status-online' : 'status-offline'}`}></span>
            Notify Service
          </div>
        </div>

        <form onSubmit={handleUserChangeSubmit} className="user-selector">
          <input
            type="text"
            className="user-input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username..."
          />
          <button type="submit" className="btn-primary">Load Account</button>
        </form>
      </header>

      {/* DASHBOARD GRID */}
      <div className="dashboard-grid">
        
        {/* LEFT COLUMN: MANAGERS & CRUD */}
        <div className="main-column">
          
          {/* NET WORTH SUMMARY PANEL */}
          <div className="panel">
            <div className="panel-header">
              <h2>📊 Summary for {activeUser}</h2>
              <button className="btn-icon" onClick={() => loadUserData(activeUser)} title="Refresh data">🔄</button>
            </div>
            
            <div className="metrics-row">
              <div className="metric-card balance">
                <span className="metric-title">Net Savings</span>
                <span className="metric-value" style={{ color: netSavings >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                  ${netSavings.toFixed(2)}
                </span>
              </div>
              <div className="metric-card income">
                <span className="metric-title">Total Income</span>
                <span className="metric-value" style={{ color: 'var(--success)' }}>
                  ${totalIncome.toFixed(2)}
                </span>
              </div>
              <div className="metric-card expense">
                <span className="metric-title">Total Expense</span>
                <span className="metric-value" style={{ color: 'var(--danger)' }}>
                  ${totalExpense.toFixed(2)}
                </span>
              </div>
              <div className="metric-card goal">
                <span className="metric-title">Savings Goal</span>
                <span className="metric-value" style={{ color: 'var(--warning)' }}>
                  ${savingGoal.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Savings Goal Progress */}
            <div className="progress-bar-container" style={{ marginTop: '1.5rem' }}>
              <div className="progress-stats">
                <span>Savings Progress: {progressPercent.toFixed(0)}%</span>
                <span>Goal: ${savingGoal}</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${progressPercent}%` }}></div>
              </div>
            </div>
          </div>

          {/* INCOME MANAGER */}
          <div className="panel">
            <div className="panel-header">
              <h2>💰 Income Streams</h2>
            </div>
            <form onSubmit={handleAddIncome} className="item-form-row">
              <input
                type="text"
                placeholder="Description (e.g. Salary, Dividend)"
                className="form-input"
                value={incTitle}
                onChange={(e) => setIncTitle(e.target.value)}
                required
              />
              <input
                type="number"
                placeholder="Amount"
                className="form-input"
                value={incAmount}
                onChange={(e) => setIncAmount(e.target.value)}
                required
              />
              <select
                className="form-input"
                value={incCategory}
                onChange={(e) => setIncCategory(e.target.value)}
              >
                <option value="Salary">Salary</option>
                <option value="Investments">Investments</option>
                <option value="Side Hustle">Side Hustle</option>
                <option value="Gifts">Gifts</option>
              </select>
              <button type="submit" className="btn-primary">Add</button>
            </form>

            <div className="items-list">
              {account.incomes?.length === 0 ? (
                <div className="empty-state">No incomes registered yet. Add one above!</div>
              ) : (
                account.incomes?.map((item, idx) => (
                  <div key={idx} className="item-row">
                    <div className="item-info">
                      <span className="item-title">{item.title}</span>
                      <span className="item-category">{item.category}</span>
                    </div>
                    <div className="item-amount-action">
                      <span className="amount-income">+${item.amount.toFixed(2)}</span>
                      <button className="btn-icon btn-danger" onClick={() => handleDeleteIncome(idx)}>🗑️</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* EXPENSE MANAGER */}
          <div className="panel">
            <div className="panel-header">
              <h2>💸 Expense Logs</h2>
            </div>
            <form onSubmit={handleAddExpense} className="item-form-row">
              <input
                type="text"
                placeholder="Description (e.g. Rent, Grocery)"
                className="form-input"
                value={expTitle}
                onChange={(e) => setExpTitle(e.target.value)}
                required
              />
              <input
                type="number"
                placeholder="Amount"
                className="form-input"
                value={expAmount}
                onChange={(e) => setExpAmount(e.target.value)}
                required
              />
              <select
                className="form-input"
                value={expCategory}
                onChange={(e) => setExpCategory(e.target.value)}
              >
                <option value="Rent">Rent</option>
                <option value="Groceries">Groceries</option>
                <option value="Utilities">Utilities</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Transport">Transport</option>
              </select>
              <button type="submit" className="btn-primary">Add</button>
            </form>

            <div className="items-list">
              {account.expenses?.length === 0 ? (
                <div className="empty-state">No expenses logged. Great job keeping spending low!</div>
              ) : (
                account.expenses?.map((item, idx) => (
                  <div key={idx} className="item-row">
                    <div className="item-info">
                      <span className="item-title">{item.title}</span>
                      <span className="item-category">{item.category}</span>
                    </div>
                    <div className="item-amount-action">
                      <span className="amount-expense">-${item.amount.toFixed(2)}</span>
                      <button className="btn-icon btn-danger" onClick={() => handleDeleteExpense(idx)}>🗑️</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: GRAPHS & NOTIFICATIONS */}
        <div className="side-column">
          
          {/* STATISTICS CHART PANEL */}
          <div className="panel">
            <div className="panel-header">
              <h2>📈 Net Savings Trend</h2>
            </div>
            <div className="chart-container">
              {renderTrendChart()}
            </div>
            {/* If statistics service loaded in fallback mode */}
            {statistics.isFallback && (
              <div className="chart-fallback-warning">
                <span className="title">⚠️ Resilience4j Fallback Active</span>
                <span>{statistics.fallbackReason}</span>
              </div>
            )}
          </div>

          {/* NOTIFICATION ALERTS LOGS */}
          <div className="panel">
            <div className="panel-header">
              <h2>🔔 System Alerts</h2>
            </div>
            <div className="notifications-list">
              {notifications.length === 0 ? (
                <div className="empty-state">No alerts. Your budget looks stable!</div>
              ) : (
                notifications.map((note, idx) => {
                  let alertClass = '';
                  if (note.message.toLowerCase().includes('warning')) alertClass = 'warning';
                  else if (note.message.toLowerCase().includes('alert')) alertClass = 'alert';
                  return (
                    <div key={idx} className={`notification-item ${alertClass}`}>
                      <span className="notification-message">{note.message}</span>
                      <span className="notification-time">{new Date(note.timestamp).toLocaleTimeString()}</span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* ACCOUNT PROFILE SETTINGS */}
          <div className="panel">
            <div className="panel-header">
              <h2>⚙️ Account Settings</h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <div>
                <label className="metric-title" style={{ fontSize: '0.75rem' }}>Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  style={{ marginTop: '0.3rem' }}
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="name@domain.com"
                />
              </div>
              <div>
                <label className="metric-title" style={{ fontSize: '0.75rem' }}>Savings Target Goal ($)</label>
                <input
                  type="number"
                  className="form-input"
                  style={{ marginTop: '0.3rem' }}
                  value={savingGoalInput}
                  onChange={(e) => setSavingGoalInput(e.target.value)}
                />
              </div>
              <div>
                <label className="metric-title" style={{ fontSize: '0.75rem' }}>Notes / Financial Advice Memo</label>
                <textarea
                  className="note-textarea"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="E.g., Try to save more on entertainment next month..."
                ></textarea>
              </div>
              <button 
                type="button" 
                className="btn-primary" 
                onClick={handleSaveGoalAndEmail}
                style={{ width: '100%', marginTop: '0.5rem' }}
              >
                Save Settings
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
