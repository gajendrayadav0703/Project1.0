
export async function getGeeksforGeeksProblemFromUrl(url) {
    const parsedUrl = new URL(url);

    // Extract problem slug and ID
    const match = parsedUrl.pathname.match(
        /^\/problems\/([a-z0-9-]+)\/(\d+)\/?$/i
    );

    if (!match) {
        throw new Error("Invalid GeeksforGeeks problem URL");
    }

    const slug = match[1];
    const problemId = match[2];

    // Convert slug into a readable title
    const title = slug
        .split("-")
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

    return {
        title,
        source: "geeksforgeeks",
        sourceId: problemId,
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
