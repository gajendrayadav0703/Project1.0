
function OutputPanel({ output, testResults = [] }) {
  return (
    <div className="h-full bg-base-100 flex flex-col">
      <div className="px-4 py-2 bg-base-200 border-b border-base-300 font-semibold text-sm">
        Test Results
      </div>

      <div className="flex-1 overflow-auto p-4">
        {output === null ? (
          <p className="text-base-content/50 text-sm">
            Click "Run Code" to see the results here...
          </p>
        ) : (
          <>
            {/* Overall result */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
  <p className="text-sm font-semibold">
    Submission Verdict
  </p>

  {output.verdict && (
    <span
      className={`badge ${
        output.verdict === "Accepted"
          ? "badge-success"
          : output.verdict === "Wrong Answer"
          ? "badge-error"
          : output.verdict === "Runtime Error"
          ? "badge-error"
          : "badge-warning"
      }`}
    >
      {output.verdict}
    </span>
  )}
</div>

              <pre className="text-sm font-mono text-base-content whitespace-pre-wrap">
                {output.output}
              </pre>

              {output.error && (
                <pre className="text-sm font-mono text-error whitespace-pre-wrap mt-2">
                  {output.error}
                </pre>
              )}
            </div>

            {/* Individual test cases */}
            {testResults.length > 0 && (
              <div>
                <p className="text-sm font-semibold mb-3">
                  Test Cases
                </p>

                {testResults.map((test, index) => (
                  <div
                    key={index}
                    className="border border-base-300 rounded-lg p-3 mb-3"
                  >
                    <div className="flex justify-between items-center mb-3">
                      <span className="font-semibold text-sm">
                        Test Case {index + 1}
                      </span>

                      <span
                        className={`text-xs font-bold ${
                          test.passed ? "text-success" : "text-error"
                        }`}
                      >
                        {test.passed ? "PASSED" : "FAILED"}
                      </span>
                    </div>

                    <div className="text-xs space-y-2">
                      <div>
                        <p className="text-base-content/50 mb-1">
                          Input
                        </p>
                        <pre className="bg-base-200 p-2 rounded whitespace-pre-wrap">
                          {test.input || "(empty)"}
                        </pre>
                      </div>

                      <div>
                        <p className="text-base-content/50 mb-1">
                          Expected Output
                        </p>
                        <pre className="bg-base-200 p-2 rounded whitespace-pre-wrap">
                          {test.expectedOutput}
                        </pre>
                      </div>

                      <div>
                        <p className="text-base-content/50 mb-1">
                          Actual Output
                        </p>
                        <pre className="bg-base-200 p-2 rounded whitespace-pre-wrap">
                          {test.actualOutput || "(empty)"}
                        </pre>
                      </div>

                      {test.error && (
                        <div className="text-error">
                          {test.error}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default OutputPanel;
