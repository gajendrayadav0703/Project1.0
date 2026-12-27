
async function fetchFile(url) {
    const response = await fetch(url);

    if (!response.ok) {
        return "";
    }

    return await response.text();
}

async function fetchExerciseFile(track, exerciseSlug, type, fileName) {
    const url = `https://raw.githubusercontent.com/exercism/${track}/main/exercises/${type}/${exerciseSlug}/.docs/${fileName}`;

    return await fetchFile(url);
}

async function fetchCanonicalData(exerciseSlug) {
    const url = `https://raw.githubusercontent.com/exercism/problem-specifications/main/exercises/${exerciseSlug}/canonical-data.json`;

    const content = await fetchFile(url);

    if (!content) {
        return null;
    }

    try {
        return JSON.parse(content);
    } catch {
        return null;
    }
}

function formatValue(value) {
    if (typeof value === "string") {
        return value;
    }

    return JSON.stringify(value);
}

function extractConstraints(text) {
    const match = text.match(
        /^##\s+Constraints\s*\n([\s\S]*?)(?=\n##\s|\s*$)/im
    );

    if (!match) {
        return [];
    }

    return match[1]
        .split("\n")
        .map(line => line.trim())
        .filter(line => line && !line.startsWith("<!--"))
        .map(line => line.replace(/^[-*]\s*/, "").trim());
}

export async function getExercismProblemFromUrl(url) {
    const parsedUrl = new URL(url);

    const match = parsedUrl.pathname.match(
        /^\/tracks\/([a-z0-9-]+)\/exercises\/([a-z0-9-]+)\/?$/i
    );

    if (!match) {
        throw new Error("Invalid Exercism problem URL");
    }

    const track = match[1].toLowerCase();
    const exerciseSlug = match[2].toLowerCase();

    const title = exerciseSlug
        .split("-")
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

    let instructions = "";
    let introduction = "";

    for (const type of ["practice", "concept"]) {
        instructions = await fetchExerciseFile(
            track,
            exerciseSlug,
            type,
            "instructions.md"
        );

        if (instructions) {
            introduction = await fetchExerciseFile(
                track,
                exerciseSlug,
                type,
                "introduction.md"
            );

            break;
        }
    }

    if (!instructions) {
        throw new Error(
            "Could not fetch Exercism exercise instructions. Check the track and exercise URL."
        );
    }

    // Fetch shared canonical test data
    const canonicalData = await fetchCanonicalData(exerciseSlug);

    const canonicalCases = (canonicalData?.cases || []).filter(
        test =>
            test.input !== undefined &&
            test.expected !== undefined
    );

    // Convert canonical cases into our Problem schema
    const examples = canonicalCases.map(test => ({
        input: formatValue(test.input),
        output: formatValue(test.expected),
        explanation: test.description || "",
    }));

    const testCases = canonicalCases.map(test => ({
        input: formatValue(test.input),
        expectedOutput: formatValue(test.expected),
        isHidden: false,
    }));

    const descriptionText = [
        introduction,
        instructions,
    ].filter(Boolean).join("\n\n");

    return {
        title,
        source: "exercism",
        sourceId: `${track}/${exerciseSlug}`,
        sourceUrl: url,
        difficulty: "Unknown",
        rating: null,
        category: track,
        tags: [track],

        description: {
            text: descriptionText,
            notes: [],
        },

        examples,

        constraints: extractConstraints(descriptionText),

        starterCode: {
            javascript: "",
            python: "",
            java: "",
            cpp: "",
        },

        testCases,

        contentSource: "user",
    };
}
