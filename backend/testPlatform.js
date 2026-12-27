import { validateProblemUrl } from "./src/services/problemImport/validateProblemUrl.js";

const urls = [
    "https://leetcode.com/problems/two-sum/",

    "https://codeforces.com/problemset/problem/4/A",

    "https://www.geeksforgeeks.org/problems/array-search/1",

    "https://google.com",

    "http://leetcode.com/problems/two-sum/"
];

for (const url of urls) {
    console.log(
        url,
        validateProblemUrl(url)
    );
}