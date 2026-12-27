
const CODEFORCES_API =
    "https://codeforces.com/api/problemset.problems";

export async function getCodeforcesProblem(contestId, index) {
    const response = await fetch(CODEFORCES_API);

    if (!response.ok) {
        throw new Error("Unable to connect to Codeforces API");
    }

    const data = await response.json();

    if (data.status !== "OK") {
        throw new Error("Codeforces API returned an error");
    }

    const problem = data.result.problems.find(
        (item) =>
            item.contestId === Number(contestId) &&
            item.index.toUpperCase() === index.toUpperCase()
    );

    if (!problem) {
        throw new Error("Problem not found on Codeforces");
    }

    return {
        title: problem.name,
        source: "codeforces",
        sourceId: `${problem.contestId}-${problem.index}`,
        sourceUrl: `https://codeforces.com/problemset/problem/${problem.contestId}/${problem.index}`,
        difficulty: problem.rating
            ? problem.rating <= 1200
                ? "Easy"
                : problem.rating <= 1800
                    ? "Medium"
                    : "Hard"
            : "Unknown",
        rating: problem.rating || null,
        tags: problem.tags || [],
        contestId: problem.contestId,
        index: problem.index
    };
}

export async function getCodeforcesProblemFromUrl(url) {
    const parsedUrl = new URL(url);

    const match = parsedUrl.pathname.match(
        /^\/problemset\/problem\/(\d+)\/([A-Za-z0-9]+)\/?$/
    );

    if (!match) {
        throw new Error("Invalid Codeforces problem URL");
    }

    const contestId = match[1];
    const index = match[2];

    return await getCodeforcesProblem(contestId, index);
}
