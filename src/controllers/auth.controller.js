// src/controllers/auth.controller.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Admin, Vet, Client } = require('../models/index');
require('dotenv').config();

// ─── helper: generate JWT ─────────────────────────────────────────
const generateToken = (id, role) => {
    return jwt.sign(
        { id, role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
};

// ─── helper: pick the right model by role ────────────────────────
const getModelByRole = (role) => {
    switch (role) {
        case 'admin': return Admin;
        case 'vet': return Vet;
        case 'client': return Client;
        default: return null;
    }
};

// ─── Register Admin ───────────────────────────────────────────────
const registerAdmin = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existing = await Admin.findOne({ where: { email } });
        if (existing) {
            return res.status(409).json({ message: 'Email already registered' });
        }

        const password_hash = await bcrypt.hash(password, 12);
        const admin = await Admin.create({ name, email, password_hash });

        const token = generateToken(admin.id, 'admin');

        return res.status(201).json({
            message: 'Admin registered successfully',
            token,
            user: {
                id: admin.id,
                name: admin.name,
                email: admin.email,
                role: 'admin'
            }
        });

    } catch (error) {
        console.error('registerAdmin error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// ─── Register Vet (admin only) ────────────────────────────────────
const registerVet = async (req, res) => {
    try {
        const { first_name, last_name, email, password, phone, specialty } = req.body;

        const existing = await Vet.findOne({ where: { email } });
        if (existing) {
            return res.status(409).json({ message: 'Email already registered' });
        }

        const password_hash = await bcrypt.hash(password, 12);

        const vet = await Vet.create({
            admin_id: req.user.id,  // the admin creating this vet account
            first_name,
            last_name,
            email,
            password_hash,
            phone,
            specialty
        });

        const token = generateToken(vet.id, 'vet');

        return res.status(201).json({
            message: 'Vet registered successfully',
            token,
            user: {
                id: vet.id,
                first_name: vet.first_name,
                last_name: vet.last_name,
                email: vet.email,
                specialty: vet.specialty,
                role: 'vet'
            }
        });

    } catch (error) {
        console.error('registerVet error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// ─── Register Client ──────────────────────────────────────────────
const registerClient = async (req, res) => {
    try {
        const { first_name, last_name, email, password, phone, address, preferred_language } = req.body;

        const existing = await Client.findOne({ where: { email } });
        if (existing) {
            return res.status(409).json({ message: 'Email already registered' });
        }

        const password_hash = await bcrypt.hash(password, 12);

        const client = await Client.create({
            first_name,
            last_name,
            email,
            password_hash,
            phone,
            address,
            preferred_language
        });

        const token = generateToken(client.id, 'client');

        return res.status(201).json({
            message: 'Client registered successfully',
            token,
            user: {
                id: client.id,
                first_name: client.first_name,
                last_name: client.last_name,
                email: client.email,
                role: 'client'
            }
        });

    } catch (error) {
        console.error('registerClient error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// ─── Login (shared for all roles) ────────────────────────────────
const login = async (req, res) => {
    try {
        const { email, password, role } = req.body;

        const Model = getModelByRole(role);
        if (!Model) {
            return res.status(400).json({ message: 'Invalid role' });
        }

        const user = await Model.findOne({ where: { email } });
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // check is_active for vet and client
        if (user.is_active === false) {
            return res.status(403).json({ message: 'Account is deactivated' });
        }
        console.log('user found:', JSON.stringify(user.toJSON(), null, 2));
        console.log('password_hash value:', user.password_hash);
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const token = generateToken(user.id, role);

        // build response based on role
        const userData = role === 'admin'
            ? { id: user.id, name: user.name, email: user.email, role }
            : { id: user.id, first_name: user.first_name, last_name: user.last_name, email: user.email, role };

        return res.status(200).json({
            message: 'Login successful',
            token,
            user: userData
        });

    } catch (error) {
        console.error('login error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

// ─── Get current user (me) ────────────────────────────────────────
const getMe = async (req, res) => {
    try {
        const { id, role } = req.user;
        const Model = getModelByRole(role);

        const user = await Model.findByPk(id, {
            attributes: { exclude: ['password_hash'] }
        });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        return res.status(200).json({ user: { ...user.toJSON(), role } });

    } catch (error) {
        console.error('getMe error:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
};

module.exports = { registerAdmin, registerVet, registerClient, login, getMe };