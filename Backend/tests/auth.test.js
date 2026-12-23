
const request = require("supertest");
const app = require("../app");

describe("Authentication and Authorization", () => {

    test("should reject group access without a token", async () => {
        const response = await request(app)
            .get("/api/groups");

        expect(response.statusCode).toBe(401);
        expect(response.body.success).toBe(false);
    });

    test("should reject an invalid JWT token", async () => {
        const response = await request(app)
            .get("/api/groups")
            .set("Authorization", "Bearer invalid_token");

        expect(response.statusCode).toBe(401);
        expect(response.body.success).toBe(false);
    });

    test("should reject login when email and password are missing", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({});

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

});
