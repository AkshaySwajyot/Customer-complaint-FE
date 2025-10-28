import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Building2, MapPin, FileText, User } from "lucide-react";
import { jsonDataApi } from "../../components/services/api.jsx";
import { useAuth } from "../auth/AuthContext";
import BackButton from "../components/BackButton";
 
const questions = [
  "Is the original design intent being changed",
  "Has the same change been unsuccessful elsewhere",
  "Have risks and hazards associated with this equipment been identified",
  "Has there been any change to material of construction",
  "Could this change hinders access to other equipment",
  "Has this design been previously changed",
  "Could this change impact the supply or consumption of utilities",
  "Could this change create any new hazards during construction or in later service",
  "Is there any change to procedures or operating conditions",
  "Is change unintended (unplanned)",
  "Are there any upstream or downstream effects as a result of this change",
  "Is over pressure protection required as a result of this change",
  "Are there any additional features for safety required",
  "Is there any impact on existing safety equipment (trips/alarms etc.)",
  "Is there any impact on fire protection / preventive facilities",
  "Will the performance characteristics of the equipment, facility or the system be altered",
  "Are there any changes required to training or procedures as a result of this change",
  "Is there any increase in hazardous or flammable material inventory",
  "Could this change increase or cause any impact on - Air, Water, Land, Flora and Fauna",
  "Will the change cause or increase housekeeping concern",
  "Will this change increase or cause consumption of resources including natural resources",
  "Will this change increase or cause wastage of any resources including natural resources",
  "Will the change increase the existing risk or create new risk to occupational health (acute or chronic)",
  "Will the change cause risk of damage of any equipment/property",
  "Will this change cause impact on energy performance",
  "Whether changes done to legal & other requirements",
];
 
const formatQuestion = (text) => {
  const importantWords = ["change", "risk", "safety", "impact", "hazards"];
  return text.split(" ").map((word, idx) => {
    const capWord = word.charAt(0).toUpperCase() + word.slice(1);
    if (importantWords.some((imp) => imp.toLowerCase() === word.toLowerCase())) {
      return (
        <span key={idx} className="font-bold text-blue-600">
          {capWord}{" "}
        </span>
      );
    }
    return <span key={idx}>{capWord} </span>;
  });
};
 
export default function AnnexureExam({ annexureId, formData, onSubmit }) {
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [answers, setAnswers] = useState(formData?.answers || {});
  const [basicInfo, setBasicInfo] = useState(formData?.basicInfo || {
    plant: "",
    area: "",
    changeTitle: "",
    hodInitiator: user?.department?.name || "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
 
  // Check user permissions
  const roleName = (user?.role?.name || "").toLowerCase();
  const deptName = (user?.department?.name || "").toLowerCase();
  const isAlphaUser = deptName === "alpha" || user?.userType === "SUPER_ADMIN";
  const isInitiator = roleName.includes("initiator");
  const canFillForm = isAlphaUser && isInitiator;
 
  const handleAnswer = (answer) => {
    setAnswers((prev) => ({ ...prev, [step - 1]: answer }));
    setDirection(1);
    if (step < questions.length) {
      setTimeout(() => setStep(step + 1), 200);
    } else if (step === questions.length) {
      setTimeout(() => setStep(step + 1), 200);
    }
  };
 
  const handleBasicInfoChange = (e) => {
    setBasicInfo({ ...basicInfo, [e.target.name]: e.target.value });
  };
 
  const jumpToStep = (num) => {
    setDirection(num > step ? 1 : -1);
    setStep(num);
  };
 
  const prevStep = () => {
    if (step > 0) {
      setDirection(-1);
      setStep(step - 1);
    }
  };
 
  const variants = {
    enter: (dir) => ({
      x: dir > 0 ? "100%" : "-100%",
      opacity: 0,
      position: "absolute"
    }),
    center: {
      x: 0,
      opacity: 1,
      position: "relative"
    },
    exit: (dir) => ({
      x: dir < 0 ? "100%" : "-100%",
      opacity: 0,
      position: "absolute"
    }),
  };
 
  const yesCount = Object.values(answers).filter((a) => a === "Yes").length;
  const noCount = Object.values(answers).filter((a) => a === "No").length;
  const pending = questions.length - Object.keys(answers).length;
 
  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const formData = {
        annexureType: "Annexure 1",
        basicInfo,
        answers,
        status: "created",
        submittedAt: new Date().toISOString(),
        submittedBy: user?.fullName || user?.name || "Unknown User",
        summary: {
          totalQuestions: questions.length,
          yesCount,
          noCount,
          riskLevel: yesCount > 10 ? "High" : yesCount > 5 ? "Medium" : "Low"
        }
      };
 
      const response = await jsonDataApi.save(formData);
     
      if (response.success) {
        alert("Annexure 1 submitted successfully!");
        if (onSubmit) {
          onSubmit({ ...formData, id: response.data.id });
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
 
  if (!canFillForm) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-red-800 mb-2">Access Denied</h3>
          <p className="text-red-600 mb-4">
            Only Alpha department initiators can fill Annexure 1 forms.
          </p>
          <p className="text-sm text-red-500">
            Your role: {user?.role?.name || "Unknown"} | Department: {user?.department?.name || "Unknown"}
          </p>
        </div>
      </div>
    );
  }
 
  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-4">
        <BackButton />
      </div>
     
      {/* Top Status Boxes */}
      <div className="flex justify-center gap-6 mb-6 text-lg font-semibold">
        <div className="flex items-center justify-center w-28 h-14 bg-green-100 text-green-700 font-bold rounded-xl shadow">
          Yes: {yesCount}
        </div>
        <div className="flex items-center justify-center w-28 h-14 bg-red-100 text-red-700 font-bold rounded-xl shadow">
          No: {noCount}
        </div>
        <div className="flex items-center justify-center w-28 h-14 bg-yellow-100 text-yellow-700 font-bold rounded-xl shadow">
          Pending: {pending}
        </div>
      </div>
 
      {/* Question Numbers */}
      {step > 0 && step <= questions.length && (
        <div className="flex flex-wrap justify-center gap-3 mb-6">
          {questions.map((_, idx) => (
            <button
              key={idx}
              className={`w-12 h-12 rounded-full text-sm font-bold flex items-center justify-center transition transform hover:scale-110 ${
                step - 1 === idx
                  ? "bg-blue-500 text-white shadow-lg"
                  : answers[idx] === "Yes"
                  ? "bg-green-200 text-green-800"
                  : answers[idx] === "No"
                  ? "bg-red-200 text-red-800"
                  : "bg-gray-200 text-gray-600"
              }`}
              onClick={() => jumpToStep(idx + 1)}
            >
              {idx + 1}
            </button>
          ))}
        </div>
      )}
 
      {/* 👇 Dynamic Height Container */}
      <div
        className="relative mb-6 transition-all duration-300 ease-in-out"
        style={{
          minHeight: step > 0 && step <= questions.length ? '320px' : 'auto',
          height: step > 0 && step <= questions.length ? '320px' : 'auto'
        }}
      >
        <AnimatePresence custom={direction} mode="wait">
          {/* Step 0: Basic Info */}
          {step === 0 && (
            <motion.div
              key="basic"
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="w-full bg-white p-6 rounded-2xl shadow-lg border border-gray-200 flex flex-col justify-between"
            >
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Basic Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  name="plant"
                  value={basicInfo.plant}
                  onChange={handleBasicInfoChange}
                  placeholder="Plant"
                  className="w-full border rounded px-3 py-2"
                />
                <input
                  name="area"
                  value={basicInfo.area}
                  onChange={handleBasicInfoChange}
                  placeholder="Area"
                  className="w-full border rounded px-3 py-2"
                />
                <input
                  name="changeTitle"
                  value={basicInfo.changeTitle}
                  onChange={handleBasicInfoChange}
                  placeholder="Change Title"
                  className="w-full border rounded px-3 py-2"
                />
                <input
                  name="hodInitiator"
                  value={basicInfo.hodInitiator}
                  onChange={handleBasicInfoChange}
                  placeholder="HOD Initiator"
                  className="w-full border rounded px-3 py-2 bg-gray-100"
                  readOnly
                />
              </div>
              <div className="flex justify-end mt-4">
                <button
                  className="px-6 py-2 bg-blue-500 text-white rounded-lg font-semibold"
                  onClick={() => setStep(1)}
                  disabled={
                    !basicInfo.plant ||
                    !basicInfo.area ||
                    !basicInfo.changeTitle ||
                    !basicInfo.hodInitiator
                  }
                >
                  Start Questions
                </button>
              </div>
            </motion.div>
          )}
 
          {/* Steps 1–26: Questions — FIXED HEIGHT */}
          {step > 0 && step <= questions.length && (
            <motion.div
              key={step}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="w-full bg-white p-6 rounded-2xl shadow-lg border border-gray-200 flex flex-col justify-between"
              style={{ height: '200px' }} // 👈 FIXED HEIGHT
            >
              <h2 className="text-xl font-semibold text-gray-800 mb-6 leading-tight">
                Q{step}: <div className="inline">{formatQuestion(questions[step - 1])}</div>
              </h2>
 
              <div className="flex gap-6 mb-6 justify-center">
                <button
                  className={`px-8 py-3 rounded-lg font-semibold text-lg w-28 transition-all ${
                    answers[step - 1] === "Yes"
                      ? "bg-green-500 text-white shadow-lg"
                      : "bg-gray-200 hover:bg-green-100"
                  }`}
                  onClick={() => handleAnswer("Yes")}
                >
                  Yes
                </button>
                <button
                  className={`px-8 py-3 rounded-lg font-semibold text-lg w-28 transition-all ${
                    answers[step - 1] === "No"
                      ? "bg-red-500 text-white shadow-lg"
                      : "bg-gray-200 hover:bg-red-100"
                  }`}
                  onClick={() => handleAnswer("No")}
                >
                  No
                </button>
              </div>
            </motion.div>
          )}
 
          {/* Summary Step — DYNAMIC HEIGHT, NO SCROLL */}
          {step > questions.length && (
            <motion.div
              key="summary"
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="w-full bg-white p-6 rounded-2xl shadow-lg border border-gray-200"
            >
              <h2 className="text-xl font-semibold text-gray-800 mb-6 text-center">
                Review Your Answers
              </h2>
             
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {questions.map((question, index) => {
                  const answer = answers[index];
                  const cardClass =
                    answer === "Yes"
                      ? "bg-green-50 border-green-200"
                      : answer === "No"
                      ? "bg-red-50 border-red-200"
                      : "bg-white border-gray-200";
                  const textClass =
                    answer === "Yes"
                      ? "text-green-600"
                      : answer === "No"
                      ? "text-red-600"
                      : "text-gray-600";
 
                  return (
                    <div
                      key={index}
                      className={`p-3 rounded-lg border text-sm ${cardClass}`}
                    >
                      <p className="font-medium text-gray-700 mb-1">
                        <span className="font-bold">Q{index + 1}:</span> {question}
                      </p>
                      <p className={`font-semibold ${textClass}`}>
                        Answer: {answer || "Not answered"}
                      </p>
                    </div>
                  );
                })}
              </div>
             
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-red-600">{yesCount}</div>
                    <div className="text-sm text-gray-600">Yes Answers</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-600">{noCount}</div>
                    <div className="text-sm text-gray-600">No Answers</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-blue-600">{questions.length}</div>
                    <div className="text-sm text-gray-600">Total Questions</div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
 
      {/* Bottom Navigation */}
      <div className="flex justify-between">
        <button
          className="px-6 py-2 bg-gray-300 rounded-lg text-lg font-semibold hover:bg-gray-400 disabled:opacity-50"
          onClick={prevStep}
          disabled={step === 0}
        >
          Previous
        </button>
       
        <div className="flex gap-3">
          {step > questions.length && (
            <button
              className="px-6 py-2 bg-gray-400 text-white rounded-lg text-lg font-semibold hover:bg-gray-500"
              onClick={() => setStep(questions.length)}
            >
              Back to Questions
            </button>
          )}
         
          {step > questions.length && (
            <button
              className="px-6 py-2 bg-green-600 text-white rounded-lg text-lg font-semibold hover:bg-green-700 disabled:opacity-50"
              onClick={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Submit Form"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
 