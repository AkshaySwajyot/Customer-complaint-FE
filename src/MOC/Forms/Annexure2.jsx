// src/components/Annexure2.jsx
import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2,
  MapPin,
  FileText,
  Hash,
  AlertTriangle,
  Shield,
  Calendar,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { jsonDataApi } from "../../components/services/api.jsx";
import BackButton from "../components/BackButton";
import { useAuth } from "../auth/AuthContext";
 
export default function Annexure2({ annexureId, formData, mergedData, onSubmit }) {
  const { user } = useAuth();
  const isMerged = !!mergedData;
 
  // 🧹 Sanitize initial formData — only keep meaningful user-filled values
  const [formValues, setFormValues] = useState(() => {
    const initialFromProps = formData || {};
    // If merged, ensure basic info comes from Annexure 1 and mocNumber defaults to the same ID
    const mergedDefaults = isMerged
      ? {
          plant: mergedData?.annexure2Data?.plant,
          area: mergedData?.annexure2Data?.area,
          changeTitle: mergedData?.annexure2Data?.changeTitle,
          mocNumber: String(mergedData?.parentAnnexure1Id || mergedData?.id || "")
        }
      : {};
    const initial = { ...mergedDefaults, ...initialFromProps };
    const clean = {};
    Object.keys(initial).forEach(key => {
      const val = initial[key];
      if (typeof val === 'boolean') {
        clean[key] = val; // false is valid user choice
      } else if (typeof val === 'string' && val.trim() !== '') {
        clean[key] = val;
      } else if (typeof val === 'number' && !isNaN(val)) {
        clean[key] = val; // including 0 — intentional input
      }
      // Skip undefined, null, empty string
    });
    return clean;
  });
 
  const [step, setStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
 
  // Define which fields belong to which step
  const stepFieldsMap = useMemo(() => [
    // Step 0: Basic Information
    ['plant', 'area', 'changeTitle', 'mocNumber'],
    // Step 1: Reason for Change
    ['enhancedSafety', 'qualityImprovement', 'easeOperationsMaintenance', 'existingSystemDescription'],
    // Step 2: Type of Change
    ['typeOfChange', 'temporaryDays'],
    // Step 3: System Details
    ['existingSystemProblems', 'equipmentNameCode', 'referenceDrawings'],
    // Step 4: Risk Matrix
    ['consequenceScore', 'complexityScore', 'familiarityScore'],
    // Step 5: Hazard
    ['processHazardRequired', 'processHazardNotRequired'],
    // Step 6: PSSR
    [
      'pssrRequired',
      'pssrDetails',
      'pssr_HAZOP',
      'pssr_HIRA',
      'pssr_BOWTIE',
      'pssr_What If',
      'pssr_FMEA',
      'pssr_FTA',
      'pssr_LOPA',
      'pssr_QRA',
    ],
    // Assessment Questions (7 to 12)
    ['question_0'],
    ['question_1'],
    ['question_2'],
    ['question_3'],
    ['question_4'],
    ['question_5'],
  ], []);
 
  // ✅ Helper: Check if step has any filled data
  const isStepFilled = (stepIndex) => {
    const fields = stepFieldsMap[stepIndex];
    if (!fields) return false;
 
    return fields.some(field => {
      const value = formValues[field];
 
      if (typeof value === 'boolean') {
        return true; // false is a valid user response (explicit choice)
      }
      if (typeof value === 'string') {
        return value.trim().length > 0;
      }
      if (typeof value === 'number') {
        return !isNaN(value) && value !== null && value !== undefined;
      }
      return value != null; // covers undefined, null → false; anything else → true
    });
  };
 
  // No default selection for Risk Matrix; selection is optional
 
  // Compute total risk score and next annexure decision
  const hasRiskSelection = useMemo(() => {
    const cn = formValues.consequenceScore;
    const cm = formValues.complexityScore;
    const f = formValues.familiarityScore;
    return cn !== undefined || cm !== undefined || f !== undefined;
  }, [formValues.consequenceScore, formValues.complexityScore, formValues.familiarityScore]);
 
  const totalRiskScore = useMemo(() => {
    const cn = Number(formValues.consequenceScore || 0);
    const cm = Number(formValues.complexityScore || 0);
    const f = Number(formValues.familiarityScore || 0);
    return cn + cm + f;
  }, [formValues.consequenceScore, formValues.complexityScore, formValues.familiarityScore]);
 
  const changeCategory = useMemo(() => (totalRiskScore > 3 ? "Complex" : "Simple"), [totalRiskScore]);
  const nextAnnexureType = useMemo(() => (totalRiskScore > 3 ? "Annexure 3 Complex" : "Annexure 3 Simple"), [totalRiskScore]);
 
  const handleInputChange = (field, value) => {
    setFormValues(prev => ({
      ...prev,
      [field]: value,
    }));
  };
 
  // ✅ Checkbox: keep false as explicit choice (step stays green)
  const handleCheckboxChange = (field, checked) => {
    setFormValues(prev => ({
      ...prev,
      [field]: checked, // true or false — both are valid user choices
    }));
  };
 
  const handleRadioBoolean = (field, boolVal) => {
    handleInputChange(field, boolVal);
  };
 
  const handleRadioString = (field, value) => {
    handleInputChange(field, value);
  };
 
  const assessmentQuestions = [
    "Is there any statutory clearance required?",
    "Impact of proposed modification on Environment?",
    "Impact of proposed modification on Energy?",
    "Are there any systems going idle due to this change?",
    "Detailed design calculations of the proposed change?",
    "Cost of the proposed new system?",
  ];
 
  // 🔹 Reusable Card Wrapper
  const StepCard = ({ icon: Icon, iconColor, title, children }) => (
    <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
      <div className="bg-yellow-50 px-6 py-4 border-b text-center">
        <h3 className="text-2xl font-bold flex items-center justify-center text-gray-900">
          {Icon && <Icon className={`w-6 h-6 mr-2 ${iconColor}`} />}
          {title}
        </h3>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
 
  // 🔹 Steps
  const steps = [
    // 0 - Basic Information
    <StepCard key="basic" icon={Building2} iconColor="text-green-600" title="Basic Information">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-base font-medium">Plant</label>
          <input
            value={formValues.plant || ""}
            onChange={(e) => handleInputChange("plant", e.target.value)}
            readOnly={isMerged}
            className={`mt-1 w-full border rounded px-3 py-2 text-base ${isMerged ? "bg-gray-100" : ""}`}
            placeholder="Plant"
          />
        </div>
        <div>
          <label className="text-base font-medium">Area</label>
          <input
            value={formValues.area || ""}
            onChange={(e) => handleInputChange("area", e.target.value)}
            readOnly={isMerged}
            className={`mt-1 w-full border rounded px-3 py-2 text-base ${isMerged ? "bg-gray-100" : ""}`}
            placeholder="Area"
          />
        </div>
        <div>
          <label className="text-base font-medium">Change Title</label>
          <input
            value={formValues.changeTitle || ""}
            onChange={(e) => handleInputChange("changeTitle", e.target.value)}
            readOnly={isMerged}
            className={`mt-1 w-full border rounded px-3 py-2 text-base ${isMerged ? "bg-gray-100" : ""}`}
            placeholder="Change Title"
          />
        </div>
        <div>
          <label className="text-base font-medium">MOC Number</label>
          <input
            value={formValues.mocNumber || ""}
            onChange={(e) => handleInputChange("mocNumber", e.target.value)}
            readOnly={isMerged}
            className={`mt-1 w-full border rounded px-3 py-2 text-base ${isMerged ? "bg-gray-100" : ""}`}
            placeholder="MOC Number"
          />
        </div>
      </div>
    </StepCard>,
 
    // 1 - Reason for Change
    <StepCard key="reason" icon={FileText} iconColor="text-blue-600" title="Reason for Change">
      <p className="text-base text-gray-600 mb-4">(tick whatever is applicable)</p>
      <div className="flex flex-wrap gap-4 mb-4">
        {{
          enhancedSafety: "Enhanced Safety",
          qualityImprovement: "Quality Improvement",
          easeOperationsMaintenance: "Ease in Operations & Maintenance",
        } &&
          Object.entries({
            enhancedSafety: "Enhanced Safety",
            qualityImprovement: "Quality Improvement",
            easeOperationsMaintenance: "Ease in Operations & Maintenance",
          }).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 px-3 py-2 border rounded cursor-pointer">
              <input
                type="checkbox"
                checked={!!formValues[key]}
                onChange={(e) => handleCheckboxChange(key, e.target.checked)}
                className="w-4 h-4"
              />
              <span className="text-base">{label}</span>
            </label>
          ))}
      </div>
      <label className="block text-base font-medium mb-2">Brief description of existing system / procedure</label>
      <textarea
        value={formValues.existingSystemDescription || ""}
        onChange={(e) => handleInputChange("existingSystemDescription", e.target.value)}
        rows={4}
        className="w-full border rounded px-3 py-2 text-base"
        placeholder="Describe the existing system / procedure..."
      />
    </StepCard>,
 
    // 2 - Type of Change
    <StepCard key="type" icon={Calendar} iconColor="text-pink-600" title="Type of Change">
      <div className="space-y-3">
        <label className="flex items-center gap-3 text-base">
          <input
            type="radio"
            name="typeOfChange"
            value="temporary"
            checked={formValues.typeOfChange === "temporary"}
            onChange={() => handleInputChange("typeOfChange", "temporary")}
            className="w-4 h-4"
          />
          <span>Temporary (No. of days)</span>
          <input
            type="number"
            min={0}
            value={formValues.temporaryDays || ""}
            onChange={(e) => handleInputChange("temporaryDays", e.target.value)}
            disabled={formValues.typeOfChange !== "temporary"}
            className="ml-3 w-28 border rounded px-2 py-1 text-base"
          />
        </label>
        <label className="flex items-center gap-3 text-base">
          <input
            type="radio"
            name="typeOfChange"
            value="permanent"
            checked={formValues.typeOfChange === "permanent"}
            onChange={() => handleInputChange("typeOfChange", "permanent")}
            className="w-4 h-4"
          />
          <span>Permanent</span>
        </label>
        <label className="flex items-center gap-3 text-base">
          <input
            type="radio"
            name="typeOfChange"
            value="trial"
            checked={formValues.typeOfChange === "trial"}
            onChange={() => handleInputChange("typeOfChange", "trial")}
            className="w-4 h-4"
          />
          <span>Trial</span>
        </label>
      </div>
    </StepCard>,
 
    // 3 - System Details
    <StepCard key="system" icon={Hash} iconColor="text-purple-600" title="System Details">
      <label className="block text-base font-medium mb-2">Drawbacks / problems faced with existing system</label>
      <textarea
        value={formValues.existingSystemProblems || ""}
        onChange={(e) => handleInputChange("existingSystemProblems", e.target.value)}
        rows={3}
        className="w-full border rounded px-3 py-2 mb-3 text-base"
        placeholder="Drawbacks / problems..."
      />
      <label className="block text-base font-medium mb-2">Equipment name & Code</label>
      <input
        value={formValues.equipmentNameCode || ""}
        onChange={(e) => handleInputChange("equipmentNameCode", e.target.value)}
        className="w-full border rounded px-3 py-2 mb-3 text-base"
        placeholder="Equipment name & code"
      />
      <label className="block text-base font-medium mb-2">Reference drawing / document number (old & new)</label>
      <textarea
        value={formValues.referenceDrawings || ""}
        onChange={(e) => handleInputChange("referenceDrawings", e.target.value)}
        rows={2}
        className="w-full border rounded px-3 py-2 text-base"
        placeholder="Reference drawing / document number..."
      />
    </StepCard>,
 
    // 4 - Risk Matrix
    <StepCard key="risk" icon={Shield} iconColor="text-orange-600" title="Risk Assessment Matrix">
      <table className="w-full text-base border">
        <thead>
          <tr className="bg-gray-50">
            <th className="px-3 py-2 border">Factor</th>
            <th className="px-3 py-2 border text-center">Minor (1)</th>
            <th className="px-3 py-2 border text-center">Severe (2)</th>
          </tr>
        </thead>
        <tbody>
          {{
            consequence: "Consequence (Cn)",
            complexity: "Complexity (Cm)",
            familiarity: "Familiarity (F)",
          } &&
            Object.entries({
              consequence: "Consequence (Cn)",
              complexity: "Complexity (Cm)",
              familiarity: "Familiarity (F)",
            }).map(([key, label]) => (
              <tr key={key}>
                <td className="px-3 py-2 border">{label}</td>
                <td className="px-3 py-2 border text-center">
                  <input
                    type="radio"
                    name={`${key}Score`}
                    value={1}
                    checked={formValues[`${key}Score`] === 1}
                    onChange={() => handleInputChange(`${key}Score`, 1)}
                    className="w-4 h-4"
                  />
                </td>
                <td className="px-3 py-2 border text-center">
                  <input
                    type="radio"
                    name={`${key}Score`}
                    value={2}
                    checked={formValues[`${key}Score`] === 2}
                    onChange={() => handleInputChange(`${key}Score`, 2)}
                    className="w-4 h-4"
                  />
                </td>
              </tr>
            ))}
        </tbody>
      </table>
      {hasRiskSelection && (
      <div className="mt-4 p-4 border rounded bg-gray-50">
  {/* Row 1 */}
  <div className="flex justify-between">
    <div className="text-base font-medium">
      Total Risk Score: <span className="font-bold">{totalRiskScore}</span>
    </div>
    <div className="text-base font-medium">Change Category:</div>
  </div>

  {/* Row 2 */}
  <div className="flex justify-between mt-2">
    <div className="text-base text-gray-700">
      Next:{" "}
      {changeCategory === "Complex"
        ? "Check Point for COMPLEX CHANGES (Annexure IV)"
        : "Check Points for SIMPLE CHANGES (Annexure III)"}
    </div>
    <div className="text-base font-semibold uppercase">{changeCategory}</div>
  </div>
</div>


      )}
      {!hasRiskSelection && (
        <div className="mt-4 text-sm text-gray-600">Risk assessment is optional. You can proceed without selection.</div>
      )}
    </StepCard>,
 
    // 5 - Hazard
    <StepCard key="hazard" icon={AlertTriangle} iconColor="text-red-600" title="Process Hazard Analysis">
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-base">
            <input
              type="checkbox"
              checked={!!formValues.processHazardRequired}
              onChange={(e) => handleCheckboxChange("processHazardRequired", e.target.checked)}
              className="w-4 h-4"
            />
            <span>Required</span>
          </label>
          <label className="flex items-center gap-2 text-base">
            <input
              type="checkbox"
              checked={!!formValues.processHazardNotRequired}
              onChange={(e) => handleCheckboxChange("processHazardNotRequired", e.target.checked)}
              className="w-4 h-4"
            />
            <span>Not Required</span>
          </label>
        </div>
        <p className="text-base text-gray-600">(HAZOP / HIRA / BOWTIE / What If / FMEA / FTA / LOPA / QRA)</p>
      </div>
    </StepCard>,
 
    // 6 - PSSR
    <StepCard key="pssr" icon={Calendar} iconColor="text-pink-600" title="Pre-Start Up Safety Review (PSSR)">
      <div className="space-y-3">
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-base">
            <input
              type="radio"
              name="pssr"
              value="required"
              checked={formValues.pssrRequired === true}
              onChange={() => handleRadioBoolean("pssrRequired", true)}
              className="w-4 h-4"
            />
            <span>Required</span>
          </label>
          <label className="flex items-center gap-2 text-base">
            <input
              type="radio"
              name="pssr"
              value="not_required"
              checked={formValues.pssrRequired === false}
              onChange={() => handleRadioBoolean("pssrRequired", false)}
              className="w-4 h-4"
            />
            <span>Not Required</span>
          </label>
        </div>
        {formValues.pssrRequired === true && (
          <div className="mt-3 border rounded p-3 bg-gray-50">
            <div className="text-base font-medium mb-2">If Required — Select applicable review(s):</div>
            <div className="flex flex-wrap gap-3">
              {["HAZOP", "HIRA", "BOWTIE", "What If", "FMEA", "FTA", "LOPA", "QRA"].map((type) => (
                <label key={type} className="flex items-center gap-2 px-3 py-2 border rounded cursor-pointer text-base">
                  <input
                    type="checkbox"
                    checked={!!formValues[`pssr_${type}`]}
                    onChange={(e) => handleCheckboxChange(`pssr_${type}`, e.target.checked)}
                    className="w-4 h-4"
                  />
                  <span>{type}</span>
                </label>
              ))}
            </div>
            <label className="block text-base font-medium mt-3">Details / Remarks (if any):</label>
            <textarea
              value={formValues.pssrDetails || ""}
              onChange={(e) => handleInputChange("pssrDetails", e.target.value)}
              rows={3}
              className="w-full border rounded px-3 py-2 text-base"
              placeholder="Enter PSSR details, scope, dates, participants..."
            />
          </div>
        )}
      </div>
    </StepCard>,
 
    // 7+ - Assessment Questions
    ...assessmentQuestions.map((q, i) => (
      <StepCard key={`q_${i}`} icon={FileText} iconColor="text-indigo-600" title={`Assessment Question ${i + 1}`}>
        <p className="text-base mb-4">{q}</p>
        <div className="flex gap-6">
          {["YES", "NO", "N/A"].map((opt) => (
            <label key={opt} className="flex items-center gap-2 text-base">
              <input
                type="radio"
                name={`question_${i}`}
                value={opt}
                checked={formValues[`question_${i}`] === opt}
                onChange={(e) => handleRadioString(`question_${i}`, e.target.value)}
                className="w-4 h-4"
              />
              <span>{opt}</span>
            </label>
          ))}
        </div>
      </StepCard>
    )),
  ];
 
  const totalSteps = steps.length;
  const onPrev = () => setStep((s) => Math.max(0, s - 1));
  const onNext = () => setStep((s) => Math.min(totalSteps - 1, s + 1));
  const goToStep = (stepNumber) => setStep(stepNumber);
 
  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      if (mergedData && onSubmit) {
        // If this is a merged form, use the custom onSubmit handler
        onSubmit({
          ...formValues,
          totalRiskScore,
          changeCategory,
          nextAnnexureType,
        });
        return;
      }
 
      // Regular Annexure 2 submission
      const submissionData = {
        annexureType: "Annexure 2",
        basicInfo: {
          plant: formValues.plant || "",
          area: formValues.area || "",
          changeTitle: formValues.changeTitle || "",
          hodInitiator: user?.department?.name || "Unknown Department",
        },
        formData: {
          ...formValues,
          totalRiskScore,
          changeCategory,
          nextAnnexureType,
        },
        status: "created",
        submittedAt: new Date().toISOString(),
        submittedBy: user?.fullName || user?.name || "Unknown User",
        summary: {
          mocNumber: formValues.mocNumber || "",
          typeOfChange: formValues.typeOfChange || "",
          riskScore: totalRiskScore,
          changeCategory,
          nextAnnexureType,
          totalSteps: totalSteps,
          completedSteps: step + 1
        }
      };
 
      const response = await jsonDataApi.save(submissionData);
     
      if (response.success) {
        alert("Annexure 2 submitted successfully!");
        if (onSubmit) {
          onSubmit({ ...submissionData, id: response.data.id });
        }
      } else {
        alert("Failed to submit form. Please try again.");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      alert("Error submitting form. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };
 
  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <div className="mb-4">
        <BackButton />
      </div>
      {/* Heading */}
      <div className="text-center mb-6">
        <h2 className="text-4xl font-bold">ANNEXURE - II</h2>
        <p className="text-xl text-green-600">Change of Management Form</p>
        {mergedData && (
          <div className="mt-4 bg-gradient-to-r from-blue-100 to-indigo-100 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-center gap-2 text-blue-800">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="font-medium">Creating from Approved Annexure 1</span>
            </div>
            <p className="text-sm text-blue-600 mt-1">
              Basic information from Annexure 1 has been pre-filled
            </p>
          </div>
        )}
      </div>
 
      {/* Stepper with navigation buttons */}
      <div className="mb-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => goToStep(0)}
            disabled={step === 0}
            className={`p-1 rounded ${step === 0 ? "text-gray-400 cursor-not-allowed" : "text-gray-600 hover:bg-gray-100"}`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
         
          {Array.from({ length: totalSteps }).map((_, idx) => {
            const active = idx === step;
            const done = idx < step;
            const filled = isStepFilled(idx);
            return (
              <div key={idx} className="flex-1 flex items-center">
                <button
                  onClick={() => goToStep(idx)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-base font-medium ${
                   
                   
                       active
                        ? "bg-blue-500 text-white"
                        : filled
                          ? "bg-green-500 text-white"
                          : "bg-gray-200 text-gray-600"
                  } ${active ? "ring-2 ring-blue-300" : ""}`}
                >
                  {idx + 1}
                </button>
                {idx < totalSteps - 1 && (
                  <div
                    className={`flex-1 h-1 mx-2 ${
                      done
                        ? "bg-green-500"
                        : active
                          ? "bg-blue-300"
                          : filled
                            ? "bg-green-300"
                            : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
            );
          })}
         
          <button
            onClick={() => goToStep(totalSteps - 1)}
            disabled={step === totalSteps - 1}
            className={`p-1 rounded ${step === totalSteps - 1 ? "text-gray-400 cursor-not-allowed" : "text-gray-600 hover:bg-gray-100"}`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
 
      {/* Slide content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -100, opacity: 0 }}
          transition={{ duration: 0.45 }}
        >
          {steps[step]}
        </motion.div>
      </AnimatePresence>
 
      {/* Navigation */}
      <div className="flex justify-between items-center mt-6">
        <button
          onClick={onPrev}
          disabled={step === 0}
          className={`px-4 py-2 rounded ${step === 0 ? "bg-gray-300 text-gray-600 cursor-not-allowed" : "bg-gray-800 text-white hover:bg-black"}`}
        >
          Previous
        </button>
        <div className="flex items-center gap-3">
          <div className="text-base text-gray-600">
            {step + 1} / {totalSteps}
          </div>
          {step < totalSteps - 1 ? (
            <button onClick={onNext} className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">
              Next
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {isSubmitting ? "Submitting..." : "Submit"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
