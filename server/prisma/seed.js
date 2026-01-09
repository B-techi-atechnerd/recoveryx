const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    const salt = await bcrypt.genSalt(10);
    const password = await bcrypt.hash('password123', salt);

    // Upsert Admin
    const admin = await prisma.user.upsert({
        where: { username: 'admin' },
        update: {},
        create: {
            username: 'admin',
            password: password,
            role: 'ADMIN',
            name: 'Vikram Singh (Admin)'
        },
    });

    // Upsert DCA Manager
    const manager = await prisma.user.upsert({
        where: { username: 'manager_steve' },
        update: {},
        create: {
            username: 'manager_steve',
            password: password,
            role: 'DCA_MANAGER',
            name: 'Steve Rogers (Manager)'
        },
    });

    // Create DCA Agents
    const agents = [
        { username: 'agent_riyan', name: 'Riyan (DCA)' },
        { username: 'agent_kriti', name: 'Kriti (DCA)' },
        { username: 'agent_abhishikta', name: 'Abhishikta (DCA)' }
    ];

    const dcaUsers = [];
    for (const a of agents) {
        const u = await prisma.user.upsert({
            where: { username: a.username },
            update: {},
            create: {
                username: a.username,
                password: password,
                role: 'DCA',
                name: a.name
            }
        });
        dcaUsers.push(u);
    }

    // Clear existing works to avoid duplicates and ensure fresh data
    // await prisma.work.deleteMany({});

    // Realistic Work Data (15 entries)
    // ... Work creation logic commented out to preserve existing data and avoid FK errors ...
    /*
    const indianCases = [
        ...
    ];

    for (const c of indianCases) {
        ...
    }
    */

    console.log(`Seeded Manager user successfully.`);
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error(e);
        await prisma.$disconnect();
        process.exit(1);
    });
