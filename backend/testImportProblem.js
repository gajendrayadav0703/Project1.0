
import { importProblem } from "./src/services/problemImport/importProblem.js";

try {
    const problem = await importProblem(
        "https://codeforces.com/problemset/problem/4/A"
    );

    console.log("Imported Problem:");
    console.log(problem);

} catch (error) {
    console.log("Import Error:", error.message);
}
