
const mongoose = require("mongoose");

// Schema for an individual member's expense share
const splitSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        shareAmount: {
            type: Number,
            required: true,
            min: 0,
            validate: {
                validator: Number.isInteger,
                message: "Share amount must be an integer"
            }
        }
    },
    {
        _id: false
    }
);

// Main Expense Schema
const expenseSchema = new mongoose.Schema(
    {
        groupId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Group",
            required: true
        },

        description: {
            type: String,
            required: true,
            trim: true,
            minlength: [1, "Expense description cannot be empty"]
        },

        // Amount is stored in integer paise
        // Minimum: 100 paise (₹1)
        // Maximum: 10000000 paise (₹1,00,000)
        amount: {
            type: Number,
            required: true,
            min: 100,
            max: 10000000,
            validate: {
                validator: Number.isInteger,
                message: "Amount must be an integer in paise"
            }
        },

        paidBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        splitType: {
            type: String,
            enum: ["equal"],
            default: "equal"
        },

        splits: {
            type: [splitSchema],
            required: true,

            validate: [
                // Validation 1: At least two members
                {
                    validator: function (splits) {
                        return splits.length >= 2;
                    },
                    message: "An expense must have at least two members"
                },

                // Validation 2: Shares must equal total expense
                {
                    validator: function (splits) {
                        const total = splits.reduce(
                            (sum, split) => sum + split.shareAmount,
                            0
                        );

                        return total === this.amount;
                    },
                    message: "Shares must add up to the total expense"
                },

                // Validation 3: No duplicate users in splits
                {
                    validator: function (splits) {
                        const userIds = splits.map(
                            split => split.userId.toString()
                        );

                        return new Set(userIds).size === userIds.length;
                    },
                    message: "A user cannot appear more than once in expense splits"
                }
            ]
        }
    },
    {
        timestamps: true
    }
);

// Index for faster group expense retrieval
expenseSchema.index({ groupId: 1, createdAt: -1 });

module.exports = mongoose.model("Expense", expenseSchema);
