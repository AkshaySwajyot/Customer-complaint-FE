// components/Checklist.jsx
const checklist = [
  "Is the original design intent being changed?",
  "Have risks and hazards been identified?",
  "Is there change to material of construction?",
  "Could this change hinder access to other equipment?",
  "Will this change create new hazards?",
  // ... add all 26 from Annexure I
];

export default function Checklist({ answers, onAnswer }) {
  return (
    <div className="p-4">
      <h2 className="text-lg font-bold">Annexure I Checklist</h2>
      <table className="border-collapse border w-full mt-2">
        <thead>
          <tr>
            <th className="border p-2">Checkpoint</th>
            <th className="border p-2">Yes</th>
            <th className="border p-2">No</th>
          </tr>
        </thead>
        <tbody>
          {checklist.map((q, i) => (
            <tr key={i}>
              <td className="border p-2">{q}</td>
              <td className="border p-2 text-center">
                <input
                  type="radio"
                  name={`q${i}`}
                  checked={answers[i] === "Yes"}
                  onChange={() => onAnswer(i, "Yes")}
                />
              </td>
              <td className="border p-2 text-center">
                <input
                  type="radio"
                  name={`q${i}`}
                  checked={answers[i] === "No"}
                  onChange={() => onAnswer(i, "No")}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
