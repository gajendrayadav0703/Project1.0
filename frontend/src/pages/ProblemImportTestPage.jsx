
import { useAuth } from "@clerk/react";
import { useState } from "react";

function ProblemImportTestPage() {
    const { getToken } = useAuth();

    const [url, setUrl] = useState(
        "https://codeforces.com/problemset/problem/4/A"
    );

    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleImport = async () => {
        try {
            setLoading(true);
            setResult(null);

            const token = await getToken();

            const response = await fetch(
                `${import.meta.env.VITE_API_URL}/problems/import`,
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

            setResult(data);

        } catch (error) {
            setResult({
                success: false,
                message: error.message
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen p-8 bg-base-200">
            <div className="max-w-2xl mx-auto space-y-5">
                <h1 className="text-3xl font-bold">
                    Test Problem Import API
                </h1>

                <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="input input-bordered w-full"
                    placeholder="Enter problem URL"
                />

                <button
                    onClick={handleImport}
                    disabled={loading}
                    className="btn btn-primary"
                >
                    {loading ? "Importing..." : "Import Problem"}
                </button>

                {result && (
                    <pre className="bg-base-100 p-5 rounded-lg overflow-auto">
                        {JSON.stringify(result, null, 2)}
                    </pre>
                )}
            </div>
        </div>
    );
}

export default ProblemImportTestPage;
