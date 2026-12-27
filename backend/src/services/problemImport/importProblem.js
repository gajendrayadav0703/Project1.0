
import { validateProblemUrl } from "./validateProblemUrl.js";
import { getCodeforcesProblemFromUrl } from "./codeforcesService.js";
import { getLeetCodeProblemFromUrl } from "./leetcodeService.js";
import { getGeeksforGeeksProblemFromUrl } from "./geeksforgeeksService.js";
import { getExercismProblemFromUrl } from "./exercismService.js";

export async function importProblem(url) {
    // Step 1: Validate URL
    const validation = validateProblemUrl(url);

    if (!validation.valid) {
        throw new Error(validation.message);
    }

    // Step 2: Select the correct platform importer
    switch (validation.platform) {
        case "codeforces":
            return await getCodeforcesProblemFromUrl(validation.url);

        case "leetcode":
    return await getLeetCodeProblemFromUrl(validation.url);
        

        case "geeksforgeeks":
    return await getGeeksforGeeksProblemFromUrl(validation.url);

    case "exercism":
    return await getExercismProblemFromUrl(validation.url);

        default:
            throw new Error("Unsupported platform");
    }
}
