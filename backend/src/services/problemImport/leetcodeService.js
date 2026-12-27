
export async function getLeetCodeProblemFromUrl(url) {
    const parsedUrl = new URL(url);

    // Extract the problem slug from the URL
    const match = parsedUrl.pathname.match(
        /^\/problems\/([a-z0-9-]+)\/?$/i
    );

    if (!match) {
        throw new Error("Invalid LeetCode problem URL");
    }

    const slug = match[1];

    // Convert slug into a readable title
    const title = slug
        .split("-")
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

    return {
        title,
        source: "leetcode",
        sourceId: slug,
        sourceUrl: url,
        difficulty: "Unknown",
        rating: null,
        category: "General",
        tags: [],
        description: {
            text: "",
            notes: [],
        },
        examples: [],
        constraints: [],
        starterCode: {
            javascript: "",
            python: "",
            java: "",
            cpp: "",
        },
        testCases: [],
        contentSource: "user",
    };
}
