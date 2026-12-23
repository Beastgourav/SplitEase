
const simplifySettlements = (balances) => {
    // Separate people who must receive and pay money
    const creditors = [];
    const debtors = [];

    balances.forEach(member => {
        if (member.balance > 0) {
            creditors.push({
                userId: member.userId,
                name: member.name,
                amount: member.balance
            });
        } else if (member.balance < 0) {
            debtors.push({
                userId: member.userId,
                name: member.name,
                amount: Math.abs(member.balance)
            });
        }
    });

    const settlements = [];

    let creditorIndex = 0;
    let debtorIndex = 0;

    // Match debtors with creditors
    while (
        creditorIndex < creditors.length &&
        debtorIndex < debtors.length
    ) {
        const creditor = creditors[creditorIndex];
        const debtor = debtors[debtorIndex];

        // Find the smaller amount
        const amount = Math.min(
            creditor.amount,
            debtor.amount
        );

        // Create a transaction
        settlements.push({
            from: {
                userId: debtor.userId,
                name: debtor.name
            },
            to: {
                userId: creditor.userId,
                name: creditor.name
            },
            amount
        });

        // Update remaining balances
        creditor.amount -= amount;
        debtor.amount -= amount;

        // Move to the next creditor if fully settled
        if (creditor.amount === 0) {
            creditorIndex++;
        }

        // Move to the next debtor if fully settled
        if (debtor.amount === 0) {
            debtorIndex++;
        }
    }

    return settlements;
};

module.exports = simplifySettlements;
