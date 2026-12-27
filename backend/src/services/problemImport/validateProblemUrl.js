
import { detectPlatform } from "./detectPlatform.js";

export function validateProblemUrl(url) {
    try {
        const parsedUrl = new URL(url);

        // Only allow HTTPS
        if (parsedUrl.protocol !== "https:") {
            throw new Error("Only HTTPS URLs are allowed");
        }

        // Reject URLs containing credentials
        if (parsedUrl.username || parsedUrl.password) {
            throw new Error("Invalid URL credentials");
        }

        // Detect supported platform
        const platform = detectPlatform(url);

        // Validate platform-specific paths
        const validPaths = {
            leetcode: /^\/problems\/[a-z0-9-]+\/?$/i,

            codeforces: /^\/problemset\/problem\/\d+\/[A-Za-z0-9]+\/?$/i,

            geeksforgeeks: /^\/problems\/[a-z0-9-]+\/\d+\/?$/i,

             exercism: /^\/tracks\/[a-z0-9-]+\/exercises\/[a-z0-9-]+\/?$/i,
        };

        if (!validPaths[platform].test(parsedUrl.pathname)) {
            throw new Error("Invalid problem URL");
        }

        return {
            valid: true,
            platform,
            url: parsedUrl.toString()
        };

    } catch (error) {
        return {
            valid: false,
            message: error.message
        };
    }
}
