import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../styles/Auth.css';

export default function Signup() {
    const [formData, setFormData] = useState({ username: '', email: '', password: '', confirmPassword: '' });
    const [showPass, setShowPass] = useState(false);
    const [status, setStatus] = useState('');
    const navigate = useNavigate();

    const handleSignup = async () => {
        if (formData.password !== formData.confirmPassword) return alert("Passwords don't match");
        try {
            await axios.post('http://localhost:5000/api/signup', formData);
            setStatus('Successful Signup!');
            setTimeout(() => navigate('/home', { state: { username: formData.username } }), 1500);
        } catch (err) { alert("Error saving data"); }
    };

    return (
        <div className="form-content">
            <h2>Create Account</h2>
            {status && <p className="success-msg">{status}</p>}
            <input type="text" placeholder="Username" onChange={e => setFormData({...formData, username: e.target.value})} />
            <input type="email" placeholder="Email ID" onChange={e => setFormData({...formData, email: e.target.value})} />
            
            <div className="pass-box">
                <input type={showPass ? "text" : "password"} placeholder="New Password" onChange={e => setFormData({...formData, password: e.target.value})} />
                <span onClick={() => setShowPass(!showPass)}>{showPass ? "🔒" : "👁️"}</span>
            </div>

            <div className="pass-box">
                <input type={showPass ? "text" : "password"} placeholder="Confirm Password" onChange={e => setFormData({...formData, confirmPassword: e.target.value})} />
            </div>

            <button className="main-btn" onClick={handleSignup}>Sign Up</button>

            {/* Navigation to Signin */}
            <p className="auth-footer">
                Already have an account? <span onClick={() => navigate('/signin')}>Sign In</span>
            </p>
        </div>
    );
}