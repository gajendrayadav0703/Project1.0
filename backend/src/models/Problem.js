
import mongoose from "mongoose";

const problemSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },

        source: {
            type: String,
            enum: ["leetcode", "codeforces", "geeksforgeeks","exercism", "other", "custom"],
            required: true,
        },

        sourceId: {
            type: String,
            default: null,
        },

        sourceUrl: {
            type: String,
            required: true,
        },

        difficulty: {
            type: String,
            enum: ["Easy", "Medium", "Hard", "Unknown"],
            default: "Unknown",
        },

        rating: {
            type: Number,
            default: null,
        },

        category: {
            type: String,
            default: "General",
        },

        tags: {
            type: [String],
            default: [],
        },

        description: {
            text: { type: String, default: "" },
            notes: { type: [String], default: [] },
        },

        examples: [
            {
                input: String,
                output: String,
                explanation: String,
            },
        ],

        constraints: {
            type: [String],
            default: [],
        },

        starterCode: {
            javascript: { type: String, default: "" },
            python: { type: String, default: "" },
            java: { type: String, default: "" },
            cpp: { type: String, default: "" },
        },

        testCases: [
            {
                input: String,
                expectedOutput: String,
                isHidden: { type: Boolean, default: false },
            },
        ],

        expectedOutput: {
            javascript: { type: String, default: "" },
            python: { type: String, default: "" },
            java: { type: String, default: "" },
            cpp: { type: String, default: "" },
        },

        contentSource: {
            type: String,
            enum: ["platform", "user", "custom"],
            default: "platform",
        },
    },
    {
        timestamps: true,
    }
);

problemSchema.index(
    { source: 1, sourceId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            sourceId: { $type: "string" },
        },
    }
);

const Problem = mongoose.model("Problem", problemSchema);

export default Problem;
