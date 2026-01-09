const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkProofs() {
    const proofs = await prisma.proof.findMany({
        take: 5,
        orderBy: { uploadedAt: 'desc' }
    });
    console.log('Latest Proofs:', JSON.stringify(proofs, null, 2));
}

checkProofs()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
