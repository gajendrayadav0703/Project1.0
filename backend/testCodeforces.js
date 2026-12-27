
import {
    getCodeforcesProblemFromUrl
} from "./src/services/problemImport/codeforcesService.js";

try {
    const problem = await getCodeforcesProblemFromUrl(
        "https://codeforces.com/problemset/problem/4/A"
    );

    console.log(problem);

} catch (error) {
    console.log("Error:", error.message);
}
