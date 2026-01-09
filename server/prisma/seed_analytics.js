const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('Seeding analytics data...');

    // 1. Find Admin and DCA
    const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
    const dca = await prisma.user.findFirst({ where: { role: 'DCA' } });

    if (!admin || !dca) {
        console.error('Error: ensure at least one ADMIN and one DCA user exist.');
        return;
    }

    const caseTypes = [
        'Credit Card Default',
        'Personal Loan Recovery',
        'Auto Loan Default',
        'Mortgage Arrears',
        'SME Business Loan',
        'Medical Debt'
    ];

    const statuses = ['Pending', 'In Progress', 'Submitted', 'Completed'];
    const priorities = ['Low', 'Medium', 'High', 'Critical'];
    const currencies = ['USD', 'INR', 'EUR', 'GBP'];

    // Cleanup existing works if needed, or just append. Let's append.

    const worksToCreate = [];

    for (let i = 0; i < 20; i++) {
        const randomType = caseTypes[Math.floor(Math.random() * caseTypes.length)];
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
        const randomPriority = priorities[Math.floor(Math.random() * priorities.length)];
        const randomCurrency = currencies[Math.floor(Math.random() * currencies.length)];
        const randomAmount = Math.floor(Math.random() * 50000) + 1000;

        // Random dates: createdAt between 30 days ago and now
        const pastDate = new Date();
        pastDate.setDate(pastDate.getDate() - Math.floor(Math.random() * 30));

        // Due date: between 10 days ago and 20 days future
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + (Math.floor(Math.random() * 30) - 10));

        worksToCreate.push({
            caseId: `CASE-${2024}-${1000 + i}`,
            title: `${randomType} - ${1000 + i}`,
            description: `Recovery process for ${randomType} case #${1000 + i}. Customer contact required.`,
            priority: randomPriority,
            status: randomStatus,
            dueDate: dueDate,
            amount: parseFloat(randomAmount.toFixed(2)),
            currency: randomCurrency,
            assignedToId: dca.id,
            createdAt: pastDate,
            updatedAt: new Date() // Now
        });
    }

    for (const work of worksToCreate) {
        await prisma.work.create({ data: work });
    }

    console.log(`Seeded ${worksToCreate.length} cases successfully.`);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
