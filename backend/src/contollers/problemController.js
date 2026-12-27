
import Problem from "../models/Problem.js";
import SavedProblem from "../models/SavedProblem.js";
import { importProblem } from "../services/problemImport/importProblem.js";

export async function importAndSaveProblem(req, res) {
    try {
        const { url } = req.body;

        if (!url || typeof url !== "string") {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid problem URL",
            });
        }

        // 1. Import problem metadata
        const importedProblem = await importProblem(url);

        // 2. Find existing problem or create a new one
        let problem = await Problem.findOne({
            source: importedProblem.source,
            sourceId: importedProblem.sourceId,
        });

        if (!problem) {
            problem = await Problem.create({
                ...importedProblem,
            });
        }

        // 3. Save problem for the logged-in user
        const savedProblem = await SavedProblem.findOneAndUpdate(
            {
                user: req.user._id,
                problem: problem._id,
            },
            {
                $setOnInsert: {
                    user: req.user._id,
                    problem: problem._id,
                },
            },
            {
                new: true,
                upsert: true,
            }
        );

        return res.status(200).json({
            success: true,
            message: "Problem imported and saved successfully",
            problem,
            savedProblem,
        });

    } catch (error) {
        console.error("Import and save error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to import problem",
        });
    }
}


export async function getMySavedProblems(req, res) {
  try {
    const savedProblems = await SavedProblem.find({
      user: req.user._id,
    })
      .populate("problem")
      .sort({ savedAt: -1 });

    const problems = savedProblems
      .filter((item) => item.problem)
      .map((item) => {
        const problem = item.problem.toObject();

        const customDetails = item.customDetails?.toObject
          ? item.customDetails.toObject()
          : item.customDetails;

        if (customDetails) {
    if (customDetails.description?.text) {
        problem.description = customDetails.description;
    }

    if (customDetails.examples?.length > 0) {
        problem.examples = customDetails.examples;
    }

    if (customDetails.constraints?.length > 0) {
        problem.constraints = customDetails.constraints;
    }

    if (
        customDetails.starterCode &&
        Object.values(customDetails.starterCode).some(
            code => code && code.trim()
        )
    ) {
        problem.starterCode = customDetails.starterCode;
    }

    if (customDetails.testCases?.length > 0) {
        problem.testCases = customDetails.testCases;
    }
}

        return {
  ...problem,
  savedProblemId: item._id,
};
      });

    return res.status(200).json({
      success: true,
      count: problems.length,
      problems,
    });

  } catch (error) {
    console.error("Get saved problems error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch saved problems",
    });
  }
}



export async function getImportedProblemById(req, res) {
  try {
    const { id } = req.params;

    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid problem ID",
      });
    }

    const savedProblem = await SavedProblem.findOne({
      user: req.user._id,
      problem: id,
    }).populate("problem");

    if (!savedProblem || !savedProblem.problem) {
      return res.status(404).json({
        success: false,
        message: "Problem not found in your saved problems",
      });
    }

    const problem = savedProblem.problem.toObject();

    // Combine shared problem data with the user's custom details
    const customDetails = savedProblem.customDetails?.toObject
      ? savedProblem.customDetails.toObject()
      : savedProblem.customDetails;

    if (customDetails) {
      problem.description = customDetails.description;
      problem.examples = customDetails.examples;
      problem.constraints = customDetails.constraints;
      problem.starterCode = customDetails.starterCode;
      problem.testCases = customDetails.testCases;
    }

    return res.status(200).json({
      success: true,
      problem,
    });

  } catch (error) {
    console.error("Get imported problem error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch imported problem",
    });
  }
}


export async function updateSavedProblemDetails(req, res) {
  try {
    const { id } = req.params;
    const {
      description,
      examples,
      constraints,
      starterCode,
      testCases,
    } = req.body;

    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid problem ID",
      });
    }

    if (
      typeof description?.text !== "string" ||
      !Array.isArray(examples) ||
      !Array.isArray(constraints) ||
      !starterCode ||
      typeof starterCode !== "object" ||
      !Array.isArray(testCases)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid problem details",
      });
    }

    const savedProblem = await SavedProblem.findOne({
      user: req.user._id,
      problem: id,
    });

    if (!savedProblem) {
      return res.status(404).json({
        success: false,
        message: "Problem not found in your saved problems",
      });
    }

    savedProblem.customDetails = {
      description,
      examples,
      constraints,
      starterCode,
      testCases,
    };

    await savedProblem.save();

    return res.status(200).json({
      success: true,
      message: "Problem details saved successfully",
      customDetails: savedProblem.customDetails,
    });

  } catch (error) {
    console.error("Update problem details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update problem details",
    });
  }
}
