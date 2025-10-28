import { useState } from "react";
import AnnexureStepper from "./AnnexureStepper";
import BASICINFO from "./BASICINFO";
import BathChemistry from "./BathChemistry";
import PouringFinal from "./PouringFinal";
import MetalElectric from "./MetalElectric";
import Consumables from "./Consumables";
import FinalPreview from "./FinalPreview";
import StepPreview from "./StepPreview";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

export default function AnnexureLanding() {
  const navigate = useNavigate();

  const steps = [
    "BASIC INFO",
    "BATH & CHEMISTRY",
    "POURING & FINAL",
    "METAL & ELECTRIC",
    "CONSUMABLES",
    "STEP PREVIEW",
    "FINAL PREVIEW",
  ];

  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(0); // ➡️ +1 forward, -1 backward

  const [formData, setFormData] = useState({
    basicInfo: [],
    bathChemistry: [],
    pouringFinal: [],
    metalElectric: [],
    consumables: [],
  });

  const [submittedRows, setSubmittedRows] = useState([]);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setDirection(1);
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setDirection(-1);
      setCurrentStep(currentStep - 1);
    }
  };

  const handleFinalSubmit = () => {
  const newRow = {
    ...(formData.basicInfo[0] || {}),
    ...(formData.bathChemistry[0] || {}),
    ...(formData.pouringFinal[0] || {}),
    ...(formData.metalElectric[0] || {}),
    ...(formData.consumables[0] || {}),
  };

  // Read existing submitted rows from localStorage
  const existing = JSON.parse(localStorage.getItem("submittedRows") || "[]");

  // Append new row
  const updated = [...existing, newRow];
  localStorage.setItem("submittedRows", JSON.stringify(updated));

  setSubmittedRows(updated);

  setFormData({
    basicInfo: [],
    bathChemistry: [],
    pouringFinal: [],
    metalElectric: [],
    consumables: [],       
  });

  setShowConfirmModal(false);
  setShowSuccessModal(true);
};


  // Animation variants
  const variants = {
    enter: (direction) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
    }),
    center: { x: 0, opacity: 1 },
    exit: (direction) => ({
      x: direction > 0 ? -300 : 300,
      opacity: 0,
    }),
  };

  

  return (
    <div className="flex flex-col items-center min-h-screen bg-gray-50 p-6">
      <AnnexureStepper
        steps={steps}
        currentStep={currentStep}
        completedSteps={Object.values(formData).filter((arr) => arr.length > 0).length}
      />

      <div className="bg-white shadow rounded-2xl w-full max-w-full p-6 overflow-hidden">
        {/* Animated Step Content */}
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentStep}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.4 }}
          >
            {currentStep === 0 && (
  <BASICINFO
    rows={formData.basicInfo}
    metalRows={formData.metalElectric}  // <-- pass metal data
    updateParent={(rows) =>
      setFormData((prev) => ({ ...prev, basicInfo: rows }))
    }
  />
)}

            {currentStep === 1 && (
              <BathChemistry
                rows={formData.bathChemistry}
                updateParent={(rows) =>
                  setFormData((prev) => ({ ...prev, bathChemistry: rows }))
                }
              />
            )}
            {currentStep === 2 && (
              <PouringFinal
                rows={formData.pouringFinal}
                updateParent={(rows) =>
                  setFormData((prev) => ({ ...prev, pouringFinal: rows }))
                }
              />
            )}
            {currentStep === 3 && (
              <MetalElectric
                rows={formData.metalElectric}
                updateParent={(rows) =>
                  setFormData((prev) => ({ ...prev, metalElectric: rows }))
                }
              />
            )}
            {currentStep === 4 && (
              <Consumables
                rows={formData.consumables}
                updateParent={(rows) =>
                  setFormData((prev) => ({ ...prev, consumables: rows }))
                }
              />
            )}
            {currentStep === 5 && (
              <StepPreview currentStep={currentStep - 1} formData={formData} />
            )}
            {currentStep === 6 && (
              <FinalPreview
                submittedRows={submittedRows.length ? submittedRows : []}
                steps={steps}
                getStepFields={(stepIndex) => {
                  switch (stepIndex) {
                    case 0:
                      return Object.keys(formData.basicInfo[0] || {}).map((k) => ({
                        key: k,
                        label: k,
                      }));
                    case 1:
                      return Object.keys(formData.bathChemistry[0] || {}).map((k) => ({
                        key: k,
                        label: k,
                      }));
                    case 2:
                      return Object.keys(formData.pouringFinal[0] || {}).map((k) => ({
                        key: k,
                        label: k,
                      }));
                    case 3:
                      return Object.keys(formData.metalElectric[0] || {}).map((k) => ({
                        key: k,
                        label: k,
                      }));
                    case 4:
                      return Object.keys(formData.consumables[0] || {}).map((k) => ({
                        key: k,
                        label: k,
                      }));
                    default:
                      return [];
                  }
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation Buttons */}
        <div className="flex justify-between items-center mt-8 border-t pt-4">
          <button
            onClick={prevStep}
            disabled={currentStep === 0}
            className="px-5 py-2 rounded-xl font-medium bg-gray-200 text-gray-700 disabled:opacity-50 hover:bg-gray-300 transition"
          >
            ⬅ Back
          </button>

          {currentStep < steps.length - 1 ? (
            <button
              onClick={nextStep}
              className="px-6 py-2 rounded-xl font-medium bg-cyan-600 text-white hover:bg-cyan-700 transition"
            >
              Save & Next ➡
            </button>
          ) : (
            <button
              onClick={() => setShowConfirmModal(true)}
              className="px-6 py-2 rounded-xl font-medium bg-green-600 text-white hover:bg-green-700 transition"
            >
              ✅ Submit
            </button>
          )}
        </div>
      </div>

      {/* Confirm Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl w-96">
            <h2 className="text-lg font-semibold mb-4">
              Are you sure you want to submit?
            </h2>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 bg-gray-300 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleFinalSubmit}
                className="px-4 py-2 bg-green-500 text-white rounded-lg"
              >
                Yes, Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl w-96 text-center">
            <h2 className="text-lg font-semibold mb-4">
              ✅ Data submitted successfully!
            </h2>
            <button
              onClick={() => {
                setShowSuccessModal(false);
                navigate("/"); // redirect
              }}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
