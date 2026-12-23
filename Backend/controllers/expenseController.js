
const mongoose = require("mongoose");

const Group = require("../models/Group");
const Expense = require("../models/Expense");
const calculateEqualSplit = require("../utils/splitExpense");

const createExpense = async (req, res) => {
    try {
        const { id } = req.params;
        const { description, amount, paidBy } = req.body || {};

        // 1. Validate group ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid group ID"
            });
        }

        // 2. Validate expense description
        if (
            typeof description !== "string" ||
            !description.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Expense description must be a valid non-empty string"
            });
        }

        // 3. Validate expense amount (₹1 to ₹1,00,000)
        // Amount is stored as integer paise
        if (
            !Number.isInteger(amount) ||
            amount < 100 ||
            amount > 10000000
        ) {
            return res.status(400).json({
                success: false,
                message: "Amount must be between 100 and 10000000 paise"
            });
        }

        // 4. Validate payer ID
        if (
            typeof paidBy !== "string" ||
            !mongoose.Types.ObjectId.isValid(paidBy)
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid payer ID is required"
            });
        }

        // 5. Find the group
        const group = await Group.findById(id);

        if (!group) {
            return res.status(404).json({
                success: false,
                message: "Group not found"
            });
        }

        // 6. Verify logged-in user is a group member
        const isMember = group.members.some(
            member => member.toString() === req.user.id
        );

        if (!isMember) {
            return res.status(403).json({
                success: false,
                message: "You are not a member of this group"
            });
        }

        // 7. Verify payer is a group member
        const isPayerMember = group.members.some(
            member => member.toString() === paidBy
        );

        if (!isPayerMember) {
            return res.status(400).json({
                success: false,
                message: "Payer must be a member of this group"
            });
        }

        // 8. Calculate equal expense shares
        const splits = calculateEqualSplit(
            amount,
            group.members
        );

        // 9. Save expense in MongoDB
        const expense = await Expense.create({
            groupId: group._id,
            description: description.trim(),
            amount,
            paidBy,
            splitType: "equal",
            splits
        });

        // 10. Return successful response
        return res.status(201).json({
            success: true,
            message: "Expense added successfully",
            expense
        });

    } catch (error) {
        console.error("Create expense error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create expense"
        });
    }
};

module.exports = { createExpense };
