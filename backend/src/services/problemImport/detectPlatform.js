
export function detectPlatform(url) {
    let hostname;

    try {
        hostname = new URL(url).hostname.toLowerCase();
    } catch {
        throw new Error("Invalid URL");
    }

    if (
        hostname === "leetcode.com" ||
        hostname === "www.leetcode.com"
    ) {
        return "leetcode";
    }

    if (
        hostname === "codeforces.com" ||
        hostname === "www.codeforces.com"
    ) {
        return "codeforces";
    }

    if (
        hostname === "geeksforgeeks.org" ||
        hostname === "www.geeksforgeeks.org"
    ) {
        return "geeksforgeeks";
    }
    
    if (
    hostname === "exercism.org" ||
    hostname === "www.exercism.org"
) {
    return "exercism";
}

    throw new Error("Unsupported coding platform");
}
