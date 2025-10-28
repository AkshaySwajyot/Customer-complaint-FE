export default function VerificationPanel({ onVerify }) {
  return (
    <div className="p-4 border rounded">
      <p>Verification by PSM Coordinator & Dept. Safety Professional</p>
      <button onClick={() => onVerify("Verified")}
        className="bg-green-600 text-white px-4 py-2 mt-2 rounded">
        Verify MOC
      </button>
    </div>
  );
}
