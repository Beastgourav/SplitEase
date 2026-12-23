
require("dotenv").config({ path: ".env.test" });

const request = require("supertest");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = require("../app");

const User = require("../models/User");
const Group = require("../models/Group");

describe("SplitEase Group API Integration Tests", () => {
    let token;
    let userIds;

    beforeAll(async () => {
        await mongoose.connect(process.env.MONGO_URI);

        await Promise.all([
            User.deleteMany({}),
            Group.deleteMany({})
        ]);

        const password = await bcrypt.hash("test123", 10);

        const users = await User.insertMany([
            { name: "Group Amit", email: "groupamit@example.com", password },
            { name: "Group Riya", email: "groupriya@example.com", password },
            { name: "Group Mohit", email: "groupmohit@example.com", password }
        ]);

        userIds = users.map(user => user._id);

        token = jwt.sign(
            { id: userIds[0] },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );
    }, 30000);

    afterAll(async () => {
        await mongoose.disconnect();
    }, 30000);

    test("should create a group with creator automatically included", async () => {
        const response = await request(app)
            .post("/api/groups")
            .set("Authorization", `Bearer ${token}`)
            .send({
                name: "Goa Trip",
                memberIds: [userIds[1].toString()]
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.group.members).toHaveLength(2);
    });

    test("should remove duplicate member IDs", async () => {
        const response = await request(app)
            .post("/api/groups")
            .set("Authorization", `Bearer ${token}`)
            .send({
                name: "Duplicate Test",
                memberIds: [
                    userIds[1].toString(),
                    userIds[1].toString()
                ]
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.group.members).toHaveLength(2);
    });

    test("should reject an empty group name", async () => {
        const response = await request(app)
            .post("/api/groups")
            .set("Authorization", `Bearer ${token}`)
            .send({
                name: "   ",
                memberIds: [userIds[1].toString()]
            });

        expect(response.statusCode).toBe(400);
    });

    test("should reject a non-string group name", async () => {
        const response = await request(app)
            .post("/api/groups")
            .set("Authorization", `Bearer ${token}`)
            .send({
                name: 123,
                memberIds: [userIds[1].toString()]
            });

        expect(response.statusCode).toBe(400);
    });

    test("should reject memberIds when it is not an array", async () => {
        const response = await request(app)
            .post("/api/groups")
            .set("Authorization", `Bearer ${token}`)
            .send({
                name: "Invalid Members",
                memberIds: "some-user-id"
            });

        expect(response.statusCode).toBe(400);
    });

    test("should reject non-string member IDs", async () => {
        const response = await request(app)
            .post("/api/groups")
            .set("Authorization", `Bearer ${token}`)
            .send({
                name: "Invalid Member Type",
                memberIds: [123]
            });

        expect(response.statusCode).toBe(400);
    });

    test("should reject invalid MongoDB member IDs", async () => {
        const response = await request(app)
            .post("/api/groups")
            .set("Authorization", `Bearer ${token}`)
            .send({
                name: "Invalid ID",
                memberIds: ["invalid-id"]
            });

        expect(response.statusCode).toBe(400);
    });

    test("should reject users who do not exist", async () => {
        const response = await request(app)
            .post("/api/groups")
            .set("Authorization", `Bearer ${token}`)
            .send({
                name: "Unknown User",
                memberIds: ["507f1f77bcf86cd799439011"]
            });

        expect(response.statusCode).toBe(400);
    });

    test("should reject a group with fewer than two members", async () => {
        const response = await request(app)
            .post("/api/groups")
            .set("Authorization", `Bearer ${token}`)
            .send({
                name: "Only Creator",
                memberIds: []
            });

        expect(response.statusCode).toBe(400);
    });
});
