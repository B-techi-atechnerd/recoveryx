const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey_change_in_prod';

// POST /api/auth/login
router.post('/login', async (req, res) => {
    console.log('Login request body:', req.body);
    console.log('Login request headers:', req.header('Content-Type'));
    const { username, password } = req.body;

    try {
        const user = await prisma.user.findUnique({
            where: { username }
        });

        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        if (user.isBlocked) {
            return res.status(403).json({ message: 'Account is blocked. Contact administrator.' });
        }

        // 1. Try Plain Text Match
        if (password === user.password) {
            // Password matches plain text
        } else {
            // 2. Fallback to Bcrypt for legacy hashed passwords
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.status(401).json({ message: 'Invalid credentials' });
            }
        }

        // Create Token
        const token = jwt.sign(
            { id: user.id, role: user.role, username: user.username },
            JWT_SECRET,
            { expiresIn: '1d' }
        );

        // Audit Log Login
        await prisma.auditLog.create({
            data: {
                userId: user.id,
                userRole: user.role,
                action: 'LOGIN',
                details: 'User logged in'
            }
        });

        res.json({
            token,
            user: {
                id: user.id,
                username: user.username,
                role: user.role,
                name: user.name
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/auth/register - Admin creates new DCA agent
router.post('/register', async (req, res) => {
    const { username, password, name, role } = req.body;
    const { adminId } = req.query; // For auditing

    try {
        // Unique Username Logic
        let uniqueUsername = username;
        let counter = 1;
        while (await prisma.user.findUnique({ where: { username: uniqueUsername } })) {
            uniqueUsername = `${username}${counter}`;
            counter++;
        }

        // Use the unique username
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await prisma.user.create({
            data: {
                username: uniqueUsername,
                password: hashedPassword,
                name,
                role: role || 'DCA'
            }
        });

        // Audit Log
        await prisma.auditLog.create({
            data: {
                userId: adminId || 'SYSTEM',
                userRole: 'ADMIN',
                action: 'CREATE_USER',
                details: `Registered new ${newUser.role}: ${newUser.username}`
            }
        });

        res.status(201).json({
            id: newUser.id,
            username: newUser.username,
            name: newUser.name,
            role: newUser.role
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/auth/agents - List all DCA agents with performance metrics
router.get('/agents', async (req, res) => {
    try {
        const agents = await prisma.user.findMany({
            where: { role: 'DCA' },
            select: {
                id: true,
                username: true,
                name: true,
                role: true,
                isBlocked: true,
                createdAt: true,
                works: {
                    select: {
                        status: true
                    }
                }
            }
        });

        const formattedAgents = agents.map(agent => ({
            id: agent.id,
            username: agent.username,
            name: agent.name,
            role: agent.role,
            isBlocked: agent.isBlocked,
            joinedDate: agent.createdAt,
            activeCases: agent.works.filter(w => w.status !== 'Completed').length,
            completedCases: agent.works.filter(w => w.status === 'Completed').length,
            totalCases: agent.works.length
        }));

        res.json(formattedAgents);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/auth/managers - List all DCA Managers
router.get('/managers', async (req, res) => {
    try {
        const managers = await prisma.user.findMany({
            where: { role: 'DCA_MANAGER' },
            select: {
                id: true,
                username: true,
                name: true,
                role: true,
                createdAt: true,
                isBlocked: true
            }
        });
        res.json(managers);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// PATCH /api/auth/users/:id/block - Toggle block status
router.patch('/users/:id/block', async (req, res) => {
    const { id } = req.params;
    const { isBlocked } = req.body;

    try {
        const user = await prisma.user.update({
            where: { id },
            data: { isBlocked },
            select: { id: true, username: true, isBlocked: true }
        });

        res.json(user);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE /api/auth/users/:id - Delete agent (with work reassignment)
router.delete('/users/:id', async (req, res) => {
    const { id } = req.params;

    try {
        const userToDelete = await prisma.user.findUnique({ where: { id } });
        if (!userToDelete) return res.status(404).json({ message: 'User not found' });

        // Find an Admin to reassign work to
        const admin = await prisma.user.findFirst({
            where: { role: 'ADMIN' }
        });

        if (!admin) return res.status(500).json({ message: 'No Admin found to reassign work' });

        // Reassign all works from this agent to the Admin
        await prisma.work.updateMany({
            where: { assignedToId: id },
            data: { assignedToId: admin.id }
        });

        // Delete the user
        await prisma.user.delete({ where: { id } });

        res.json({ message: 'User deleted and work reassigned to Admin' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});



// PATCH /api/auth/users/:id/reset-password - Admin resets agent password
router.patch('/users/:id/reset-password', async (req, res) => {
    const { id } = req.params;
    const { password } = req.body;

    if (!password) return res.status(400).json({ message: 'Password is required' });

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        await prisma.user.update({
            where: { id },
            data: { password: hashedPassword }
        });
        res.json({ message: 'Password updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
