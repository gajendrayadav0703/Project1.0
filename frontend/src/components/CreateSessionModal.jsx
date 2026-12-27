
import { useEffect, useState } from "react";
import { useAuth } from "@clerk/react";
import { Code2Icon, LoaderIcon, PlusIcon } from "lucide-react";
import { PROBLEMS } from "../data/problems";

function CreateSessionModal({
  isOpen,
  onClose,
  roomConfig,
  setRoomConfig,
  onCreateRoom,
  isCreating,
}) {
  const { getToken } = useAuth();

  const problems = Object.values(PROBLEMS);

  const [importedProblems, setImportedProblems] = useState([]);
  const [loadingProblems, setLoadingProblems] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const fetchImportedProblems = async () => {
      try {
        setLoadingProblems(true);

        const token = await getToken();
        const API_URL = import.meta.env.VITE_API_URL;

        const response = await fetch(
          `${API_URL}/problems/my-problems`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load imported problems");
        }

        setImportedProblems(data.problems || []);
      } catch (error) {
        console.error("Error loading imported problems:", error);
      } finally {
        setLoadingProblems(false);
      }
    };

    fetchImportedProblems();
  }, [isOpen, getToken]);

  if (!isOpen) return null;

const handleProblemChange = (e) => {
  const selectedValue = e.target.value;

  if (selectedValue.startsWith("imported:")) {
    const savedProblemId = selectedValue.replace("imported:", "");

    const selectedProblem = importedProblems.find(
      (p) => p.savedProblemId === savedProblemId
    );

    if (!selectedProblem) return;

    setRoomConfig({
      problem: selectedProblem.title,
      difficulty: selectedProblem.difficulty,
      importedProblemId: savedProblemId,
    });
  } else {
    const selectedProblem = problems.find(
      (p) => p.title === selectedValue
    );

    if (!selectedProblem) return;

    setRoomConfig({
      problem: selectedProblem.title,
      difficulty: selectedProblem.difficulty,
      importedProblemId: "",
    });
  }
};

  const selectedValue = roomConfig.importedProblemId
    ? `imported:${roomConfig.importedProblemId}`
    : roomConfig.problem;

  return (
    <div className="modal modal-open">
      <div className="modal-box max-w-2xl">
        <h3 className="font-bold text-2xl mb-6">Create New Session</h3>

        <div className="space-y-8">
          <div className="space-y-2">
            <label className="label">
              <span className="label-text font-semibold">Select Problem</span>
              <span className="label-text-alt text-error">*</span>
            </label>

            <select
              className="select w-full"
              value={selectedValue}
              onChange={handleProblemChange}
            >
              <option value="" disabled>
                Choose a coding problem...
              </option>

              <optgroup label="Built-in Problems">
                {problems.map((problem) => (
                  <option key={problem.id} value={problem.title}>
                    {problem.title} ({problem.difficulty})
                  </option>
                ))}
              </optgroup>

              <optgroup label="My Imported Problems">
                {loadingProblems ? (
                  <option disabled>Loading imported problems...</option>
                ) : importedProblems.length > 0 ? (
                  importedProblems.map((problem) => (
                    <option
                      key={problem._id}
                      value={`imported:${problem.savedProblemId}`}
                    >
                      {problem.title} ({problem.difficulty})
                    </option>
                  ))
                ) : (
                  <option disabled>No imported problems available</option>
                )}
              </optgroup>
            </select>
          </div>

          {roomConfig.problem && (
            <div className="alert alert-success">
              <Code2Icon className="size-5" />
              <div>
                <p className="font-semibold">Room Summary:</p>
                <p>
                  Problem: <span className="font-medium">{roomConfig.problem}</span>
                </p>
                <p>
                  Max Participants: <span className="font-medium">2 (1-on-1 session)</span>
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="modal-action">
          <button className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>

          <button
            className="btn btn-primary gap-2"
            onClick={onCreateRoom}
            disabled={isCreating || !roomConfig.problem}
          >
            {isCreating ? (
              <LoaderIcon className="size-5 animate-spin" />
            ) : (
              <PlusIcon className="size-5" />
            )}

            {isCreating ? "Creating..." : "Create"}
          </button>
        </div>
      </div>

      <div className="modal-backdrop" onClick={onClose}></div>
    </div>
  );
}

export default CreateSessionModal;
