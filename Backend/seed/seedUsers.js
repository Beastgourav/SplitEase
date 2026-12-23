
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const connectDB = require("../config/db");
const User = require("../models/User");

const seedUsers = async () => {
    try {
        await connectDB();

        const users = [
            {
                name: "Amit",
                email: "amit@example.com",
                password: "amit123"
            },
            {
                name: "Riya",
                email: "riya@example.com",
                password: "riya123"
            },
            {
                name: "Mohit",
                email: "mohit@example.com",
                password: "mohit123"
            }
        ];

        for (const user of users) {
            const hashedPassword = await bcrypt.hash(user.password, 10);

            await User.updateOne(
                { email: user.email },
                {
                    $set: {
                        name: user.name,
                        password: hashedPassword
                    }
                },
                { upsert: true }
            );
        }

        console.log("Three demo users seeded successfully");
    } catch (error) {
        console.error("Seeding failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

seedUsers();
