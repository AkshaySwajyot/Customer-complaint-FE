// components/Stepper.jsx
const steps = [
  "Initiation",
  "CFT Review",
  "Applicability Check",
  "Committee Approval",
  "Execution",
  "Verification",
  "Completed"
];

export default function Stepper({ step }) {
  return (
    <div className="flex space-x-4 p-4">
      {steps.map((label, i) => (
        <div key={i} className="flex flex-col items-center">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center ${
              step >= i ? "bg-green-600 text-white" : "bg-gray-300"
            }`}
          >
            {i + 1}
          </div>
          <p className="text-xs mt-1">{label}</p>
        </div>
      ))}
    </div>
  );
}
