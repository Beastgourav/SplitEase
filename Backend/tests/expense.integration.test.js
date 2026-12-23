
require("dotenv").config({ path: ".env.test" });

const request = require("supertest");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = require("../app");

const User = require("../models/User");
const Group = require("../models/Group");
const Expense = require("../models/Expense");

describe("SplitEase Expense API Integration Tests", () => {
    let token;
    let outsiderToken;
    let userIds;
    let groupId;

    beforeAll(async () => {
        await mongoose.connect(process.env.MONGO_URI);

        // Clear test database collections
        await Promise.all([
            User.deleteMany({}),
            Group.deleteMany({}),
            Expense.deleteMany({})
        ]);

        const password = await bcrypt.hash("test123", 10);

        // Create three group members and one outsider
        const users = await User.insertMany([
            { name: "Test Amit", email: "testamit@example.com", password },
            { name: "Test Riya", email: "testriya@example.com", password },
            { name: "Test Mohit", email: "testmohit@example.com", password },
            { name: "Test Outsider", email: "outsider@example.com", password }
        ]);

        userIds = users.map(user => user._id);

        // Generate JWT tokens
        token = jwt.sign(
            { id: userIds[0] },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        outsiderToken = jwt.sign(
            { id: userIds[3] },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );
    }, 30000);

    afterAll(async () => {
        await mongoose.disconnect();
    }, 30000);

    // 1. GROUP CREATION
    test("should create a group", async () => {
        const response = await request(app)
            .post("/api/groups")
            .set("Authorization", `Bearer ${token}`)
            .send({
                name: "Integration Test Trip",
                memberIds: userIds.slice(1, 3).map(id => id.toString())
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);

        groupId = response.body.group._id;

        expect(response.body.group.members).toHaveLength(3);
    });

    // 2. EQUAL EXPENSE CREATION
    test("should create an equal expense with correct paise distribution", async () => {
        const response = await request(app)
            .post(`/api/groups/${groupId}/expenses`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                description: "Test Hotel",
                amount: 10000,
                paidBy: userIds[0].toString()
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);

        const shares = response.body.expense.splits.map(
            split => split.shareAmount
        );

        expect(shares).toEqual([3334, 3333, 3333]);

        expect(
            shares.reduce((sum, share) => sum + share, 0)
        ).toBe(10000);
    });

    // 3. BALANCE AND SETTLEMENT CALCULATION
    test("should return correct balances and settlements", async () => {
        const response = await request(app)
            .get(`/api/groups/${groupId}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.statusCode).toBe(200);

        const balances = response.body.balances;

        expect(balances).toHaveLength(3);

        const totalBalance = balances.reduce(
            (sum, member) => sum + member.balance,
            0
        );

        expect(totalBalance).toBe(0);
        expect(response.body.settlements).toHaveLength(2);
    });

    // 4. AUTHORIZATION TESTS
    test("should prevent non-members from viewing a group", async () => {
        const response = await request(app)
            .get(`/api/groups/${groupId}`)
            .set("Authorization", `Bearer ${outsiderToken}`);

        expect(response.statusCode).toBe(403);
        expect(response.body.success).toBe(false);
    });

    test("should prevent non-members from adding expenses", async () => {
        const response = await request(app)
            .post(`/api/groups/${groupId}/expenses`)
            .set("Authorization", `Bearer ${outsiderToken}`)
            .send({
                description: "Unauthorized Expense",
                amount: 10000,
                paidBy: userIds[0].toString()
            });

        expect(response.statusCode).toBe(403);
        expect(response.body.success).toBe(false);
    });

    // 5. EXPENSE AMOUNT VALIDATION
    test("should reject an expense below ₹1", async () => {
        const response = await request(app)
            .post(`/api/groups/${groupId}/expenses`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                description: "Invalid Expense",
                amount: 50,
                paidBy: userIds[0].toString()
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("should reject an expense above ₹1,00,000", async () => {
        const response = await request(app)
            .post(`/api/groups/${groupId}/expenses`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                description: "Too Expensive",
                amount: 10000001,
                paidBy: userIds[0].toString()
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("should reject a decimal amount", async () => {
        const response = await request(app)
            .post(`/api/groups/${groupId}/expenses`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                description: "Decimal Expense",
                amount: 1500.5,
                paidBy: userIds[0].toString()
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    // 6. DESCRIPTION VALIDATION
    test("should reject an empty expense description", async () => {
        const response = await request(app)
            .post(`/api/groups/${groupId}/expenses`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                description: "   ",
                amount: 10000,
                paidBy: userIds[0].toString()
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    // 7. PAYER VALIDATION
    test("should reject an invalid payer ID", async () => {
        const response = await request(app)
            .post(`/api/groups/${groupId}/expenses`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                description: "Invalid Payer",
                amount: 10000,
                paidBy: "invalid-user-id"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("should reject a payer who is not a group member", async () => {
        const response = await request(app)
            .post(`/api/groups/${groupId}/expenses`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                description: "Outsider Payment",
                amount: 10000,
                paidBy: userIds[3].toString()
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    // 8. GROUP ID VALIDATION
    test("should reject an invalid group ID", async () => {
        const response = await request(app)
            .post("/api/groups/invalid-group-id/expenses")
            .set("Authorization", `Bearer ${token}`)
            .send({
                description: "Invalid Group Expense",
                amount: 10000,
                paidBy: userIds[0].toString()
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    // 9. ADDITIONAL DESCRIPTION VALIDATION
    test("should reject a non-string expense description", async () => {
        const response = await request(app)
            .post(`/api/groups/${groupId}/expenses`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                description: 123,
                amount: 10000,
                paidBy: userIds[0].toString()
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    // 10. ADDITIONAL PAYER VALIDATION
    test("should reject a non-string payer ID", async () => {
        const response = await request(app)
            .post(`/api/groups/${groupId}/expenses`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                description: "Test Expense",
                amount: 10000,
                paidBy: 123
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });
});
