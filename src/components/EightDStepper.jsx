import { motion, useMotionValue, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef } from "react";

export default function EightDStepper({ steps, currentStep, onStepClick }) {
  const progress = useMotionValue(0);
  const prevStep = useRef(currentStep);

  useEffect(() => {
    progress.set(currentStep);
  }, [currentStep]);

  const getStepStatus = (index) => {
    if (index === currentStep) return "current";
    if (index < currentStep) return "completed";
    return "pending";
  };

  const getStepIcon = (index) => <span className="text-sm sm:text-base font-normal">{`D${index}`}</span>;

  const getStepColors = (status) => {
    switch (status) {
      case "completed": return { bg: "from-green-500 to-emerald-600", border: "border-green-500", text: "text-white", pulse: "bg-green-400/30" };
      case "current": return { bg: "from-blue-500 to-indigo-600", border: "border-blue-500", text: "text-white", pulse: "bg-blue-400/30" };
      default: return { bg: "from-gray-200 to-gray-300", border: "border-gray-300", text: "text-gray-700", pulse: "bg-gray-200/30" };
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case "completed": return "Done";
      case "current": return "Active";
      default: return "Pending";
    }
  };

  const getStatusColors = (status) => {
    switch (status) {
      case "completed": return "bg-green-100 text-green-700";
      case "current": return "bg-blue-100 text-blue-700";
      default: return "bg-gray-100 text-gray-500";
    }
  };

  const getConnectorColors = (index) => {
    return index < currentStep ? "from-green-400 to-blue-500" : "from-gray-300 to-gray-400";
  };

  const getAnimateProps = (index) => {
    const direction = prevStep.current < currentStep ? 1 : -1;
    const scale = index === currentStep ? 1.2 : 1;
    const rotate = index === currentStep ? 360 * direction : 0;
    return { scale, rotate };
  };

  return (
    <div className="w-full flex justify-center mb-6 px-2 sm:px-0">
      <div className="w-full max-w-5xl relative">
        <div className="relative p-4 sm:p-6 rounded-2xl bg-white/20 backdrop-blur-md shadow-xl border border-white/30 z-10">
          {/* Connector Thread */}
          <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 h-1 z-0 flex items-center">
            {steps.slice(0, -1).map((_, index) => (
              <div key={index} className="relative flex-1 h-0.5">
                <div className={`w-full h-0.5 bg-gradient-to-r ${getConnectorColors(index)} rounded-full`} />
                {index < currentStep && (
                  <motion.div
                    className="absolute right-0 top-full mt-1"
                    animate={{ y: [0, 3, 0], opacity: [0.3, 1, 0.3] }}
                    transition={{ repeat: Infinity, duration: 1.2 }}
                  >
                    <ArrowRight className="w-4 h-3 sm:w-6 sm:h-4 text-blue-500" />
                  </motion.div>
                )}
              </div>
            ))}
          </div>

          {/* Steps */}
          <div className="flex justify-between relative z-10 overflow-x-auto pb-2 sm:pb-0">
            {steps.map((step, index) => {
              const status = getStepStatus(index);
              const colors = getStepColors(status);

              return (
                <div key={index} className="flex flex-col items-center min-w-[70px] sm:min-w-[80px] relative">
                  <div className="relative w-10 h-10 sm:w-14 sm:h-14 flex items-center justify-center">
                    <motion.div
                      onClick={() => {
                        prevStep.current = currentStep;
                        onStepClick(index);
                      }}
                      initial={false}
                      animate={getAnimateProps(index)}
                      whileHover={{
                        scale: 1.15,
                        y: -2,
                        boxShadow: "0 8px 15px rgba(0,0,0,0.2)"
                      }}
                      transition={{ type: "spring", stiffness: 300, damping: 25 }}
                      className={`cursor-pointer w-full h-full rounded-full border-2 ${colors.border}
                        bg-gradient-to-br ${colors.bg} ${colors.text}
                        shadow-md flex items-center justify-center transition-all duration-300
                        backdrop-blur-sm hover:bg-white/20`}
                    >
                      {status === "current" && (
                        <motion.div
                          className={`absolute inset-0 rounded-full ${colors.pulse}`}
                          animate={{ scale: [1, 1.3, 1], opacity: [0.6, 0.2, 0.6] }}
                          transition={{ repeat: Infinity, duration: 1.5 }}
                        />
                      )}
                      {getStepIcon(index)}
                    </motion.div>
                  </div>

                  <motion.span
                    whileHover={{ scale: 1.05 }}
                    className={`mt-2 px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-medium ${getStatusColors(status)}`}
                  >
                    {getStatusText(status)}
                  </motion.span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}