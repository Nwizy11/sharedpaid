import React, { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, Users, Settings, LogOut, Menu, X, RefreshCw, Clock, CheckCircle, Copy, AlertCircle} from 'lucide-react';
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
  const [activePayment, setActivePayment] = useState(null);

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
    confirmPassword: '',
    referralCode: '' // ADD THIS
  });

  // ADD: Get referral code from URL on component mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const refCode = urlParams.get('ref');
    if (refCode) {
      setFormData(prev => ({ ...prev, referralCode: refCode }));
    }
  }, []);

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
            {/* ADD THIS INPUT: */}
            <input
              type="text"
              placeholder="Referral Code (Optional)"
              value={formData.referralCode}
              onChange={(e) => setFormData({...formData, referralCode: e.target.value.toUpperCase()})}
              className="input"
              maxLength={8}
              style={{ textTransform: 'uppercase' }}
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

const UserDashboard = ({ activePayment, setActivePayment }) =>{
const [depositAmount, setDepositAmount] = useState('');
const [selectedPlan, setSelectedPlan] = useState('gold');
const [withdrawAmount, setWithdrawAmount] = useState('');
const [walletAddress, setWalletAddress] = useState(user?.walletAddress || '');
const [checkingPayment, setCheckingPayment] = useState(false);

const activeInvestment = investments.find(inv => inv.status === 'active');
const currentBalance = user?.balance || 0;

const [referrals, setReferrals] = useState([]);
const [showReferralModal, setShowReferralModal] = useState(false);

//Referrals
useEffect(() => {
  if (user) {
    fetchReferrals();
  }
}, [user]);

const fetchReferrals = async () => {
  try {
    const response = await axios.get('/referrals');
    setReferrals(response.data.referrals);
  } catch (error) {
    console.error('Fetch referrals error:', error);
  }
};

const copyReferralLink = () => {
  const referralLink = `${window.location.origin}/?ref=${user?.referralCode}`;
  navigator.clipboard.writeText(referralLink);
  showMessage('Referral link copied!');
};

const copyReferralCode = () => {
  navigator.clipboard.writeText(user?.referralCode);
  showMessage('Referral code copied!');
};
// FIXED handleDeposit - Replace in your App.jsx UserDashboard component

const handleDeposit = async () => {
  // Validation
  if (!depositAmount || Number(depositAmount) < plans[selectedPlan].min) {
    showMessage(`Minimum investment for ${plans[selectedPlan].name} plan is $${plans[selectedPlan].min}`, true);
    return;
  }

  setLoading(true);
  setError('');
  
  try {
    console.log('='.repeat(80));
    console.log('🚀 FRONTEND: Creating investment');
    console.log('='.repeat(80));
    console.log('📤 Request data:', { 
      plan: selectedPlan, 
      amount: Number(depositAmount) 
    });
    console.log('📤 Endpoint:', `${axios.defaults.baseURL}/investments/create`);
    
    // Make the API call
    const response = await axios.post('/investments/create', {
      plan: selectedPlan,
      amount: Number(depositAmount)
    });

    console.log('📥 Response received:', response.data);
    console.log('📥 Response status:', response.status);
    
    // Log what fields are in the response
    const responseKeys = Object.keys(response.data.payment || {});
    console.log('📊 Response contains fields:', responseKeys);
    
    // CHECK FOR INVOICE (THIS SHOULD NOT EXIST!)
    if (response.data.payment?.invoiceId || response.data.payment?.invoiceUrl) {
      console.error('❌❌❌ FRONTEND RECEIVED INVOICE! ❌❌❌');
      console.error('invoiceId:', response.data.payment.invoiceId);
      console.error('invoiceUrl:', response.data.payment.invoiceUrl);
      console.error('This means the BACKEND is still creating invoices!');
      showMessage('ERROR: Backend is creating invoices instead of payments. Check backend code!', true);
      setShowDepositModal(false);
      return;
    }
    
    // CHECK FOR PAYMENT (THIS IS WHAT WE WANT!)
    if (response.data.payment?.paymentId && !response.data.payment?.invoiceId) {
      console.log('✅ Correct response: PAYMENT (not invoice)');
      console.log('✅ Payment ID:', response.data.payment.paymentId);
      console.log('✅ Pay Address:', response.data.payment.payAddress);
      console.log('✅ Pay Currency:', response.data.payment.payCurrency);
    }

    // Handle successful payment creation
    if (response.data.success && response.data.payment) {
      const payment = response.data.payment;
      
      console.log('✅ Payment object received:', payment);
      
      // Check if we have all required payment details
      if (!payment.payAddress) {
        console.warn('⚠️ No payAddress in response');
        showMessage('Payment created but address not ready. Please check your transactions in a moment.', true);
        setShowDepositModal(false);
        setDepositAmount('');
        fetchUserData();
        return;
      }
      
      // Validate it's USDT
      const currency = (payment.payCurrency || '').toLowerCase();
      if (!currency.includes('usdt')) {
        console.error('❌ Wrong currency:', payment.payCurrency);
        showMessage(`Warning: Received ${payment.payCurrency} instead of USDT. Payment ID: ${payment.paymentId}. Contact support.`, true);
        setShowDepositModal(false);
        return;
      }
      
      // All good - show payment modal
      console.log('✅ Opening payment modal with details:', {
        paymentId: payment.paymentId,
        payAddress: payment.payAddress,
        payAmount: payment.payAmount,
        payCurrency: payment.payCurrency
      });
      
      setActivePayment(payment);
      setShowDepositModal(false);
      setDepositAmount('');
      showMessage('Payment created! Complete the USDT transfer to activate your investment.');

      console.log('='.repeat(80));
      
    } else if (response.status === 202) {
      // Payment created but address not ready
      console.log('⏳ Payment pending (202)');
      showMessage('Payment is being processed. Please check your transactions page in a moment.', false);
      setShowDepositModal(false);
      setDepositAmount('');
      fetchUserData();
      
    } else {
      // Unexpected response
      console.error('❌ Unexpected response structure:', response.data);
      showMessage('Payment created but with issues. Please check your transactions or contact support.', true);
      setShowDepositModal(false);
    }
    
  } catch (error) {
    console.error('='.repeat(80));
    console.error('❌ DEPOSIT ERROR:');
    console.error('Error message:', error.message);
    console.error('Error response:', error.response?.data);
    console.error('Error status:', error.response?.status);
    console.error('Full error:', error);
    console.error('='.repeat(80));
    
    // Extract error message
    let errorMsg = 'Failed to create payment';
    
    if (error.response?.data?.error) {
      errorMsg = error.response.data.error;
    } else if (error.response?.data?.details) {
      errorMsg = error.response.data.details;
    } else if (error.response?.data?.message) {
      errorMsg = error.response.data.message;
    } else if (error.message) {
      errorMsg = error.message;
    }
    
    // Show detailed error for debugging
    if (error.response?.data?.code) {
      errorMsg += ` (Code: ${error.response.data.code})`;
    }
    
    showMessage(errorMsg, true);
    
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

  const checkPaymentStatus = async () => {
  if (!activePayment?.transactionId) return;
  
  setCheckingPayment(true);
  try {
    const response = await axios.post(`/transactions/check-payment/${activePayment.transactionId}`);
    
    if (response.data.success && response.data.status === 'completed') {
      showMessage('Payment confirmed! Your investment is now active.');
      setActivePayment(null);
      fetchUserData();
      fetchCurrentUser();
    } else {
      showMessage(response.data.message || 'Payment not confirmed yet. Please wait...');
    }
  } catch (error) {
    showMessage(error.response?.data?.error || 'Failed to check payment status', true);
  } finally {
    setCheckingPayment(false);
  }
};

const copyToClipboard = (text) => {
  navigator.clipboard.writeText(text);
  showMessage('Copied to clipboard!');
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
        {activePayment && (
  <div className="card mb-4" style={{ border: '3px solid #EAB308', backgroundColor: 'rgba(234, 179, 8, 0.1)' }}>
    <div className="flex flex-between items-center mb-4">
      <h2 className="text-2xl font-bold text-yellow">⚡ Complete Your Payment</h2>
      <button 
        onClick={() => setActivePayment(null)} 
        className="text-gray hover:text-white"
        title="Close (you can come back later)"
      >
        <X size={24} />
      </button>
    </div>

    <div className="text-center mb-4 p-4" style={{ backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: '12px' }}>
      <div className="text-white text-sm mb-2">Send exactly this amount</div>
      <div className="text-yellow text-4xl font-bold mb-2">{activePayment.payAmount} USDT</div>
      <div className="text-gray text-sm">BEP20 Network ONLY</div>
    </div>

    <div className="mb-4">
      <label className="label text-yellow">📍 Payment Address (BEP20)</label>
      <div className="bg-gray-900 p-4 rounded-lg mb-2 border border-gray-700">
        <div className="text-white text-sm break-all" style={{ fontFamily: 'monospace', fontSize: '0.9rem', lineHeight: '1.6' }}>
          {activePayment.payAddress}
        </div>
      </div>
      <button 
        onClick={() => copyToClipboard(activePayment.payAddress)} 
        className="btn btn-primary btn-full flex items-center justify-center gap-2"
      >
        <Copy size={18} />
        Copy Address
      </button>
    </div>

    <div className="mb-4">
      <label className="label text-yellow">💰 Exact Amount</label>
      <div className="flex gap-2">
        <input 
          type="text" 
          value={`${activePayment.payAmount} USDT`} 
          readOnly 
          className="input flex-1" 
          style={{ fontFamily: 'monospace', fontSize: '1.1rem', fontWeight: 'bold' }} 
        />
        <button 
          onClick={() => copyToClipboard(activePayment.payAmount)} 
          className="btn btn-primary" 
          style={{ minWidth: '120px' }}
        >
          <Copy size={18} className="mr-1" />
          Copy
        </button>
      </div>
    </div>

    <div className="bg-red-900 bg-opacity-30 border-2 border-red-500 rounded-lg p-4 mb-4">
      <div className="flex items-start gap-2 mb-3">
        <AlertCircle size={24} className="text-red-500 flex-shrink-0 mt-0.5" />
        <div className="text-red-400 text-base font-bold">⚠️ CRITICAL WARNING</div>
      </div>
      <ul className="text-white text-sm space-y-2" style={{ listStyle: 'none', paddingLeft: '0' }}>
        <li className="flex items-start gap-2">
          <span className="text-red-500 font-bold">•</span>
          <span><strong className="text-yellow">ONLY BEP20</strong> (Binance Smart Chain) - Wrong network = Permanent loss</span>
        </li>
        <li className="flex items-start gap-2">
          <span className="text-red-500 font-bold">•</span>
          <span>Send <strong className="text-yellow">EXACTLY {activePayment.payAmount} USDT</strong></span>
        </li>
        <li className="flex items-start gap-2">
          <span className="text-red-500 font-bold">•</span>
          <span>Verify address matches before sending</span>
        </li>
      </ul>
    </div>

    <div className="mb-4 bg-gray-800 rounded-lg p-3">
      <div className="grid grid-2" style={{ gap: '1rem' }}>
        <div>
          <div className="text-gray text-xs mb-1">Payment ID</div>
          <div className="text-white text-xs font-mono">{activePayment.paymentId.substring(0, 20)}...</div>
        </div>
        <div>
          <div className="text-gray text-xs mb-1">Status</div>
          <div className="text-yellow text-sm font-bold" style={{ textTransform: 'capitalize' }}>
            {activePayment.paymentStatus}
          </div>
        </div>
      </div>
    </div>

    <div className="space-y-3">
      <button 
        onClick={checkPaymentStatus} 
        disabled={checkingPayment} 
        className="btn btn-success btn-full flex items-center justify-center gap-2"
        style={{ fontSize: '1.1rem', padding: '1rem' }}
      >
        {checkingPayment ? (
          <>
            <RefreshCw size={24} className="animate-spin" />
            Checking Payment Status...
          </>
        ) : (
          <>
            <CheckCircle size={24} />
            I've Sent Payment - Check Status Now
          </>
        )}
      </button>
      
      <div className="text-center">
        <button 
          onClick={() => setActivePayment(null)} 
          className="btn btn-text text-gray"
        >
          I'll Pay Later
        </button>
      </div>
    </div>

    <div className="text-center text-gray text-sm mt-4 p-3" style={{ backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: '8px' }}>
      💡 Investment activates automatically after confirmation (1-5 minutes)
    </div>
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
        {/* Referral Section */}
<div className="card mb-4">
  <h2 className="text-2xl font-bold text-white mb-3">🎁 Referral Program</h2>
  <p className="text-gray mb-4">Earn 10% commission on all profits made by people you refer!</p>
  
  <div className="grid grid-2 mb-4">
    <div className="stat-card">
      <div className="stat-label">Total Referrals</div>
      <div className="stat-value">{user?.totalReferrals || 0}</div>
    </div>
    <div className="stat-card">
      <div className="stat-label">Referral Earnings</div>
      <div className="stat-value stat-value-green">${(user?.referralEarnings || 0).toFixed(2)}</div>
    </div>
  </div>

  <div className="bg-gray-800 p-4 rounded-lg mb-3">
    <label className="label">Your Referral Code</label>
    <div className="flex gap-2">
      <input 
        type="text" 
        value={user?.referralCode || ''} 
        readOnly 
        className="input flex-1" 
        style={{ fontFamily: 'monospace', fontSize: '1.2rem', fontWeight: 'bold', textAlign: 'center', letterSpacing: '2px' }} 
      />
      <button 
        onClick={copyReferralCode} 
        className="btn btn-primary" 
        style={{ minWidth: '120px' }}
      >
        <Copy size={18} className="mr-1" />
        Copy Code
      </button>
    </div>
  </div>

  <div className="bg-gray-800 p-4 rounded-lg mb-3">
    <label className="label">Your Referral Link</label>
    <div className="flex gap-2">
      <input 
        type="text" 
        value={`${window.location.origin}/?ref=${user?.referralCode}`} 
        readOnly 
        className="input flex-1" 
        style={{ fontSize: '0.85rem' }} 
      />
      <button 
        onClick={copyReferralLink} 
        className="btn btn-primary" 
        style={{ minWidth: '120px' }}
      >
        <Copy size={18} className="mr-1" />
        Copy Link
      </button>
    </div>
  </div>

  {referrals.length > 0 && (
    <button 
      onClick={() => setShowReferralModal(true)}
      className="btn btn-primary btn-full"
    >
      View Your Referrals ({referrals.length})
    </button>
  )}
</div>

{/* Referral Modal */}
{showReferralModal && (
  <div className="modal-overlay">
    <div className="modal" style={{ maxWidth: '600px' }}>
      <div className="modal-header">
        <h3 className="modal-title">Your Referrals</h3>
        <button onClick={() => setShowReferralModal(false)} className="modal-close">
          <X size={24} />
        </button>
      </div>

      <div className="transaction-list">
        {referrals.map((ref) => (
          <div key={ref._id} className="transaction-item">
            <div className="transaction-left">
              <div className="transaction-icon transaction-icon-bonus">
                <Users color="#fff" size={20} />
              </div>
              <div className="transaction-info">
                <div className="transaction-type">{ref.referred?.name}</div>
                <div className="transaction-date">{new Date(ref.createdAt).toLocaleDateString()}</div>
              </div>
            </div>
            <div className="transaction-right">
              <div className="text-green font-bold">
                +${ref.totalEarned.toFixed(2)}
              </div>
              <div className="text-gray text-sm">earned</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
)}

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
                <label className="label">Wallet Address (USDT BEP20)</label>
                <input
                  type="text"
                  value={walletAddress}
                  onChange={(e) => setWalletAddress(e.target.value)}
                  placeholder="Enter your USDT BEP20 wallet address"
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

      {/* {showPaymentModal && paymentDetails && <PaymentDetailsModal />} */}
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
      {currentView === 'userDashboard' && user && (
  <UserDashboard 
    activePayment={activePayment}
    setActivePayment={setActivePayment}
  />
)}
      {currentView === 'adminDashboard' && user?.isAdmin && <AdminDashboard />}
    </div>
  );
};

export default App;