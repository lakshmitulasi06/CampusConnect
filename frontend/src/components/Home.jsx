import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import '../styles/Home.css';

export default function Home() {
    const navigate = useNavigate();
    const location = useLocation();
    
    // --- USER IDENTITY ---
    const [username, setUsername] = useState(
        location.state?.username || localStorage.getItem('smart_user') || "User"
    );
    const [userEmail, setUserEmail] = useState(
        location.state?.email || localStorage.getItem('smart_email') || ""
    );

    // UI & Filter States
    const [showDropdown, setShowDropdown] = useState(false);
    const [view, setView] = useState('menu'); 
    const [items, setItems] = useState([]); 
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState("Electronics"); // Default for upload dropdown
    const [activeFilter, setActiveFilter] = useState(null); // NULL ensures nothing shows initially
    const [isUploading, setIsUploading] = useState(false);
    const [activeContactId, setActiveContactId] = useState(null); 

    // Profile States
    const [userData, setUserData] = useState({
        branch: "",
        year: "",
        contact: ""
    });

    // Categories List
    const categories = ["Electronics", "Documents", "Accessories", "Clothing", "Others"];

    useEffect(() => {
        if (location.state?.email) {
            setUserEmail(location.state.email);
            localStorage.setItem('smart_email', location.state.email);
        }
        fetchItems();
        if (userEmail) fetchUserProfile();
    }, [userEmail, location.state]);

    const fetchItems = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/items');
            setItems(res.data);
        } catch (err) { console.error("Error fetching items"); }
    };

    const fetchUserProfile = async () => {
        try {
            const res = await axios.get(`http://localhost:5000/api/user/${userEmail}`);
            if (res.data) {
                setUserData({
                    branch: res.data.branch || "",
                    year: res.data.year || "",
                    contact: res.data.contact || ""
                });
            }
        } catch (err) { console.error("Error fetching profile"); }
    };

    const saveProfile = async () => {
        try {
            const res = await axios.put('http://localhost:5000/api/user/update', {
                email: userEmail,
                branch: userData.branch,
                year: userData.year,
                contact: userData.contact
            });
            if(res.data) {
                setUserData(res.data); 
                alert("Profile Info Updated Successfully!");
            }
        } catch (err) { alert("Update failed."); }
    };

    const deleteAccount = async () => {
        if (!window.confirm("FINAL WARNING: Delete account and all posts?")) return;
        try {
            const res = await axios.delete(`http://localhost:5000/api/user/delete/${userEmail}`);
            if (res.data.success) {
                localStorage.clear();
                navigate('/signin');
            }
        } catch (err) { alert("Failed to delete account."); }
    };

    const handleFileUpload = async (e) => {
        if (!description.trim()) return alert("Enter a description.");
        if (!userData.contact) {
            alert("Please save your Contact Number in Profile Info first!");
            setView('profile');
            return;
        }

        const file = e.target.files[0];
        if (file) {
            setIsUploading(true);
            const reader = new FileReader();
            reader.onloadend = async () => {
                const itemData = {
                    type: view,
                    category: category,
                    image: reader.result,
                    uploader: username,
                    description: description,
                    date: new Date().toLocaleString(),
                    contact: userData.contact 
                };
                try {
                    const res = await axios.post('http://localhost:5000/api/items', itemData);
                    setItems([res.data, ...items]);
                    setDescription('');
                    // Switch to the category of the item just uploaded to see it
                    setActiveFilter(category); 
                    alert("Item Posted Successfully!");
                } catch (err) { alert("Upload failed."); }
                finally { setIsUploading(false); }
            };
            reader.readAsDataURL(file);
        }
    };

    const deleteItem = async (id) => {
        if (!window.confirm("Delete this post?")) return;
        try {
            await axios.delete(`http://localhost:5000/api/items/${id}`);
            setItems(items.filter(item => item._id !== id));
        } catch (err) { alert("Delete failed"); }
    };

    const openWhatsApp = (num) => {
        const cleanNum = num.toString().replace(/\D/g, ''); 
        window.open(`https://wa.me/${cleanNum}`, '_blank');
    };

    return (
        <div className="home-page" onClick={() => setActiveContactId(null)}>
            <nav className="navbar">
                <div className="nav-left">
                    {view !== 'menu' && <div className="back-arrow-btn" onClick={() => {setView('menu'); setActiveFilter(null);}}>←</div>}
                    <div className="logo" onClick={() => {setView('menu'); setActiveFilter(null);}}>Smart Campus</div>
                </div>

                <div className="profile-section" onClick={(e) => e.stopPropagation()}>
                    <div className="avatar" onClick={() => setShowDropdown(!showDropdown)}>
                        {username.charAt(0).toUpperCase()}
                    </div>
                    {showDropdown && (
                        <div className="dropdown-menu">
                            <p className="user-info">Hi, <strong>{username}</strong></p>
                            <hr />
                            <button className="profile-btn" onClick={() => {setView('profile'); setShowDropdown(false)}}>👤 Profile Info</button>
                            <button onClick={() => navigate('/signin')} className="logout-btn">Logout</button>
                            <button onClick={deleteAccount} className="delete-acc-btn">🗑️ Delete Account</button>
                        </div>
                    )}
                </div>
            </nav>

            <div className="content-container">
                {view === 'profile' ? (
                    <div className="profile-view-container">
                        <h2 className="view-title">My Profile</h2>
                        <div className="profile-card">
                            <table className="profile-table">
                                <tbody>
                                    <tr><td><strong>Username</strong></td><td>{username}</td></tr>
                                    <tr><td><strong>Email</strong></td><td>{userEmail}</td></tr>
                                    <tr>
                                        <td><strong>Branch</strong></td>
                                        <td><input type="text" value={userData.branch} onChange={(e) => setUserData({...userData, branch: e.target.value})}/></td>
                                    </tr>
                                    <tr>
                                        <td><strong>Year</strong></td>
                                        <td><input type="text" value={userData.year} onChange={(e) => setUserData({...userData, year: e.target.value})}/></td>
                                    </tr>
                                    <tr>
                                        <td><strong>Contact</strong></td>
                                        <td><input type="text" placeholder="91..." value={userData.contact} onChange={(e) => setUserData({...userData, contact: e.target.value})}/></td>
                                    </tr>
                                </tbody>
                            </table>
                            <button className="save-profile-btn" onClick={saveProfile}>Save Profile</button>
                        </div>
                    </div>
                ) : view === 'menu' ? (
                    <div className="menu-fade-in">
                        <header className="welcome-header">
                            <h1>Campus Bulletin</h1>
                            <p>Connect with your community.</p>
                        </header>
                        <div className="tab-container">
                            <div className="tab-box" onClick={() => setView('lost')}><div className="icon-circle">🔍</div><h3>Lost Items</h3></div>
                            <div className="tab-box" onClick={() => setView('found')}><div className="icon-circle">🤝</div><h3>Found Items</h3></div>
                        </div>
                    </div>
                ) : (
                    <div className="detail-view-fade">
                        <h2 className="view-title">{view.toUpperCase()} ITEMS</h2>
                        
                        {/* --- UPLOAD SECTION --- */}
                        <div className="upload-card">
                            <div className="upload-inputs">
                                <input type="text" placeholder="Item name/description..." value={description} onChange={(e) => setDescription(e.target.value)} className="desc-input" />
                                <select className="category-dropdown" value={category} onChange={(e) => setCategory(e.target.value)}>
                                    {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                                </select>
                            </div>
                            <label className="upload-label">
                                {isUploading ? "Uploading..." : "📷 Upload Image"}
                                <input type="file" accept="image/*" onChange={handleFileUpload} hidden />
                            </label>
                        </div>

                        {/* --- FILTER BAR (No "All" Button) --- */}
                        <p className="filter-instruction">Select a category to view items:</p>
                        <div className="filter-scroll-container">
                            {categories.map(cat => (
                                <button key={cat} className={`filter-btn ${activeFilter === cat ? 'active' : ''}`} onClick={() => setActiveFilter(cat)}>
                                    {cat}
                                </button>
                            ))}
                        </div>

                        {/* --- FILTERED ITEMS GRID --- */}
                        <div className="items-grid">
                            {!activeFilter ? (
                                <div className="no-items-msg">Please select a category above to see the {view} items.</div>
                            ) : items.filter(i => i.type === view && i.category === activeFilter).length > 0 ? (
                                items
                                    .filter(i => i.type === view && i.category === activeFilter)
                                    .map(item => (
                                        <div key={item._id} className="item-card">
                                            <div className="item-image-container">
                                                <div className="category-tag">{item.category}</div>
                                                <img src={item.image} alt="Item" className="item-img" />
                                                <div className="item-description-overlay">{item.description}</div>
                                            </div>
                                            <div className="item-details-footer">
                                                <div className="uploader-info" onClick={(e) => { e.stopPropagation(); setActiveContactId(item._id); }}>
                                                    <div className="small-avatar">{item.uploader.charAt(0).toUpperCase()}</div>
                                                    {activeContactId === item._id && (
                                                        <div className="contact-popup-card">
                                                            <p><strong>Contact Info:</strong></p>
                                                            <p>{item.contact || "Not Provided"}</p>
                                                            {item.contact && <button onClick={() => openWhatsApp(item.contact)} className="mini-wa-btn">WhatsApp</button>}
                                                        </div>
                                                    )}
                                                    <div>
                                                        <p className="uploader-name">{item.uploader}</p>
                                                        <p className="upload-date">{item.date}</p>
                                                    </div>
                                                </div>
                                                {item.uploader === username && (
                                                    <button className="delete-icon" onClick={() => deleteItem(item._id)}>🗑️</button>
                                                )}
                                            </div>
                                        </div>
                                    ))
                            ) : (
                                <div className="no-items-msg">No {view} items found in "{activeFilter}".</div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}