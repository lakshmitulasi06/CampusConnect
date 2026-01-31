import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import '../styles/Home.css';

export default function Home() {
    const navigate = useNavigate();
    const location = useLocation();
    
    // Get username from login, fallback to "User" if not found
    const username = location.state?.username || "User";
    
    // UI States
    const [showDropdown, setShowDropdown] = useState(false);
    const [view, setView] = useState('menu'); // 'menu', 'lost', or 'found'
    const [items, setItems] = useState([]); 
    const [description, setDescription] = useState('');
    const [isUploading, setIsUploading] = useState(false);

    // Fetch items when component mounts
    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/items');
            setItems(res.data);
        } catch (err) {
            console.error("Error fetching items from server");
        }
    };

    const handleFileUpload = async (e) => {
        // 1. Validate Description
        if (!description.trim()) {
            alert("Please provide a description of the item first!");
            return;
        }

        const file = e.target.files[0];
        
        // 2. Validate File Size (15MB Limit)
        if (file && file.size > 15 * 1024 * 1024) {
            alert("File is too large! Please keep images under 15MB.");
            return;
        }

        if (file) {
            setIsUploading(true);
            const reader = new FileReader();
            
            reader.onloadend = async () => {
                const itemData = {
                    type: view,           // 'lost' or 'found'
                    image: reader.result, // Base64 image string
                    uploader: username,
                    description: description,
                    date: new Date().toLocaleString()
                };

                try {
                    const res = await axios.post('http://localhost:5000/api/items', itemData);
                    // Add new item to top of list immediately
                    setItems([res.data, ...items]);
                    setDescription(''); // Clear input
                    alert("Reported successfully!");
                } catch (err) { 
                    alert("Upload failed. Check server limits (Payload Too Large)."); 
                } finally {
                    setIsUploading(false);
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const deleteItem = async (id) => {
        if (!window.confirm("Are you sure you want to delete this report?")) return;
        try {
            await axios.delete(`http://localhost:5000/api/items/${id}`);
            setItems(items.filter(item => item._id !== id));
        } catch (err) { 
            alert("Delete failed"); 
        }
    };

    const handleLogout = () => {
        navigate('/signin');
    };

    return (
        <div className="home-page">
            {/* --- NAVIGATION BAR --- */}
            <nav className="navbar">
                <div className="nav-left">
                    {view !== 'menu' && (
                        <div className="back-arrow-btn" onClick={() => setView('menu')} title="Go Back">
                            ←
                        </div>
                    )}
                    <div className="logo" onClick={() => setView('menu')}>Smart Campus</div>
                </div>

                <div className="profile-section">
                    <div className="avatar" onClick={() => setShowDropdown(!showDropdown)}>
                        {username.charAt(0).toUpperCase()}
                    </div>
                    {showDropdown && (
                        <div className="dropdown-menu">
                            <p className="user-info">Hi, <strong>{username}</strong></p>
                            <hr />
                            <button onClick={handleLogout} className="logout-btn">Logout</button>
                        </div>
                    )}
                </div>
            </nav>

            <div className="content-container">
                {/* --- MENU VIEW (Home Screen) --- */}
                {view === 'menu' ? (
                    <div className="menu-fade-in">
                        <header className="welcome-header">
                            <h1>Campus Bulletin</h1>
                            <p>Select a category to help or get help.</p>
                        </header>
                        <div className="tab-container">
                            <div className="tab-box" onClick={() => setView('lost')}>
                                <div className="icon-circle">🔍</div>
                                <h3>Lost Items</h3>
                                <p>Report something you've lost</p>
                            </div>
                            <div className="tab-box" onClick={() => setView('found')}>
                                <div className="icon-circle">🤝</div>
                                <h3>Found Items</h3>
                                <p>Post an item you've found</p>
                            </div>
                        </div>
                    </div>
                ) : (
                    /* --- DETAIL VIEW (Lost/Found Lists) --- */
                    <div className="detail-view-fade">
                        <h2 className="view-title">{view === 'lost' ? '🔍 Lost Items' : '🤝 Found Items'}</h2>
                        
                        {/* Post Form */}
                        <div className="upload-card">
                            <h3>Post a {view} item</h3>
                            <input 
                                type="text" 
                                placeholder="Describe the item (e.g. Red iPhone 13, Black keys)..." 
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="desc-input"
                            />
                            <label className={`upload-label ${(!description.trim() || isUploading) ? 'disabled-label' : ''}`}>
                                {isUploading ? "Processing..." : "📷 Select Image & Upload"}
                                <input 
                                    type="file" 
                                    accept="image/*" 
                                    onChange={handleFileUpload} 
                                    hidden 
                                    disabled={!description.trim() || isUploading} 
                                />
                            </label>
                        </div>

                        {/* Items Grid */}
                        <div className="items-grid">
                            {items.filter(i => i.type === view).length === 0 ? (
                                <p className="no-items">No items reported here yet.</p>
                            ) : (
                                items.filter(i => i.type === view).map(item => (
                                    <div key={item._id} className="item-card">
                                        <div className="item-image-container">
                                            <img src={item.image} alt="Reported Item" className="item-img" />
                                            <div className="item-description-overlay">
                                                {item.description}
                                            </div>
                                        </div>
                                        
                                        <div className="item-details-footer">
                                            <div className="uploader-info">
                                                <div className="small-avatar">
                                                    {item.uploader.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="uploader-name">{item.uploader}</p>
                                                    <p className="upload-date">{item.date || "Recently"}</p>
                                                </div>
                                            </div>
                                            {item.uploader === username && (
                                                <button className="delete-icon" onClick={() => deleteItem(item._id)} title="Delete Post">
                                                    🗑️
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}