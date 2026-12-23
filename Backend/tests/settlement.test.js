const simplifySettlements = require("../utils/settlement");

describe("Settlement Algorithm", () => {

    test("should settle one creditor and two debtors", () => {
        const balances = [
            { userId: "amit", name: "Amit", balance: 100000 },
            { userId: "riya", name: "Riya", balance: -50000 },
            { userId: "mohit", name: "Mohit", balance: -50000 }
        ];

        const result = simplifySettlements(balances);

        expect(result).toHaveLength(2);

        expect(result[0].from.name).toBe("Riya");
        expect(result[0].to.name).toBe("Amit");
        expect(result[0].amount).toBe(50000);

        expect(result[1].from.name).toBe("Mohit");
        expect(result[1].to.name).toBe("Amit");
        expect(result[1].amount).toBe(50000);
    });

    test("should return empty settlements when everyone is settled", () => {
        const balances = [
            { userId: "amit", name: "Amit", balance: 0 },
            { userId: "riya", name: "Riya", balance: 0 }
        ];

        const result = simplifySettlements(balances);

        expect(result).toHaveLength(0);
    });

    test("should minimize transactions for two creditors and two debtors", () => {
        const balances = [
            { userId: "amit", name: "Amit", balance: 7000 },
            { userId: "riya", name: "Riya", balance: 3000 },
            { userId: "mohit", name: "Mohit", balance: -4000 },
            { userId: "sara", name: "Sara", balance: -6000 }
        ];

        const result = simplifySettlements(balances);

        const totalSettled = result.reduce(
            (sum, transaction) => sum + transaction.amount,
            0
        );

        expect(totalSettled).toBe(10000);
        expect(result).toHaveLength(3);
    });

});