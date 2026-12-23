
const mongoose = require("mongoose");

const groupSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Group name is required"],
            trim: true,
            minlength: [1, "Group name cannot be empty"]
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        members: {
            type: [
                {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "User"
                }
            ],
            required: true,
            validate: {
                validator: function (members) {
                    return members.length >= 2;
                },
                message: "A group must have at least two members"
            }
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Group", groupSchema);
