
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    createGroup,
    getGroups,
    getGroupById
} = require("../controllers/groupController");

const {
     createExpense 
    } = require("../controllers/expenseController");
router.post("/", protect, createGroup);
router.get("/", protect, getGroups);
router.get("/:id", protect, getGroupById);
router.post("/:id/expenses", protect, createExpense);

module.exports = router;
