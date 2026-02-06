const express = require('express');
const mongoose = require('mongoose');
const nodemailer = require('nodemailer');
const cors = require('cors');
require('dotenv').config();

// --- Import Models ---
const Item = require('./models/Item'); 
const User = require('./models/User'); 

const app = express();

// --- Middleware ---
app.use(cors());
app.use(express.json({ limit: '50mb' })); 
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// --- Nodemailer Config ---
const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false, 
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// --- AUTH ROUTES ---

app.post('/api/signup', async (req, res) => {
    const { username, email, password } = req.body;
    try {
        const newUser = new User({ username, email, password });
        await newUser.save();
        res.status(201).json({ message: "User registered successfully!" });
    } catch (err) { 
        res.status(400).json({ error: "Email already exists" }); 
    }
});

app.post('/api/send-otp', async (req, res) => {
    const { email } = req.body;
    try {
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const user = await User.findOneAndUpdate({ email }, { otp }, { new: true });
        
        if (!user) return res.status(404).json({ error: "User not found" });

        await transporter.sendMail({
            from: `"Smart Campus" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: `Login OTP: ${otp}`,
            html: `<h2 style="color: #4f46e5;">OTP: ${otp}</h2>`
        });

        res.json({ message: "OTP sent" });
    } catch (error) {
        res.status(500).json({ error: "Failed to send OTP" });
    }
});

app.post('/api/verify-otp', async (req, res) => {
    const { email, otp } = req.body;
    try {
        const user = await User.findOne({ email, otp });
        if (user) {
            user.otp = ""; 
            await user.save();
            res.json({ 
                success: true, 
                name: user.username, 
                email: user.email 
            });
        } else {
            res.status(400).json({ error: "Invalid OTP" });
        }
    } catch (error) {
        res.status(500).json({ error: "Verification failed" });
    }
});

// --- USER PROFILE ROUTES ---

app.get('/api/user/:email', async (req, res) => {
    try {
        const user = await User.findOne({ email: req.params.email });
        if (!user) return res.status(404).json({ error: "User not found" });
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: "Error fetching profile" });
    }
});

// UPDATE PROFILE AND UPDATE CONTACT ON ALL POSTS
app.put('/api/user/update', async (req, res) => {
    try {
        const { email, branch, year, contact } = req.body;

        // 1. Update the User profile
        const updatedUser = await User.findOneAndUpdate(
            { email },
            { branch, year, contact },
            { new: true }
        );

        // 2. IMPORTANT: Update the contact number on all existing items by this user
        // This ensures old posts show the NEW number immediately
        await Item.updateMany(
            { uploader: updatedUser.username },
            { $set: { contact: contact } }
        );

        res.json(updatedUser);
    } catch (err) {
        res.status(500).json({ error: "Failed to update profile and posts" });
    }
});

// DELETE USER AND ALL THEIR DATA
app.delete('/api/user/delete/:email', async (req, res) => {
    try {
        const { email } = req.params;

        // 1. Find the user to get the username
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ error: "User not found" });

        // 2. Delete all items uploaded by this username
        await Item.deleteMany({ uploader: user.username });

        // 3. Delete the user
        await User.findOneAndDelete({ email });

        res.json({ success: true, message: "User and all posts wiped successfully." });
    } catch (err) {
        res.status(500).json({ error: "Server error during deletion" });
    }
});
// --- LOST & FOUND ROUTES ---

app.get('/api/items', async (req, res) => {
    try {
        const items = await Item.find().sort({ _id: -1 }); 
        res.json(items);
    } catch (err) {
        res.status(500).json({ message: "Error fetching items" });
    }
});

app.post('/api/items', async (req, res) => {
    try {
        // Add 'contact' to the destructuring
        const { type, image, uploader, description, date, contact } = req.body;
        const newItem = new Item({ 
            type, 
            category: req.body.category || "Others",
            image, 
            uploader, 
            description, 
            date,
            contact: contact || "Not Provided" // Ensure contact is saved
        });
        await newItem.save();
        res.status(201).json(newItem);
    } catch (err) {
        res.status(500).json({ error: "Upload failed" });
    }
});
app.delete('/api/items/:id', async (req, res) => {
    try {
        await Item.findByIdAndDelete(req.params.id);
        res.json({ message: "Deleted" });
    } catch (err) {
        res.status(500).json({ message: "Delete failed" });
    }
});

// --- Database Connection ---
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        app.listen(5000, () => console.log("🚀 Server running on port 5000"));
    })
    .catch(err => console.error("MongoDB Connection Error:", err));