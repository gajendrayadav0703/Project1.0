
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { useAuth } from "@clerk/react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import toast from "react-hot-toast";

import Navbar from "../components/Navbar";
import ProblemDescription from "../components/ProblemDescription";
import CodeEditorPanel from "../components/CodeEditorPanel";
import OutputPanel from "../components/OutputPanel";
import { executeCode } from "../lib/piston";
import { getStarterCode } from "../utils/starterCode";  

function ImportedProblemPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getToken } = useAuth();

  const [problem, setProblem] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState("javascript");
  const [code, setCode] = useState("");
  const [customInput, setCustomInput] = useState("");
  const [output, setOutput] = useState(null);
  const [testResults, setTestResults] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    const fetchProblem = async () => {
      try {
        const token = await getToken();

        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/problems/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch problem");
        }

        setProblem(data.problem);

       const starterCode = getStarterCode(
  "javascript",
  data.problem.starterCode?.javascript
);

setCode(starterCode);
      } catch (error) {
        toast.error(error.message || "Failed to load problem");
        navigate("/import-problems");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProblem();
  }, [id, getToken, navigate]);

  const handleLanguageChange = (event) => {
  const newLanguage = event.target.value;

  setSelectedLanguage(newLanguage);

  const starterCode = getStarterCode(
    newLanguage,
    problem?.starterCode?.[newLanguage]
  );

  setCode(starterCode);
  setOutput(null);
  setTestResults([]);
};


  const handleRunCode = async () => {
    if (!code.trim()) {
      toast.error("Please write some code first.");
      return;
    }

    try {
      setIsRunning(true);
      setOutput(null);
      setTestResults([]);

      const result = await executeCode(
        selectedLanguage,
        code,
        customInput
      );

      setOutput(result);

      if (result.success) {
        toast.success("Code executed successfully!");
      } else {
        toast.error("Code execution failed!");
      }
    } catch (error) {
      setOutput({
        success: false,
        output: "",
        error: error.message || "Something went wrong",
      });

      toast.error("Code execution failed!");
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmitCode = async () => {
    if (!problem?.description?.text?.trim()) {
      toast.error("Problem statement is not available yet.");
      return;
    }

    if (!code.trim()) {
      toast.error("Please write some code first.");
      return;
    }

    if (!problem.testCases || problem.testCases.length === 0) {
      toast.error("No test cases available for this problem.");
      return;
    }

    try {
      setIsRunning(true);
      setOutput(null);
      setTestResults([]);

      const results = [];

      for (const testCase of problem.testCases) {
        const result = await executeCode(
          selectedLanguage,
          code,
          testCase.input
        );

        const actualOutput = (result.output || "").trim();
        const expectedOutput = (testCase.expectedOutput || "").trim();

       let verdict = "Accepted";

if (result.verdict === "Time Limit Exceeded") {
  verdict = "Time Limit Exceeded";
} else if (result.verdict === "Runtime Error") {
  verdict = "Runtime Error";
} else if (!result.success) {
  verdict = "Runtime Error";
} else if (actualOutput !== expectedOutput) {
  verdict = "Wrong Answer";
}

results.push({
  input: testCase.input,
  expectedOutput,
  actualOutput,
  passed: verdict === "Accepted",
  verdict,
  error: result.error || null,
});
      }

      setTestResults(results);

      const passedCount = results.filter(
        (test) => test.passed
      ).length;

         const failedTest = results.find((test) => !test.passed);

let finalVerdict = "Accepted";

if (failedTest) {
  finalVerdict = failedTest.verdict;
}

setOutput({
  success: passedCount === results.length,
  verdict: finalVerdict,
  output: `${finalVerdict} - Passed ${passedCount} / ${results.length} test cases`,
});

      if (passedCount === results.length) {
        toast.success("All test cases passed!");
      } else {
        toast.error(`${passedCount} / ${results.length} test cases passed`);
      }
    } catch (error) {
      setOutput({
        success: false,
        output: "",
        error: error.message || "Something went wrong",
      });

      toast.error("Submission failed!");
    } finally {
      setIsRunning(false);
    }
  };


  if (isLoading) {
    return (
      <div className="min-h-screen bg-base-200">
        <Navbar />
        <div className="flex justify-center items-center h-[80vh]">
          <span className="loading loading-spinner loading-lg"></span>
        </div>
      </div>
    );
  }

  if (!problem) return null;

  const hasStatement = Boolean(problem.description?.text?.trim());

  return (
    <div className="h-screen bg-base-200 flex flex-col">
      <Navbar />

      {!hasStatement && (
        <div className="bg-warning/10 text-warning px-4 py-2 text-sm">
          The platform provided problem metadata, but not its statement.
          Add the problem description before running your solution.
        </div>
      )}

      <PanelGroup direction="horizontal" className="flex-1 overflow-hidden">
        <Panel defaultSize={35} minSize={25}>
          <ProblemDescription
            problem={problem}
            currentProblemId={problem._id}
            allProblems={[{ ...problem, id: problem._id }]}
          />
        </Panel>

        <PanelResizeHandle className="w-2 bg-base-300 hover:bg-primary transition-colors" />

        <Panel defaultSize={45} minSize={30}>
  <div className="h-full flex flex-col">
    {/* Custom Input */}
    <div className="h-1/4 min-h-28 bg-base-100 border-b border-base-300 p-3 flex flex-col">
      <h3 className="text-sm font-semibold mb-2">
        Custom Input (stdin)
      </h3>

      <textarea
        className="textarea textarea-bordered w-full flex-1 font-mono text-sm resize-none"
        placeholder="Enter your input here..."
        value={customInput}
        onChange={(e) => setCustomInput(e.target.value)}
      />
    </div>

    {/* Code Editor */}
    <div className="flex-1 min-h-0">
      <CodeEditorPanel
        selectedLanguage={selectedLanguage}
        code={code}
        isRunning={isRunning}
        onLanguageChange={handleLanguageChange}
        onCodeChange={setCode}
        onRunCode={handleRunCode}
        onSubmitCode={handleSubmitCode}
      />
    </div>
  </div>
</Panel>

        <PanelResizeHandle className="w-2 bg-base-300 hover:bg-primary transition-colors" />

        <Panel defaultSize={20} minSize={15}>
          <OutputPanel
          output={output}
          testResults={testResults}
         />
        </Panel>
      </PanelGroup>
    </div>
  );
}

export default ImportedProblemPage;
