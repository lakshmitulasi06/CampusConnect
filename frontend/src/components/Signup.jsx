import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Signup() {
    const [formData, setFormData] = useState({ username: '', email: '', password: '', confirmPassword: '' });
    const [showPass, setShowPass] = useState(false);
    const navigate = useNavigate();

    const styles = {
        authPage: {
            height: '100vh', width: '100%', display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', position: 'relative',
            backgroundImage: "url('https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTkKw9c4ytJCpDTxd-4tIwi8Nidanb1R-sw1Q&s')",
            backgroundSize: 'cover', backgroundPosition: 'center'
        },
        blurOverlay: {
            position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(240, 233, 233, 0.14)', backdropFilter: 'blur(6px)', zIndex: 1
        },
        headerContainer: {
            position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center',
            backgroundColor: 'rgba(255, 255, 255, 0.58)', padding: '10px 20px',
            borderRadius: '12px', marginBottom: '20px', boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
        },
        logoImg: { width: '30px', height: '30px', marginRight: '10px' },
        headerText: { color: '#302b63', fontWeight: 'bold', fontSize: '1.1rem', margin: 0 },
        formContent: {
            position: 'relative', zIndex: 2, backgroundColor: 'rgba(255, 255, 255, 0.45)',
            padding: '30px 40px', borderRadius: '24px', width: '90%', maxWidth: '380px',
            boxShadow: '0 20px 40px rgba(252, 241, 241, 0.09)', textAlign: 'center'
        },
        input: {
            width: '100%', padding: '12px', margin: '8px 0', border: '1px solid #ddd',
            borderRadius: '10px', fontSize: '15px', boxSizing: 'border-box'
        },
        passBox: { position: 'relative', width: '100%' },
        eye: { position: 'absolute', right: '15px', top: '22px', cursor: 'pointer' },
        mainBtn: {
            width: '100%', padding: '14px', marginTop: '15px', border: 'none',
            borderRadius: '10px', fontWeight: 'bold', color: 'white', cursor: 'pointer',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        },
        footer: { marginTop: '15px', fontSize: '0.85rem' },
        link: { color: '#0e031ab7', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline' }
    };

    const handleSignup = async () => {
        if (formData.password !== formData.confirmPassword) return alert("Passwords don't match");
        try {
            await axios.post('http://localhost:5000/api/signup', formData);
            alert("Successful Signup!");
            navigate('/home', { state: { username: formData.username, email: formData.email } });
        } catch (err) { alert("Error saving data"); }
    };

    return (
        <div style={styles.authPage}>
            <div style={styles.blurOverlay}></div>

            <div style={styles.headerContainer}>
                <img src="data:image/png;base64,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" alt="logo" style={styles.logoImg} />
                <h1 style={styles.headerText}>Shri Vishnu Engineering College</h1>
            </div>

            <div style={styles.formContent}>
                <h2 style={{color: '#302b63', marginBottom: '15px'}}>Create Account</h2>
                <input style={styles.input} type="text" placeholder="Username" onChange={e => setFormData({...formData, username: e.target.value})} />
                <input style={styles.input} type="email" placeholder="Email ID" onChange={e => setFormData({...formData, email: e.target.value})} />
                
                <div style={styles.passBox}>
                    <input style={styles.input} type={showPass ? "text" : "password"} placeholder="Password" onChange={e => setFormData({...formData, password: e.target.value})} />
                    <span style={styles.eye} onClick={() => setShowPass(!showPass)}>{showPass ? "🔒" : "👁️"}</span>
                </div>

                <input style={styles.input} type={showPass ? "text" : "password"} placeholder="Confirm Password" onChange={e => setFormData({...formData, confirmPassword: e.target.value})} />

                <button style={styles.mainBtn} onClick={handleSignup}>Sign Up</button>

                <p style={styles.footer}>
                    Already have an account? <span style={styles.link} onClick={() => navigate('/signin')}>Sign In</span>
                </p>
            </div>
        </div>
    );
}