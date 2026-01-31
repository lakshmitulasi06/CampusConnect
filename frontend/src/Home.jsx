import React from 'react';

export default function Home() {
    return (
        <div style={{ textAlign: 'center', marginTop: '50px', color: 'white' }}>
            <h1 style={{ fontSize: '3rem', textShadow: '2px 2px 4px rgba(0,0,0,0.3)' }}>
                Welcome to Smart Campus
            </h1>
            <p>Your digital gateway to campus life.</p>
            <button onClick={() => window.location.href = '/'} 
                    style={{ width: 'auto', padding: '10px 20px', marginTop: '20px' }}>
                Logout
            </button>
        </div>
    );
}