
import { useEffect, useState } from "react";
import { useAuth } from "@clerk/react";
import Navbar from "../components/Navbar";
import {
    Code2,
    Download,
    ExternalLink,
    Loader2,
    Globe
} from "lucide-react";

function ImportProblemsPage() {
    const { getToken } = useAuth();

    const [url, setUrl] = useState("");
    const [problems, setProblems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [selectedProblem, setSelectedProblem] = useState(null);
    const [savingDetails, setSavingDetails] = useState(false);

    const [detailsForm, setDetailsForm] = useState({
    description: "",
    examples: "",
    constraints: "",
    starterCode: "",
    testCases: "",
});

    const API_URL = import.meta.env.VITE_API_URL;

    // Fetch user's saved problems
    const fetchProblems = async () => {
        try {
            setFetching(true);

            const token = await getToken();

            const response = await fetch(
                `${API_URL}/problems/my-problems`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to fetch problems");
            }

            setProblems(data.problems);

        } catch (err) {
            setError(err.message);
        } finally {
            setFetching(false);
        }
    };

    useEffect(() => {
        fetchProblems();
    }, []);

    // Import a new problem
    const handleImport = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setError("");
            setSuccess("");

            const token = await getToken();

            const response = await fetch(
                `${API_URL}/problems/import`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ url })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Import failed");
            }

            setSuccess(data.message);
            setUrl("");

            await fetchProblems();

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

const handleSaveDetails = async (e) => {
    e.preventDefault();

    try {
        setSavingDetails(true);
        setError("");
        setSuccess("");

        const token = await getToken();

        // Convert examples and test cases from JSON text
        const examples = detailsForm.examples.trim()
            ? JSON.parse(detailsForm.examples)
            : [];

        const testCases = detailsForm.testCases.trim()
            ? JSON.parse(detailsForm.testCases)
            : [];

        if (!Array.isArray(examples) || !Array.isArray(testCases)) {
            throw new Error("Examples and test cases must be JSON arrays.");
        }

        const response = await fetch(
            `${API_URL}/problems/${selectedProblem._id}/details`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    description: {
                        text: detailsForm.description,
                        notes: [],
                    },
                    examples,
                    constraints: detailsForm.constraints
                        .split("\n")
                        .map((item) => item.trim())
                        .filter(Boolean),
                    starterCode: {
                        javascript: detailsForm.starterCode,
                        python: "",
                        java: "",
                        cpp: "",
                    },
                    testCases,
                }),
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to save details");
        }

        setSuccess(data.message);
        setSelectedProblem(null);

        setDetailsForm({
            description: "",
            examples: "",
            constraints: "",
            starterCode: "",
            testCases: "",
        });

        await fetchProblems();

    } catch (err) {
        setError(err.message || "Failed to save problem details");
    } finally {
        setSavingDetails(false);
    }
};


const handleOpenDetails = (problem) => {
    setSelectedProblem(problem);

    setDetailsForm({
        description: problem.description?.text || "",

        examples: JSON.stringify(
            problem.examples || [],
            null,
            2
        ),

        constraints: (problem.constraints || []).join("\n"),

        starterCode:
            problem.starterCode?.javascript || "",

        testCases: JSON.stringify(
            problem.testCases || [],
            null,
            2
        ),
    });

    setError("");
    setSuccess("");
};


    const getDifficultyClass = (difficulty) => {
        if (difficulty === "Easy") return "badge-success";
        if (difficulty === "Medium") return "badge-warning";
        if (difficulty === "Hard") return "badge-error";
        return "badge-ghost";
    };

    return (
        <div className="min-h-screen bg-base-200">
            <Navbar />

            <div className="max-w-6xl mx-auto px-4 py-12">

                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold mb-2">
                        Import Problems
                    </h1>

                    <p className="text-base-content/70">
                        Import coding problems from supported platforms
                        and build your personal problem collection.
                    </p>
                </div>

                {/* Import Form */}
                <div className="card bg-base-100 shadow-lg mb-10">
                    <div className="card-body">
                        <h2 className="card-title mb-2">
                            <Download className="size-5 text-primary" />
                            Import using Problem URL
                        </h2>

                        <form onSubmit={handleImport}>
                            <div className="flex flex-col md:flex-row gap-3">
                                <input
                                    type="url"
                                    value={url}
                                    onChange={(e) => setUrl(e.target.value)}
                                    placeholder="Paste LeetCode, Codeforces, GeeksforGeeks, or Exercism URL..."
                                    className="input input-bordered w-full"
                                    required
                                />

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="btn btn-primary"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="size-4 animate-spin" />
                                            Importing...
                                        </>
                                    ) : (
                                        <>
                                            <Download className="size-4" />
                                            Import Problem
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                           <p className="text-sm text-base-content/60 mt-3">
                           Supported platforms: Codeforces, LeetCode,
                            GeeksforGeeks, and Exercism.
                           </p>

                        {error && (
                            <div className="alert alert-error mt-4">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="alert alert-success mt-4">
                                {success}
                            </div>
                        )}
                    </div>
                </div>
            

{/* ADD PROBLEM DETAILS FORM */}
{selectedProblem && (
    <div className="card bg-base-100 shadow-xl mb-10">
        <div className="card-body">
            <div className="flex justify-between items-center">
                <h2 className="card-title">
                    Add Problem Details
                </h2>

                <button
                    className="btn btn-sm btn-ghost"
                    onClick={() => setSelectedProblem(null)}
                >
                    ✕
                </button>
            </div>

            <p className="text-sm text-base-content/60">
                Add the problem statement and test cases for:
                <strong> {selectedProblem.title}</strong>
            </p>

            <form onSubmit={handleSaveDetails} className="space-y-4">

                <div>
                    <label className="label font-semibold">
                        Problem Description
                    </label>
                    <textarea
                        className="textarea textarea-bordered w-full"
                        rows="5"
                        placeholder="Explain the problem..."
                        value={detailsForm.description}
                        onChange={(e) =>
                            setDetailsForm({
                                ...detailsForm,
                                description: e.target.value
                            })
                        }
                        required
                    />
                </div>

                <div>
                    <label className="label font-semibold">
                        Examples (JSON Array)
                    </label>
                    <textarea
                        className="textarea textarea-bordered w-full font-mono"
                        rows="5"
                        placeholder={'[\n  {\n    "input": "8 3",\n    "output": "YES",\n    "explanation": "Example explanation"\n  }\n]'}
                        value={detailsForm.examples}
                        onChange={(e) =>
                            setDetailsForm({
                                ...detailsForm,
                                examples: e.target.value
                            })
                        }
                    />
                </div>

                <div>
                    <label className="label font-semibold">
                        Constraints (one per line)
                    </label>
                    <textarea
                        className="textarea textarea-bordered w-full"
                        rows="3"
                        placeholder="1 <= n <= 100"
                        value={detailsForm.constraints}
                        onChange={(e) =>
                            setDetailsForm({
                                ...detailsForm,
                                constraints: e.target.value
                            })
                        }
                    />
                </div>

                <div>
                    <label className="label font-semibold">
                        JavaScript Starter Code
                    </label>
                    <textarea
                        className="textarea textarea-bordered w-full font-mono"
                        rows="5"
                        placeholder="Write starter code..."
                        value={detailsForm.starterCode}
                        onChange={(e) =>
                            setDetailsForm({
                                ...detailsForm,
                                starterCode: e.target.value
                            })
                        }
                    />
                </div>

                <div>
                    <label className="label font-semibold">
                        Test Cases (JSON Array)
                    </label>
                    <textarea
                        className="textarea textarea-bordered w-full font-mono"
                        rows="5"
                        placeholder={'[\n  {\n    "input": "8 3",\n    "expectedOutput": "YES",\n    "isHidden": false\n  }\n]'}
                        value={detailsForm.testCases}
                        onChange={(e) =>
                            setDetailsForm({
                                ...detailsForm,
                                testCases: e.target.value
                            })
                        }
                    />
                </div>

                <button
                    type="submit"
                    className="btn btn-primary w-full"
                    disabled={savingDetails}
                >
                    {savingDetails ? "Saving..." : "Save Problem Details"}
                </button>

            </form>
        </div>
    </div>
)}


                {/* Saved Problems */}
                <div className="mb-5 flex items-center justify-between">
                    <h2 className="text-2xl font-bold">
                        My Imported Problems
                    </h2>

                    <span className="badge badge-primary badge-lg">
                        {problems.length} Problems
                    </span>
                </div>

                {fetching ? (
                    <div className="flex justify-center py-16">
                        <Loader2 className="size-8 animate-spin text-primary" />
                    </div>
                ) : problems.length === 0 ? (
                    <div className="card bg-base-100">
                        <div className="card-body items-center text-center py-12">
                            <Globe className="size-12 text-base-content/40" />

                            <h3 className="text-xl font-bold">
                                No imported problems yet
                            </h3>

                            <p className="text-base-content/60">
                                Paste a supported problem URL above
                                to get started.
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {problems.map((problem) => (
                            <div
                                key={problem._id}
                                className="card bg-base-100 shadow-sm"
                            >
                                <div className="card-body">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

                                        <div className="flex items-center gap-3">
                                            <div className="size-12 rounded-lg bg-primary/10 flex items-center justify-center">
                                                <Code2 className="size-6 text-primary" />
                                            </div>

                                            <div>
                                                <h3 className="text-lg font-bold">
                                                    {problem.title}
                                                </h3>

                                                <p className="text-sm text-base-content/60 capitalize">
                                                    {problem.source}
                                                    {problem.rating
                                                        ? ` • Rating ${problem.rating}`
                                                        : ""}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <span className={`badge ${getDifficultyClass(problem.difficulty)}`}>
                                                {problem.difficulty}
                                            </span>

                                           <div className="flex gap-2">
                                        <a
                                        href={problem.sourceUrl}
                                         target="_blank"
                                          rel="noopener noreferrer"
                                          className="btn btn-outline btn-sm"
                                              >
                                          View Original
                                         <ExternalLink className="size-4" />
                                        </a>

                                         <button
                                          className="btn btn-outline btn-sm"
                                           onClick={() => handleOpenDetails(problem)}
                                        >
                                            {problem.description?.text ? "Edit Details" : "Add Details"}
                                          </button>

                                        <button
                                         className="btn btn-primary btn-sm"
                                         disabled={!problem.description?.text}
                                          onClick={() => {
                                            window.location.href = `/imported-problem/${problem._id}`;
                                          }}
                                         >
                                            Solve
                                         </button>
                                        </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-2 mt-2">
                                        {problem.tags?.map((tag) => (
                                            <span
                                                key={tag}
                                                className="badge badge-ghost"
                                            >
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default ImportProblemsPage;
