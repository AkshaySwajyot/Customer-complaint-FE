export default function ExecutionPanel({ onConfirm }) {
  return (
    <div className="p-4 border rounded">
      <p>Executor: Confirm the change has been executed successfully.</p>
      <button onClick={onConfirm} className="bg-blue-600 text-white px-4 py-2 mt-2 rounded">
        Confirm Execution
      </button>
    </div>
  );
}
