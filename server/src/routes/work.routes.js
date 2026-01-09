const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Middleware to verify token would go here (skip for demo speed, trust the client for now or implement later)

// GET /api/works - Get all works (Admin) or assigned (DCA)
router.get('/', async (req, res) => {
    const { userId, role } = req.query; // Simple query param auth for now

    try {
        // If role is DCA, filter by assignedToId.
        // If role is DCA, filter by assignedToId.
        // If role is ADMIN or DCA_MANAGER, show ALL works (empty where).
        let where = {};
        if (role === 'DCA' && userId) {
            where = { assignedToId: userId };
        }

        const works = await prisma.work.findMany({
            where,
            include: {
                assignedTo: {
                    select: { username: true, name: true }
                },
                proofs: true,
                remarks: true
            },
            orderBy: { createdAt: 'desc' }
        });

        res.json(works);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/works - Create new work
router.post('/', async (req, res) => {
    const { title, description, priority, dueDate, assignedToId, caseId, createdBy, amount, currency } = req.body;
    console.log('Creating work with body:', req.body);
    console.log('Parsed amount:', parseFloat(amount), 'Raw amount:', amount);

    try {
        const work = await prisma.work.create({
            data: {
                title,
                description,
                priority,
                dueDate: isNaN(new Date(dueDate).getTime()) ? new Date() : new Date(dueDate),
                assignedToId,
                caseId,
                status: 'Pending',
                amount: parseFloat(amount) || 0,
                currency: currency || 'INR'
            },
            include: {
                assignedTo: true
            }
        });

        // Audit Log
        await prisma.auditLog.create({
            data: {
                userId: createdBy, // Admin ID
                userRole: 'ADMIN',
                action: 'CREATE_WORK',
                workId: work.id,
                caseId: caseId,
                details: `Created work: ${title}`
            }
        });

        // Real-time Emit
        if (req.io) {
            req.io.emit('new_work', work);
        }

        res.json(work);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/works/users/dca - Get all DCA users for assignment
router.get('/users/dca', async (req, res) => {
    try {
        const dcas = await prisma.user.findMany({
            where: { role: 'DCA' },
            select: { id: true, username: true, name: true }
        });
        res.json(dcas);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// PUT /api/works/:id - Update work details
router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { title, description, priority, dueDate, assignedToId, amount, currency, userId } = req.body;

    try {
        const work = await prisma.work.update({
            where: { id },
            data: {
                title,
                description,
                priority,
                dueDate: isNaN(new Date(dueDate).getTime()) ? new Date() : new Date(dueDate),
                assignedToId,
                amount: parseFloat(amount) || 0,
                currency: currency || 'INR'
            },
            include: {
                assignedTo: true,
                proofs: true,
                remarks: true
            }
        });

        // Audit Log
        await prisma.auditLog.create({
            data: {
                userId: userId || 'SYSTEM',
                userRole: 'ADMIN',
                action: 'UPDATE_WORK',
                workId: id,
                caseId: work.caseId,
                details: `Updated work details for: ${title}`
            }
        });

        if (req.io) {
            req.io.emit('work_updated', work);
        }

        res.json(work);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// PATCH /api/works/:id/status - Update work status
router.patch('/:id/status', async (req, res) => {
    const { id } = req.params;
    const { status, userId, role } = req.body;

    try {
        const work = await prisma.work.update({
            where: { id },
            data: { status },
            include: { assignedTo: true, proofs: true, remarks: true }
        });

        // Audit Log
        await prisma.auditLog.create({
            data: {
                userId: userId,
                userRole: role,
                action: 'UPDATE_STATUS',
                workId: id,
                caseId: work.caseId,
                details: `Status changed to ${status}`
            }
        });

        if (req.io) {
            req.io.emit('work_updated', work);
        }

        res.json(work);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/works/:id/proof - Add proof (metadata)
router.post('/:id/proof', async (req, res) => {
    const { id } = req.params;
    const { fileUrl, fileType, fileName, userId, role } = req.body;

    try {
        const proof = await prisma.proof.create({
            data: {
                workId: id,
                fileUrl,
                fileType,
                fileName
            }
        });

        // Fetch updated work to emit
        const work = await prisma.work.findUnique({
            where: { id },
            include: { assignedTo: true, proofs: true, remarks: true }
        });

        // Audit Log
        await prisma.auditLog.create({
            data: {
                userId: userId,
                userRole: role,
                action: 'UPLOAD_PROOF',
                workId: id,
                caseId: work.caseId,
                details: `Uploaded ${fileType}: ${fileName}`
            }
        });

        if (req.io) {
            req.io.emit('work_updated', work);
        }

        res.json(work);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE /api/works/:id/proof/:proofId - Delete proof
router.delete('/:id/proof/:proofId', async (req, res) => {
    const { id, proofId } = req.params;
    const { userId, role } = req.body; // Pass in body for now, or could use query/auth middleware

    try {
        const proof = await prisma.proof.findUnique({ where: { id: proofId } });
        if (!proof) return res.status(404).json({ message: 'Proof not found' });

        await prisma.proof.delete({ where: { id: proofId } });

        const work = await prisma.work.findUnique({
            where: { id },
            include: { assignedTo: true, proofs: true, remarks: true }
        });

        // Audit Log
        await prisma.auditLog.create({
            data: {
                userId: userId || 'SYSTEM',
                userRole: role || 'UNKNOWN',
                action: 'DELETE_PROOF',
                workId: id,
                caseId: work.caseId,
                details: `Deleted ${proof.fileType}: ${proof.fileName}`
            }
        });

        if (req.io) {
            req.io.emit('work_updated', work);
        }

        res.json(work);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/works/:id/remark - Add remark
router.post('/:id/remark', async (req, res) => {
    const { id } = req.params;
    const { content, userId, role } = req.body;

    try {
        await prisma.remark.create({
            data: {
                workId: id,
                content,
                userId
            }
        });

        const work = await prisma.work.findUnique({
            where: { id },
            include: { assignedTo: true, proofs: true, remarks: true }
        });

        // Audit Log
        await prisma.auditLog.create({
            data: {
                userId: userId,
                userRole: role,
                action: 'ADD_REMARK',
                workId: id,
                caseId: work.caseId,
                details: `Added remark: ${content.substring(0, 50)}...`
            }
        });

        if (req.io) {
            req.io.emit('work_updated', work);
        }

        res.json(work);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

// DELETE /api/works/:id - Delete work (Admin)
router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    const { userId } = req.query; // Admin ID for auditing

    try {
        // Fetch work first for audit log details
        const work = await prisma.work.findUnique({
            where: { id }
        });

        if (!work) {
            return res.status(404).json({ message: 'Work not found' });
        }

        // Delete associated records first (Prisma transaction)
        await prisma.$transaction([
            prisma.proof.deleteMany({ where: { workId: id } }),
            prisma.remark.deleteMany({ where: { workId: id } }),
            prisma.work.delete({ where: { id } })
        ]);

        // Audit Log
        await prisma.auditLog.create({
            data: {
                userId: userId || 'SYSTEM',
                userRole: 'ADMIN',
                action: 'DELETE_WORK',
                workId: id,
                caseId: work.caseId,
                details: `Deleted work: ${work.title}`
            }
        });

        if (req.io) {
            req.io.emit('work_deleted', id);
        }

        res.json({ message: 'Work deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
