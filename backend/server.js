const express = require('express');
const mongoose = require('mongoose');
const nodemailer = require('nodemailer');
const cors = require('cors');
// 1. Import the model from your separate file
const Item = require('./models/Item'); 
require('dotenv').config();

const app = express();

// --- Middleware Configuration ---
app.use(cors());
// Increased limits to handle Base64 images
app.use(express.json({ limit: '50mb' })); 
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// --- MongoDB User Schema (Keep this here if not in a separate file) ---
const UserSchema = new mongoose.Schema({
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }, 
    otp: { type: String } 
});
const User = mongoose.model('User', UserSchema);

// NOTE: ItemSchema and Item model were removed from here because 
// they are already imported from './models/Item'.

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

transporter.verify((error, success) => {
    if (error) {
        console.log("❌ Email Auth Error. Check your App Password.");
    } else {
        console.log("✅ Server is ready to send emails");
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
        res.status(400).json({ error: "Email already exists or invalid data" }); 
    }
});

app.post('/api/send-otp', async (req, res) => {
    const { email } = req.body;
    try {
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const user = await User.findOneAndUpdate({ email }, { otp }, { new: true });
        
        if (!user) {
            return res.status(404).json({ error: "User not found. Please sign up first." });
        }

        await transporter.sendMail({
            from: `"Smart Campus Support" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: `Your Smart Campus Login OTP: ${otp}`,
            text: `Hello, Your verification code for Smart Campus is ${otp}`,
            html: `
                <div style="font-family: sans-serif; max-width: 500px; margin: auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
                    <h2 style="color: #4f46e5; text-align: center;">Smart Campus</h2>
                    <p>Use the following One-Time Password (OTP) to complete your login:</p>
                    <div style="text-align: center; margin: 30px 0;">
                        <span style="font-size: 32px; font-weight: bold; color: #4f46e5; background: #f3f4f6; padding: 10px 20px; border-radius: 5px;">${otp}</span>
                    </div>
                </div>`
        });

        console.log(`📩 OTP for ${email} is: ${otp}`);
        res.json({ message: "OTP sent to email" });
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
            res.json({ success: true, message: "Login Successful", username: user.username });
        } else {
            res.status(400).json({ error: "Invalid OTP" });
        }
    } catch (error) {
        res.status(500).json({ error: "Verification failed" });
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
        // Included description here!
        const { type, image, uploader, description, date } = req.body;
        
        if (!image) return res.status(400).json({ error: "Image is required" });

        const newItem = new Item({
            type,
            image,
            uploader,
            description, // Now saving the description provided by user
            date: date || new Date().toLocaleString()
        });

        await newItem.save();
        res.status(201).json(newItem);
    } catch (err) {
        console.error("Save Error:", err);
        res.status(500).json({ error: "Failed to save item to database" });
    }
});

app.delete('/api/items/:id', async (req, res) => {
    try {
        await Item.findByIdAndDelete(req.params.id);
        res.json({ message: "Item deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: "Delete failed" });
    }
});

// --- Database Connection ---
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        app.listen(5000, () => {
            console.log("------------------------------------");
            console.log("🚀 Server running on port 5000");
            console.log("🍃 MongoDB connected successfully");
            console.log("------------------------------------");
        });
    })
    .catch(err => console.error("MongoDB connection error:", err));