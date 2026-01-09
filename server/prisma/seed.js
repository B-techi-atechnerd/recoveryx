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
    await prisma.work.deleteMany({});

    // Realistic Work Data (15 entries)
    const indianCases = [
        { title: "Vehicle Loan Recovery - Delhi NCR", amount: 450000, currency: "INR", priority: "High", caseId: "IN-DL-402", agentIdx: 0 },
        { title: "Business Credit Recovery - Mumbai", amount: 1200000, currency: "INR", priority: "Critical", caseId: "IN-MH-901", agentIdx: 1 },
        { title: "Personal Loan Default - Bangalore", amount: 75000, currency: "INR", priority: "Medium", caseId: "IN-KA-212", agentIdx: 2 },
        { title: "International Invoice Collection", amount: 5500, currency: "USD", priority: "High", caseId: "US-IN-001", agentIdx: 0 },
        { title: "Asset Retrieval - Chennai Port", amount: 890000, currency: "INR", priority: "Critical", caseId: "IN-TN-556", agentIdx: 1 },
        { title: "Credit Card Overdue - Hyderabad", amount: 125000, currency: "INR", priority: "Low", caseId: "IN-TS-882", agentIdx: 2 },
        { title: "Micro-finance Recovery - Pune", amount: 35000, currency: "INR", priority: "Medium", caseId: "IN-MH-112", agentIdx: 0 },
        { title: "Software License Debt - Gurgaon", amount: 8500, currency: "USD", priority: "High", caseId: "US-IN-505", agentIdx: 1 },
        { title: "Equipment Repo - Kolkata", amount: 670000, currency: "INR", priority: "Critical", caseId: "IN-WB-334", agentIdx: 2 },
        { title: "Mortgage Overdue - Ahmedabad", amount: 2500000, currency: "INR", priority: "High", caseId: "IN-GJ-771", agentIdx: 0 },
        { title: "Unpaid Consultancy Fees - Noida", amount: 4500, currency: "USD", priority: "Medium", caseId: "US-IN-992", agentIdx: 1 },
        { title: "Home Loan Recovery - Jaipur", amount: 3500000, currency: "INR", priority: "High", caseId: "IN-RJ-662", agentIdx: 2 },
        { title: "Commercial Debt - Chandigarh", amount: 1500000, currency: "INR", priority: "Critical", caseId: "IN-CH-119", agentIdx: 0 },
        { title: "Export Payment Collection", amount: 12000, currency: "USD", priority: "High", caseId: "UK-IN-442", agentIdx: 1 },
        { title: "Education Loan Default - Kerala", amount: 220000, currency: "INR", priority: "Medium", caseId: "IN-KL-303", agentIdx: 2 }
    ];

    for (const c of indianCases) {
        await prisma.work.create({
            data: {
                caseId: c.caseId,
                title: c.title,
                description: `Recovery process for ${c.caseId}. Action required for amount ${c.amount} ${c.currency}.`,
                priority: c.priority,
                status: "Pending",
                dueDate: new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000), // Random date within 30 days
                amount: c.amount,
                currency: c.currency,
                assignedToId: dcaUsers[c.agentIdx].id
            }
        });
    }

    console.log(`Seeded ${indianCases.length} realistic cases.`);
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
