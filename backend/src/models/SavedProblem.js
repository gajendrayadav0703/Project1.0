
import mongoose from "mongoose";

const savedProblemSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    problem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Problem",
      required: true,
    },

    // Details added by the user
    customDetails: {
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
    },

    savedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

savedProblemSchema.index(
  { user: 1, problem: 1 },
  { unique: true }
);

const SavedProblem = mongoose.model("SavedProblem", savedProblemSchema);

export default SavedProblem;
