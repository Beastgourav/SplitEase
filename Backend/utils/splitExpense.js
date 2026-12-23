
const calculateEqualSplit = (amount, members) => {
    const memberCount = members.length;

    if (!Number.isInteger(amount) || amount <= 0) {
        throw new Error("Amount must be a positive integer in paise");
    }

    if (memberCount < 2) {
        throw new Error("At least two members are required");
    }

    const baseShare = Math.floor(amount / memberCount);
    const remainder = amount % memberCount;

    return members.map((member, index) => ({
        userId: member,
        shareAmount: baseShare + (index < remainder ? 1 : 0)
    }));
};

module.exports = calculateEqualSplit;
