
const mongoose = require("mongoose");

const Expense = require("../models/Expense");
const Group = require("../models/Group");
const User = require("../models/User");
const simplifySettlements = require("../utils/settlement");

// CREATE GROUP
const createGroup = async (req, res) => {
    try {
        const { name, memberIds } = req.body || {};

        // 1. Validate group name
        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Group name must be a valid non-empty string"
            });
        }

        // 2. Validate memberIds array
        if (!Array.isArray(memberIds)) {
            return res.status(400).json({
                success: false,
                message: "memberIds must be an array"
            });
        }

        // 3. Validate individual member IDs
        if (!memberIds.every(id => typeof id === "string")) {
            return res.status(400).json({
                success: false,
                message: "Every member ID must be a string"
            });
        }

        // 4. Include creator and remove duplicates
        const allMemberIds = [
            ...new Set([...memberIds, req.user.id])
        ];

        // 5. Minimum two members
        if (allMemberIds.length < 2) {
            return res.status(400).json({
                success: false,
                message: "A group must have at least two members"
            });
        }

        // 6. Validate MongoDB ObjectIds
        const invalidIds = allMemberIds.filter(
            id => !/^[0-9a-fA-F]{24}$/.test(id)
        );

        if (invalidIds.length > 0) {
            return res.status(400).json({
                success: false,
                message: "One or more member IDs are invalid"
            });
        }

        // 7. Check whether all users exist
        const existingUsers = await User.find({
            _id: { $in: allMemberIds }
        }).select("_id");

        if (existingUsers.length !== allMemberIds.length) {
            return res.status(400).json({
                success: false,
                message: "One or more users do not exist"
            });
        }

        // 8. Create group
        const group = await Group.create({
            name: name.trim(),
            createdBy: req.user.id,
            members: allMemberIds
        });

        return res.status(201).json({
            success: true,
            message: "Group created successfully",
            group
        });

    } catch (error) {
        console.error("Create group error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create group"
        });
    }
};


// GET ALL GROUPS FOR LOGGED-IN USER
const getGroups = async (req, res) => {
    try {
        const groups = await Group.find({
            members: req.user.id
        })
            .populate("createdBy", "name email")
            .populate("members", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: groups.length,
            groups
        });

    } catch (error) {
        console.error("Get groups error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch groups"
        });
    }
};


// GET GROUP DETAILS, EXPENSES, BALANCES AND SETTLEMENTS
const getGroupById = async (req, res) => {
    try {
        const { id } = req.params;

        // 1. Validate group ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid group ID"
            });
        }

        // 2. Find group
        const group = await Group.findById(id)
            .populate("createdBy", "name email")
            .populate("members", "name email");

        if (!group) {
            return res.status(404).json({
                success: false,
                message: "Group not found"
            });
        }

        // 3. Verify membership
        const isMember = group.members.some(
            member => member._id.toString() === req.user.id
        );

        if (!isMember) {
            return res.status(403).json({
                success: false,
                message: "You are not a member of this group"
            });
        }

        // 4. Fetch expenses
        const expenses = await Expense.find({
            groupId: group._id
        })
            .populate("paidBy", "name email")
            .populate("splits.userId", "name email")
            .sort({ createdAt: -1 });

        // 5. Initialize balances
        const balances = {};

        group.members.forEach(member => {
            balances[member._id.toString()] = {
                userId: member._id,
                name: member.name,
                balance: 0
            };
        });

        // 6. Calculate balances
        expenses.forEach(expense => {
            const payerId = expense.paidBy._id.toString();

            balances[payerId].balance += expense.amount;

            expense.splits.forEach(split => {
                const memberId = split.userId._id.toString();

                balances[memberId].balance -= split.shareAmount;
            });
        });

        // 7. Generate settlements
        const balanceList = Object.values(balances);
        const settlements = simplifySettlements(balanceList);

        // 8. Return response
        return res.status(200).json({
            success: true,
            group,
            expenses,
            balances: balanceList,
            settlements
        });

    } catch (error) {
        console.error("Get group details error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch group details"
        });
    }
};

module.exports = {
    createGroup,
    getGroups,
    getGroupById
};
