import React, { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, Users, Settings, LogOut, Menu, X, RefreshCw, Clock, CheckCircle } from 'lucide-react';
import axios from 'axios';
import './styles.css';

const API_URL = 'https://sharedpaid-backend.onrender.com/api';

axios.defaults.baseURL = API_URL;

const setAuthToken = (token) => {
  if (token) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    localStorage.setItem('token', token);
  } else {
    delete axios.defaults.headers.common['Authorization'];
    localStorage.removeItem('token');
  }
};

const App = () => {
  const [currentView, setCurrentView] = useState('landing');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [investments, setInvestments] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminInvestments, setAdminInvestments] = useState([]);
  const [adminTransactions, setAdminTransactions] = useState([]);
  const [adminStats, setAdminStats] = useState({});
  
  const [calculatorAmount, setCalculatorAmount] = useState(50);
  const [calculatorPlan, setCalculatorPlan] = useState('gold');
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);

  const plans = {
    gold: { name: 'Gold', min: 50, roi: 30, color: 'gold' },
    silver: { name: 'Silver', min: 100, roi: 50, color: 'silver' },
    platinum: { name: 'Platinum', min: 200, roi: 90, color: 'platinum' }
  };

  const testimonials = [
    { name: 'Chukwuemeka Okonkwo', location: 'Lagos, Nigeria', text: 'Best investment platform I have used. The returns are consistent and withdrawals are instant!', rating: 5 },
    { name: 'Amina Hassan', location: 'Abuja, Nigeria', text: 'Started with $50 and now I am making great passive income. Highly recommended!', rating: 5 },
    { name: 'Oluwaseun Adebayo', location: 'Ibadan, Nigeria', text: 'Professional platform with excellent customer support. My investment has grown significantly.', rating: 5 },
    { name: 'Fatima Ibrahim', location: 'Kano, Nigeria', text: 'Transparent and reliable. I have been investing for 6 months and very satisfied with the results.', rating: 5 },
    { name: 'Tunde Williams', location: 'Port Harcourt, Nigeria', text: 'The daily increments are real and the withdrawal process is seamless. Great platform!', rating: 5 },
    { name: 'Blessing Nwosu', location: 'Enugu, Nigeria', text: 'Finally found a trustworthy investment platform. The Platinum plan returns are amazing!', rating: 5 }
  ];

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setAuthToken(token);
      fetchCurrentUser();
    }
  }, []);

  const fetchCurrentUser = async () => {
    try {
      const response = await axios.get('/auth/me');
      setUser(response.data.user);
      if (response.data.user.isAdmin) {
        setCurrentView('adminDashboard');
      } else {
        setCurrentView('userDashboard');
      }
    } catch (error) {
      setAuthToken(null);
    }
  };

  const fetchUserData = async () => {
    try {
      const [invRes, txRes] = await Promise.all([
        axios.get('/investments'),
        axios.get('/transactions')
      ]);
      setInvestments(invRes.data.investments);
      setTransactions(txRes.data.transactions);
    } catch (error) {
      console.error('Fetch user data error:', error);
    }
  };

  const fetchAdminData = async () => {
    try {
      const [usersRes, invRes, txRes, statsRes] = await Promise.all([
        axios.get('/admin/users'),
        axios.get('/admin/investments'),
        axios.get('/admin/transactions'),
        axios.get('/admin/stats')
      ]);
      setAdminUsers(usersRes.data.users);
      setAdminInvestments(invRes.data.investments);
      setAdminTransactions(txRes.data.transactions);
      setAdminStats(statsRes.data);
    } catch (error) {
      console.error('Fetch admin data error:', error);
    }
  };

  useEffect(() => {
    if (currentView === 'userDashboard' && user && !user.isAdmin) {
      fetchUserData();
    } else if (currentView === 'adminDashboard' && user?.isAdmin) {
      fetchAdminData();
    }
  }, [currentView, user]);

  const calculateReturn = (amount, plan) => {
    const roi = plans[plan].roi / 100;
    const dailyReturn = (amount * roi) / 30;
    const totalReturn = amount + (amount * roi);
    return { dailyReturn, totalReturn };
  };

  const showMessage = (message, isError = false) => {
    if (isError) {
      setError(message);
      setTimeout(() => setError(''), 5000);
    } else {
      setSuccess(message);
      setTimeout(() => setSuccess(''), 5000);
    }
  };

  const handleRegister = async (formData) => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.post('/auth/register', formData);
      setAuthToken(response.data.token);
      setUser(response.data.user);
      showMessage('Registration successful!');
      setCurrentView('userDashboard');
    } catch (error) {
      showMessage(error.response?.data?.error || 'Registration failed', true);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (email, password) => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.post('/auth/login', { email, password });
      setAuthToken(response.data.token);
      setUser(response.data.user);
      showMessage('Login successful!');
      
      if (response.data.user.isAdmin) {
        setCurrentView('adminDashboard');
      } else {
        setCurrentView('userDashboard');
      }
    } catch (error) {
      showMessage(error.response?.data?.error || 'Login failed', true);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setAuthToken(null);
    setUser(null);
    setCurrentView('landing');
    showMessage('Logged out successfully');
  };

  const LandingPage = () => (
    <div className="gradient-bg">
      <nav className="navbar">
        <div className="navbar-container">
          <div className="navbar-content">
            <div className="navbar-brand">
              <TrendingUp color="#EAB308" size={32} />
              <span className="brand-text">SharedPaid</span>
            </div>
            <div className="navbar-links">
              <a href="#home" className="nav-link">Home</a>
              <a href="#plans" className="nav-link">Plans</a>
              <a href="#calculator" className="nav-link">Calculator</a>
              <a href="#testimonials" className="nav-link">Testimonials</a>
              <button onClick={() => setCurrentView('login')} className="btn btn-primary">
                Login
              </button>
            </div>
          </div>
        </div>
      </nav>

      <section id="home" className="section text-center">
        <div className="container">
          <h1 className="hero-title">
            Grow Your Wealth with <span className="highlight">Crypto Investments</span>
          </h1>
          <p className="section-subtitle">
            Start investing from just $50 and earn up to 90% ROI in 30 days. Secure, transparent, and profitable.
          </p>
          <button onClick={() => setCurrentView('register')} className="btn btn-primary btn-large">
            Start Investing Now
          </button>
          <div className="grid grid-3 mt-4">
            <div className="card-small">
              <div className="text-4xl font-bold text-yellow mb-2">$50</div>
              <div className="text-white">Minimum Investment</div>
            </div>
            <div className="card-small">
              <div className="text-4xl font-bold text-yellow mb-2">90%</div>
              <div className="text-white">Maximum ROI</div>
            </div>
            <div className="card-small">
              <div className="text-4xl font-bold text-yellow mb-2">30</div>
              <div className="text-white">Days Maturity</div>
            </div>
          </div>
        </div>
      </section>

      <section id="plans" className="section section-dark">
        <div className="container">
          <h2 className="section-title">Investment Plans</h2>
          <div className="grid grid-3">
            {Object.entries(plans).map(([key, plan]) => (
              <div key={key} className="card text-center">
                <div className={`plan-icon plan-icon-${plan.color}`}>
                  <DollarSign color="#fff" size={32} />
                </div>
                <h3 className="plan-title">{plan.name}</h3>
                <div className="mb-3">
                  <div className="plan-roi">{plan.roi}%</div>
                  <div className="text-gray">ROI in 30 Days</div>
                </div>
                <div className="mb-3">
                  <div className="plan-details">
                    <span>Minimum:</span>
                    <span className="plan-details-value">${plan.min}</span>
                  </div>
                  <div className="plan-details">
                    <span>Maturity:</span>
                    <span className="plan-details-value">30 Days</span>
                  </div>
                  <div className="plan-details">
                    <span>Daily Returns:</span>
                    <span className="plan-details-value">Yes</span>
                  </div>
                </div>
                <button onClick={() => setCurrentView('register')} className="btn btn-primary btn-full">
                  Choose Plan
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="calculator" className="section">
        <div className="container-small">
          <div className="card">
            <h2 className="text-4xl font-bold text-center text-white mb-4">Earnings Calculator</h2>
            <div className="form-stack">
              <div>
                <label className="label">Investment Amount ($)</label>
                <input
                  type="number"
                  value={calculatorAmount}
                  onChange={(e) => setCalculatorAmount(Number(e.target.value))}
                  min={50}
                  className="input"
                />
              </div>
              <div>
                <label className="label">Select Plan</label>
                <select
                  value={calculatorPlan}
                  onChange={(e) => setCalculatorPlan(e.target.value)}
                  className="select"
                >
                  <option value="gold">Gold - 30% ROI</option>
                  <option value="silver">Silver - 50% ROI</option>
                  <option value="platinum">Platinum - 90% ROI</option>
                </select>
              </div>
              {calculatorAmount >= plans[calculatorPlan].min && (
                <div className="calculator-result">
                  <div className="calculator-item">
                    <span className="text-white">Daily Return:</span>
                    <span className="text-yellow font-bold text-xl">
                      ${calculateReturn(calculatorAmount, calculatorPlan).dailyReturn.toFixed(2)}
                    </span>
                  </div>
                  <div className="calculator-item">
                    <span className="text-white">Total After 30 Days:</span>
                    <span className="text-yellow font-bold text-2xl">
                      ${calculateReturn(calculatorAmount, calculatorPlan).totalReturn.toFixed(2)}
                    </span>
                  </div>
                  <div className="calculator-item">
                    <span className="text-white">Total Profit:</span>
                    <span className="text-green font-bold text-xl">
                      ${(calculateReturn(calculatorAmount, calculatorPlan).totalReturn - calculatorAmount).toFixed(2)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section id="testimonials" className="section section-dark">
        <div className="container">
          <h2 className="section-title">What Our Investors Say</h2>
          <div className="grid grid-3">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="card">
                <div className="testimonial-header">
                  <div className="testimonial-avatar">
                    {testimonial.name.charAt(0)}
                  </div>
                  <div className="testimonial-info">
                    <div className="testimonial-name">{testimonial.name}</div>
                    <div className="testimonial-location">{testimonial.location}</div>
                  </div>
                </div>
                <div className="testimonial-rating">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <span key={i} className="star">★</span>
                  ))}
                </div>
                <p className="testimonial-text">{testimonial.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="container">
          <p className="footer-text">&copy; 2025 SharedPaid. All rights reserved.</p>
          <div className="footer-links">
            <a href="#" className="footer-link">Terms of Service</a>
            <a href="#" className="footer-link">Privacy Policy</a>
            <a href="#" className="footer-link">Contact Us: +2340919971240</a>
          </div>
        </div>
      </footer>
    </div>
  );

  const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = (e) => {
      e.preventDefault();
      handleLogin(email, password);
    };

    return (
      <div className="gradient-bg auth-container">
        <div className="card auth-card">
          <div className="auth-icon">
            <TrendingUp color="#EAB308" size={48} />
          </div>
          <h2 className="auth-title">Login</h2>
          
          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-stack">
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input"
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input"
                required
              />
              <button 
                type="submit" 
                disabled={loading}
                className="btn btn-primary btn-full"
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </div>
          </form>

          <div className="auth-footer">
            <span className="text-gray">Don't have an account? </span>
            <button onClick={() => setCurrentView('register')} className="btn-link">
              Register
            </button>
          </div>
          <div className="auth-footer">
            <button onClick={() => setCurrentView('landing')} className="btn-text">
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  };

  const RegisterPage = () => {
    const [formData, setFormData] = useState({
      name: '',
      email: '',
      password: '',
      confirmPassword: ''
    });

    const handleSubmit = (e) => {
      e.preventDefault();
      if (formData.password !== formData.confirmPassword) {
        showMessage('Passwords do not match', true);
        return;
      }
      handleRegister(formData);
    };

    return (
      <div className="gradient-bg auth-container">
        <div className="card auth-card">
          <div className="auth-icon">
            <TrendingUp color="#EAB308" size={48} />
          </div>
          <h2 className="auth-title">Create Account</h2>
          
          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit}>
            <div className="form-stack">
              <input
                type="text"
                placeholder="Full Name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="input"
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="input"
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                className="input"
                required
              />
              <input
                type="password"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                className="input"
                required
              />
              <button 
                type="submit" 
                disabled={loading}
                className="btn btn-primary btn-full"
              >
                {loading ? 'Creating Account...' : 'Register'}
              </button>
            </div>
          </form>

          <div className="auth-footer">
            <span className="text-gray">Already have an account? </span>
            <button onClick={() => setCurrentView('login')} className="btn-link">
              Login
            </button>
          </div>
          <div className="auth-footer">
            <button onClick={() => setCurrentView('landing')} className="btn-text">
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  };

  const UserDashboard = () => {
    const [depositAmount, setDepositAmount] = useState('');
    const [selectedPlan, setSelectedPlan] = useState('gold');
    const [withdrawAmount, setWithdrawAmount] = useState('');
    const [walletAddress, setWalletAddress] = useState(user?.walletAddress || '');

    const activeInvestment = investments.find(inv => inv.status === 'active');
    const currentBalance = user?.balance || 0;

    const handleDeposit = async () => {
      if (!depositAmount || Number(depositAmount) < plans[selectedPlan].min) {
        showMessage(`Minimum investment for ${plans[selectedPlan].name} plan is $${plans[selectedPlan].min}`, true);
        return;
      }

      setLoading(true);
      try {
        const response = await axios.post('/investments/create', {
          plan: selectedPlan,
          amount: Number(depositAmount)
        });

        if (response.data.invoiceUrl) {
          // Create a link element and click it to ensure it works in all browsers
          const link = document.createElement('a');
          link.href = response.data.invoiceUrl;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          
          showMessage('Payment page opened in a new tab. Complete the payment to activate your investment.');
          setShowDepositModal(false);
          setDepositAmount('');
          // Refresh user data after a few seconds
          setTimeout(() => {
            fetchUserData();
            fetchCurrentUser();
          }, 2000);
        } else {
          showMessage('Payment URL not received. Please try again.', true);
        }
      } catch (error) {
        showMessage(error.response?.data?.error || 'Failed to create investment', true);
      } finally {
        setLoading(false);
      }
    };

    const handleWithdraw = async () => {
      if (!walletAddress) {
        showMessage('Please enter your wallet address', true);
        return;
      }

      if (Number(withdrawAmount) < 10) {
        showMessage('Minimum withdrawal amount is $10', true);
        return;
      }

      if (Number(withdrawAmount) > currentBalance) {
        showMessage('Insufficient balance', true);
        return;
      }

      setLoading(true);
      try {
        await axios.post('/transactions/withdraw', {
          amount: Number(withdrawAmount),
          walletAddress
        });

        showMessage('Withdrawal request submitted successfully!');
        setShowWithdrawModal(false);
        setWithdrawAmount('');
        fetchUserData();
        fetchCurrentUser();
      } catch (error) {
        showMessage(error.response?.data?.error || 'Failed to process withdrawal', true);
      } finally {
        setLoading(false);
      }
    };

    return (
      <div className="gradient-bg">
        <nav className="navbar">
          <div className="navbar-container">
            <div className="navbar-content">
              <div className="navbar-brand">
                <TrendingUp color="#EAB308" size={32} />
                <span className="brand-text">User Dashboard</span>
              </div>
              <button onClick={handleLogout} className="btn btn-primary flex items-center gap-1">
                <LogOut size={20} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </nav>

        <div className="container section">
          {success && (
            <div className="alert alert-success">
              <CheckCircle size={20} />
              {success}
            </div>
          )}

          <div className="dashboard-header">
            <h1 className="dashboard-title">Welcome, {user?.name}!</h1>
            <p className="dashboard-subtitle">Manage your investments and track your earnings</p>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Total Balance</div>
              <div className="stat-value">${currentBalance.toFixed(2)}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total Deposited</div>
              <div className="stat-value stat-value-yellow">${(user?.totalDeposited || 0).toFixed(2)}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total Withdrawn</div>
              <div className="stat-value stat-value-green">${(user?.totalWithdrawn || 0).toFixed(2)}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Active Investments</div>
              <div className="stat-value">{investments.filter(i => i.status === 'active').length}</div>
            </div>
          </div>

          {activeInvestment && (
            <div className="card mb-4">
              <h2 className="text-2xl font-bold text-white mb-3">Active Investment</h2>
              <div className="investment-grid">
                <div className="investment-details">
                  <div className="investment-item">
                    <span className="investment-label">Plan:</span>
                    <span className="investment-value" style={{textTransform: 'capitalize'}}>{activeInvestment.plan}</span>
                  </div>
                  <div className="investment-item">
                    <span className="investment-label">Initial Amount:</span>
                    <span className="investment-value">${activeInvestment.initialAmount}</span>
                  </div>
                  <div className="investment-item">
                    <span className="investment-label">Current Value:</span>
                    <span className="investment-value-yellow">${activeInvestment.amount.toFixed(2)}</span>
                  </div>
                  <div className="investment-item">
                    <span className="investment-label">Daily Return:</span>
                    <span className="investment-value-green">${activeInvestment.dailyReturn.toFixed(2)}</span>
                  </div>
                </div>
                <div className="investment-details">
                  <div className="investment-item">
                    <span className="investment-label">Days Elapsed:</span>
                    <span className="investment-value">{activeInvestment.daysElapsed} / 30</span>
                  </div>
                  <div className="investment-item">
                    <span className="investment-label">ROI:</span>
                    <span className="investment-value">{activeInvestment.roi}%</span>
                  </div>
                  <div className="investment-item">
                    <span className="investment-label">Status:</span>
                    <span className="investment-value-green" style={{textTransform: 'capitalize'}}>{activeInvestment.status}</span>
                  </div>
                  <div className="investment-item">
                    <span className="investment-label">Total Profit:</span>
                    <span className="investment-value-yellow">
                      ${(activeInvestment.amount - activeInvestment.initialAmount).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="progress-container">
                <div className="progress-label">Progress</div>
                <div className="progress-bar">
                  <div 
                    className="progress-fill"
                    style={{ width: `${(activeInvestment.daysElapsed / 30) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          )}

          {!activeInvestment && (
            <div className="card mb-4 text-center">
              <h2 className="text-2xl font-bold text-white mb-2">No Active Investment</h2>
              <p className="text-gray mb-3">Start investing today and watch your money grow!</p>
              <button 
                onClick={() => setShowDepositModal(true)}
                className="btn btn-primary"
              >
                Make Your First Deposit
              </button>
            </div>
          )}

          <div className="card mb-4">
            <div className="flex flex-between items-center mb-3">
              <h2 className="text-2xl font-bold text-white">Recent Transactions</h2>
              <button onClick={fetchUserData} className="text-yellow">
                <RefreshCw size={20} />
              </button>
            </div>
            <div className="transaction-list">
              {transactions.slice(0, 5).map((tx) => (
                <div key={tx._id} className="transaction-item">
                  <div className="transaction-left">
                    <div className={`transaction-icon transaction-icon-${tx.type}`}>
                      {tx.type === 'deposit' && <DollarSign color="#fff" size={20} />}
                      {tx.type === 'withdrawal' && <TrendingUp color="#fff" size={20} />}
                      {tx.type === 'profit' && <TrendingUp color="#fff" size={20} />}
                    </div>
                    <div className="transaction-info">
                      <div className="transaction-type">{tx.type}</div>
                      <div className="transaction-date">{new Date(tx.createdAt).toLocaleDateString()}</div>
                    </div>
                  </div>
                  <div className="transaction-right">
                    <div className={`transaction-amount ${tx.type === 'deposit' || tx.type === 'profit' ? 'text-green' : 'text-yellow'}`}>
                      {tx.type === 'deposit' || tx.type === 'profit' ? '+' : '-'}${tx.amount.toFixed(2)}
                    </div>
                    <div className={`transaction-status status-${tx.status}`}>
                      {tx.status}
                    </div>
                  </div>
                </div>
              ))}
              {transactions.length === 0 && (
                <div className="text-center text-gray p-4">No transactions yet</div>
              )}
            </div>
          </div>

          <div className="grid grid-2">
            <button 
              onClick={() => setShowDepositModal(true)}
              className="btn-action"
            >
              Make New Deposit
            </button>
            <button 
              onClick={() => setShowWithdrawModal(true)}
              className="btn btn-success btn-action"
            >
              Request Withdrawal
            </button>
          </div>
        </div>

        {showDepositModal && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h3 className="modal-title">Make Deposit</h3>
                <button onClick={() => setShowDepositModal(false)} className="modal-close">
                  <X size={24} />
                </button>
              </div>

              <div className="form-stack">
                <div>
                  <label className="label">Select Plan</label>
                  <select
                    value={selectedPlan}
                    onChange={(e) => setSelectedPlan(e.target.value)}
                    className="select"
                  >
                    <option value="gold">Gold - 30% ROI (Min: $50)</option>
                    <option value="silver">Silver - 50% ROI (Min: $100)</option>
                    <option value="platinum">Platinum - 90% ROI (Min: $200)</option>
                  </select>
                </div>

                <div>
                  <label className="label">Amount ($)</label>
                  <input
                    type="number"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    min={plans[selectedPlan].min}
                    placeholder={`Minimum $${plans[selectedPlan].min}`}
                    className="input"
                  />
                </div>

                {depositAmount && Number(depositAmount) >= plans[selectedPlan].min && (
                  <div className="calculator-result">
                    <div className="calculator-item">
                      <span className="text-white">Daily Return:</span>
                      <span className="font-bold">${calculateReturn(Number(depositAmount), selectedPlan).dailyReturn.toFixed(2)}</span>
                    </div>
                    <div className="calculator-item">
                      <span className="text-white">Total After 30 Days:</span>
                      <span className="font-bold">${calculateReturn(Number(depositAmount), selectedPlan).totalReturn.toFixed(2)}</span>
                    </div>
                  </div>
                )}
              </div>

              <button 
                onClick={handleDeposit}
                disabled={loading || !depositAmount || Number(depositAmount) < plans[selectedPlan].min}
                className="btn btn-primary btn-full"
              >
                {loading ? 'Processing...' : 'Continue to Payment'}
              </button>
            </div>
          </div>
        )}

        {showWithdrawModal && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h3 className="modal-title">Request Withdrawal</h3>
                <button onClick={() => setShowWithdrawModal(false)} className="modal-close">
                  <X size={24} />
                </button>
              </div>

              <div className="calculator-result mb-3">
                <div className="text-sm text-white">Available Balance</div>
                <div className="text-yellow text-2xl font-bold">${currentBalance.toFixed(2)}</div>
              </div>

              <div className="form-stack">
                <div>
                  <label className="label">Wallet Address (BTC)</label>
                  <input
                    type="text"
                    value={walletAddress}
                    onChange={(e) => setWalletAddress(e.target.value)}
                    placeholder="Enter your BTC wallet address"
                    className="input"
                  />
                </div>

                <div>
                  <label className="label">Amount ($)</label>
                  <input
                    type="number"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    min={10}
                    max={currentBalance}
                    placeholder="Minimum $10"
                    className="input"
                  />
                </div>
              </div>

              <button 
                onClick={handleWithdraw}
                disabled={loading || !withdrawAmount || !walletAddress || Number(withdrawAmount) < 10}
                className="btn btn-success btn-full"
              >
                {loading ? 'Processing...' : 'Submit Withdrawal Request'}
              </button>

              <p className="text-gray text-sm mt-2 text-center">
                Withdrawals are processed within 24 hours
              </p>
            </div>
          </div>
        )}
      </div>
    );
  };

  const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('overview');
    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const [txHash, setTxHash] = useState('');

    const processWithdrawal = async (transactionId, status) => {
      setLoading(true);
      try {
        await axios.post(`/admin/transactions/${transactionId}/process`, {
          status,
          txHash: status === 'completed' ? txHash : ''
        });
        showMessage(`Transaction ${status} successfully`);
        fetchAdminData();
        setSelectedTransaction(null);
        setTxHash('');
      } catch (error) {
        showMessage(error.response?.data?.error || 'Failed to process transaction', true);
      } finally {
        setLoading(false);
      }
    };

    const updateUserBalance = async (userId, amount, type) => {
      const confirmed = window.confirm(`Are you sure you want to ${type} ${amount} ${type === 'add' ? 'to' : 'from'} this user's balance?`);
      if (!confirmed) return;

      setLoading(true);
      try {
        await axios.post(`/admin/users/${userId}/balance`, { amount, type });
        showMessage('Balance updated successfully');
        fetchAdminData();
      } catch (error) {
        showMessage(error.response?.data?.error || 'Failed to update balance', true);
      } finally {
        setLoading(false);
      }
    };

    const updateUserStatus = async (userId, status) => {
      setLoading(true);
      try {
        await axios.post(`/admin/users/${userId}/status`, { status });
        showMessage('User status updated successfully');
        fetchAdminData();
      } catch (error) {
        showMessage(error.response?.data?.error || 'Failed to update status', true);
      } finally {
        setLoading(false);
      }
    };

    return (
      <div className="gradient-bg-dark">
        <nav className="navbar">
          <div className="navbar-container">
            <div className="navbar-content">
              <div className="navbar-brand">
                <Settings color="#EAB308" size={32} />
                <span className="brand-text">Admin Panel</span>
              </div>
              <button onClick={handleLogout} className="btn btn-primary flex items-center gap-1">
                <LogOut size={20} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </nav>

        <div className="container section">
          {success && (
            <div className="alert alert-success">
              <CheckCircle size={20} />
              {success}
            </div>
          )}

          <div className="tabs">
            <button
              onClick={() => setActiveTab('overview')}
              className={`tab ${activeTab === 'overview' ? 'tab-active' : 'tab-inactive'}`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`tab ${activeTab === 'users' ? 'tab-active' : 'tab-inactive'}`}
            >
              Users
            </button>
            <button
              onClick={() => setActiveTab('investments')}
              className={`tab ${activeTab === 'investments' ? 'tab-active' : 'tab-inactive'}`}
            >
              Investments
            </button>
            <button
              onClick={() => setActiveTab('withdrawals')}
              className={`tab ${activeTab === 'withdrawals' ? 'tab-active' : 'tab-inactive'}`}
            >
              Withdrawals
            </button>
          </div>

          {activeTab === 'overview' && (
            <div>
              <div className="grid grid-4 mb-4">
                <div className="gradient-card-blue">
                  <div className="flex flex-between items-center mb-2">
                    <span className="text-sm">Total Users</span>
                    <Users size={24} />
                  </div>
                  <div className="text-3xl font-bold">{adminStats.totalUsers || 0}</div>
                </div>
                <div className="gradient-card-green">
                  <div className="flex flex-between items-center mb-2">
                    <span className="text-sm">Active Users</span>
                    <Users size={24} />
                  </div>
                  <div className="text-3xl font-bold">{adminStats.activeUsers || 0}</div>
                </div>
                <div className="gradient-card-yellow">
                  <div className="flex flex-between items-center mb-2">
                    <span className="text-sm">Total Invested</span>
                    <DollarSign size={24} />
                  </div>
                  <div className="text-3xl font-bold">${(adminStats.totalInvested || 0).toFixed(2)}</div>
                </div>
                <div className="gradient-card-purple">
                  <div className="flex flex-between items-center mb-2">
                    <span className="text-sm">Pending Withdrawals</span>
                    <Clock size={24} />
                  </div>
                  <div className="text-3xl font-bold">{adminStats.pendingWithdrawals || 0}</div>
                </div>
              </div>

              <div className="card">
                <h3 className="text-2xl font-bold text-white mb-3">Recent Activity</h3>
                <div className="transaction-list">
                  {adminInvestments.slice(0, 5).map((inv) => (
                    <div key={inv._id} className="transaction-item">
                      <div className="transaction-info">
                        <div className="text-white font-semibold">{inv.userId?.name}</div>
                        <div className="text-gray text-sm" style={{textTransform: 'capitalize'}}>
                          {inv.plan} Plan - ${inv.amount.toFixed(2)}
                        </div>
                      </div>
                      <div className="transaction-right">
                        <div className="text-green font-semibold" style={{textTransform: 'capitalize'}}>{inv.status}</div>
                        <div className="text-gray text-sm">{new Date(inv.startDate).toLocaleDateString()}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="card">
              <h3 className="text-2xl font-bold text-white mb-3">User Management</h3>
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Balance</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {adminUsers.map((user) => (
                      <tr key={user._id}>
                        <td className="table-text-white">{user.name}</td>
                        <td className="table-text-gray">{user.email}</td>
                        <td className="table-text-yellow">${user.balance.toFixed(2)}</td>
                        <td>
                          <span className={`badge ${user.status === 'active' ? 'badge-success' : 'badge-error'}`}>
                            {user.status}
                          </span>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button 
                              onClick={() => {
                                const amount = prompt('Enter amount to add:');
                                if (amount) updateUserBalance(user._id, Number(amount), 'add');
                              }}
                              className="action-btn action-btn-green"
                            >
                              Add $
                            </button>
                            <button 
                              onClick={() => {
                                const amount = prompt('Enter amount to deduct:');
                                if (amount) updateUserBalance(user._id, Number(amount), 'deduct');
                              }}
                              className="action-btn action-btn-red"
                            >
                              Deduct $
                            </button>
                            <button 
                              onClick={() => updateUserStatus(user._id, user.status === 'active' ? 'suspended' : 'active')}
                              className="action-btn action-btn-blue"
                            >
                              {user.status === 'active' ? 'Suspend' : 'Activate'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'investments' && (
            <div className="card">
              <h3 className="text-2xl font-bold text-white mb-3">Investment Management</h3>
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Plan</th>
                      <th>Amount</th>
                      <th>Daily Return</th>
                      <th>Days</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {adminInvestments.map((inv) => (
                      <tr key={inv._id}>
                        <td className="table-text-white">{inv.userId?.name}</td>
                        <td className="table-text-gray" style={{textTransform: 'capitalize'}}>{inv.plan}</td>
                        <td className="table-text-yellow">${inv.amount.toFixed(2)}</td>
                        <td className="text-green">${inv.dailyReturn.toFixed(2)}</td>
                        <td className="table-text-white">{inv.daysElapsed}/30</td>
                        <td>
                          <span className={`badge ${inv.status === 'active' ? 'badge-success' : 'badge-gray'}`}>
                            {inv.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'withdrawals' && (
            <div className="card">
              <h3 className="text-2xl font-bold text-white mb-3">Withdrawal Requests</h3>
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Amount</th>
                      <th>Wallet</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {adminTransactions.filter(tx => tx.type === 'withdrawal').map((tx) => (
                      <tr key={tx._id}>
                        <td className="table-text-white">{tx.userId?.name}</td>
                        <td className="table-text-yellow">${tx.amount.toFixed(2)}</td>
                        <td className="table-text-gray text-sm">
                          {tx.walletAddress?.substring(0, 10)}...{tx.walletAddress?.substring(tx.walletAddress.length - 6)}
                        </td>
                        <td className="table-text-gray">{new Date(tx.createdAt).toLocaleDateString()}</td>
                        <td>
                          <span className={`badge ${
                            tx.status === 'completed' ? 'badge-success' :
                            tx.status === 'pending' ? 'badge-warning' : 'badge-error'
                          }`}>
                            {tx.status}
                          </span>
                        </td>
                        <td>
                          {tx.status === 'pending' && (
                            <div className="action-buttons">
                              <button 
                                onClick={() => setSelectedTransaction(tx)}
                                className="action-btn action-btn-green"
                              >
                                Approve
                              </button>
                              <button 
                                onClick={() => processWithdrawal(tx._id, 'cancelled')}
                                className="action-btn action-btn-red"
                              >
                                Cancel
                              </button>
                            </div>
                          )}
                          {tx.status === 'completed' && tx.txHash && (
                            <span className="text-sm action-btn-blue">TX: {tx.txHash.substring(0, 10)}...</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {selectedTransaction && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h3 className="modal-title">Process Withdrawal</h3>
                <button onClick={() => setSelectedTransaction(null)} className="modal-close">
                  <X size={24} />
                </button>
              </div>

              <div className="mb-3">
                <div className="investment-item mb-2">
                  <span className="text-gray">User:</span>
                  <span className="text-white font-semibold">{selectedTransaction.userId?.name}</span>
                </div>
                <div className="investment-item mb-2">
                  <span className="text-gray">Amount:</span>
                  <span className="text-yellow font-bold">${selectedTransaction.amount.toFixed(2)}</span>
                </div>
                <div className="investment-item">
                  <span className="text-gray">Wallet:</span>
                  <span className="text-white text-sm" style={{wordBreak: 'break-all'}}>{selectedTransaction.walletAddress}</span>
                </div>
              </div>

              <div className="mb-3">
                <label className="label">Transaction Hash (Optional)</label>
                <input
                  type="text"
                  value={txHash}
                  onChange={(e) => setTxHash(e.target.value)}
                  placeholder="Enter blockchain transaction hash"
                  className="input"
                />
              </div>

              <button 
                onClick={() => processWithdrawal(selectedTransaction._id, 'completed')}
                disabled={loading}
                className="btn btn-success btn-full"
              >
                {loading ? 'Processing...' : 'Approve & Complete'}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      {currentView === 'landing' && <LandingPage />}
      {currentView === 'login' && <LoginPage />}
      {currentView === 'register' && <RegisterPage />}
      {currentView === 'userDashboard' && user && <UserDashboard />}
      {currentView === 'adminDashboard' && user?.isAdmin && <AdminDashboard />}
    </div>
  );
};

export default App;