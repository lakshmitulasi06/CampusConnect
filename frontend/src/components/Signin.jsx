import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import '../styles/Auth.css';

export default function Signin() {
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState(1);
    const navigate = useNavigate();

    const sendOtp = async () => {
        try {
            await axios.post('http://localhost:5000/api/send-otp', { email });
            setStep(2);
        } catch (err) { alert("Email not found"); }
    };

    const verifyLogin = async () => {
        try {
            const res = await axios.post('http://localhost:5000/api/verify-otp', { email, otp });
            if(res.data.success) navigate('/home', { state: { username: res.data.username } });
        } catch (err) { alert("Wrong OTP"); }
    };

    return (
        <div className="form-content">
            <h2>Sign In</h2>
            <input type="email" placeholder="Enter Email ID" value={email} onChange={e => setEmail(e.target.value)} disabled={step === 2} />
            
            {step === 2 && (
                <input type="text" placeholder="Enter 6-digit OTP" onChange={e => setOtp(e.target.value)} autoFocus />
            )}

            {step === 1 ? (
                <button className="main-btn" onClick={sendOtp}>Get OTP</button>
            ) : (
                <button className="main-btn" onClick={verifyLogin}>Sign In</button>
            )}

            {/* Navigation to Signup */}
            <p className="auth-footer">
                Not registered? <span onClick={() => navigate('/signup')}>Create an account</span>
            </p>
        </div>
    );
}