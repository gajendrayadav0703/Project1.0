
// Piston API is a service for code execution

const PISTON_API = `${import.meta.env.VITE_API_URL}/execute`;

const LANGUAGE_VERSIONS = {
  javascript: { language: "javascript", version: "18.15.0" },
  python: { language: "python", version: "3.10.0" },
  java: { language: "java", version: "15.0.2" },
  cpp: { language: "c++", version: "10.2.0" },
};

/**
 * @param {string} language - programming language
 * @param {string} code - source code to execute
 * @returns {Promise<{success:boolean, output?:string, error?:string}>}
 */
export async function executeCode(language, code, input = "") {
  try {
    const languageConfig = LANGUAGE_VERSIONS[language];

    if (!languageConfig) {
      return {
        success: false,
        error: `Unsupported language: ${language}`,
      };
    }

    const response = await fetch(PISTON_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        language: languageConfig.language,
        version: languageConfig.version,
        stdin: input,
        files: [
          {
            name: `main.${getFileExtension(language)}`,
            content: code,
          },
        ],
      }),
    });

    if (!response.ok) {
      return {
        success: false,
        error: `HTTP error! status: ${response.status}`,
      };
    }

    const data = await response.json();

    const output = data.run.output || "";
const stderr = data.run.stderr || "";
const signal = data.run.signal || null;
const codeExit = data.run.code;

if (data.run.status === "TO" || data.run.status === "TLE") {
  return {
    success: false,
    verdict: "Time Limit Exceeded",
    output,
    error: "Your program exceeded the execution time limit.",
  };
}

if (codeExit !== 0 || stderr || signal) {
  return {
    success: false,
    verdict: "Runtime Error",
    output,
    error: stderr || `Program exited with code ${codeExit}`,
  };
}

return {
  success: true,
  verdict: "Executed",
  output,
};

  } catch (error) {
    return {
      success: false,
      error: `Failed to execute code: ${error.message}`,
    };
  }
}

function getFileExtension(language) {
  const extensions = {
    javascript: "js",
    python: "py",
    java: "java",
    cpp: "cpp",
  };

  return extensions[language] || "txt";
}
