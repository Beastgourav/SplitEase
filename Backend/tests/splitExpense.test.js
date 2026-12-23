
const calculateEqualSplit = require("../utils/splitExpense");

describe("Equal Expense Splitting", () => {

    test("should split equally among three members", () => {
        const members = ["amit", "riya", "mohit"];

        const result = calculateEqualSplit(150000, members);

        expect(result).toHaveLength(3);
        expect(result.map(split => split.shareAmount))
            .toEqual([50000, 50000, 50000]);
    });

    test("should distribute remainder without losing paise", () => {
        const members = ["amit", "riya", "mohit"];

        const result = calculateEqualSplit(10000, members);

        expect(result.map(split => split.shareAmount))
            .toEqual([3334, 3333, 3333]);

        const total = result.reduce(
            (sum, split) => sum + split.shareAmount,
            0
        );

        expect(total).toBe(10000);
    });

    test("should reject fewer than two members", () => {
        expect(() => calculateEqualSplit(10000, ["amit"]))
            .toThrow("At least two members are required");
    });

    test("should reject invalid amounts", () => {
        expect(() => calculateEqualSplit(0, ["amit", "riya"]))
            .toThrow();

        expect(() => calculateEqualSplit(100.5, ["amit", "riya"]))
            .toThrow();
    });

});
