
const mongoose = require("mongoose");
const Expense = require("../models/Expense");

describe("Expense Model Validation", () => {
    const user1 = new mongoose.Types.ObjectId();
    const user2 = new mongoose.Types.ObjectId();

    const validExpense = () => ({
        groupId: new mongoose.Types.ObjectId(),
        description: "Hotel Booking",
        amount: 10000,
        paidBy: user1,
        splits: [
            { userId: user1, shareAmount: 5000 },
            { userId: user2, shareAmount: 5000 }
        ]
    });

    test("should accept a valid expense", () => {
        const expense = new Expense(validExpense());

        const error = expense.validateSync();

        expect(error).toBeUndefined();
    });

    test("should reject duplicate users in splits", () => {
        const data = validExpense();

        data.splits = [
            { userId: user1, shareAmount: 5000 },
            { userId: user1, shareAmount: 5000 }
        ];

        const expense = new Expense(data);
        const error = expense.validateSync();

        expect(error).toBeDefined();
        expect(error.errors.splits).toBeDefined();
    });

    test("should reject shares that do not equal expense amount", () => {
        const data = validExpense();

        data.splits[0].shareAmount = 4000;

        const expense = new Expense(data);
        const error = expense.validateSync();

        expect(error).toBeDefined();
        expect(error.errors.splits).toBeDefined();
    });

    test("should reject decimal expense amounts", () => {
        const data = validExpense();
        data.amount = 1000.5;

        const expense = new Expense(data);
        const error = expense.validateSync();

        expect(error).toBeDefined();
    });
});
