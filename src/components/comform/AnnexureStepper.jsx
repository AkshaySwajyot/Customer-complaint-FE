import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, Clock, AlertCircle, ArrowRight } from "lucide-react";

export default function AnnexureStepper({ steps, currentStep }) {
  const getStepStatus = (index) => {
    if (index < currentStep) return 'completed';
    if (index === currentStep) return 'current';
    return 'pending';
  };

  const getStepIcon = (index, status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-6 h-6" />;
      case 'current':
        return <Clock className="w-6 h-6 animate-pulse" />;
      default:
        return <span className="text-lg font-bold">{index + 1}</span>;
    }
  };

  const getStepColors = (status) => {
    switch (status) {
      case 'completed':
        return {
          bg: "from-green-500 to-emerald-600",
          border: "border-green-500",
          text: "text-white",
          shadow: "shadow-green-500/30"
        };
      case 'current':
        return {
          bg: "from-blue-500 to-indigo-600",
          border: "border-blue-500",
          text: "text-white",
          shadow: "shadow-blue-500/40"
        };
      default:
        return {
          bg: "from-gray-100 to-gray-200",
          border: "border-gray-300",
          text: "text-gray-500",
          shadow: "shadow-gray-200/50"
        };
    }
  };

  const getConnectorColors = (index) => {
    if (index < currentStep) return "from-green-500 to-blue-500";
    return "from-gray-200 to-gray-300";
  };

  return (
<div className="w-full max-w-4xl mx-auto mb-8 mt-[100px]">      {/* Progress Header */}
      

      {/* Progress Bar */}
      <div className="relative mb-8">
        {/* Base Bar */}
        <div className="absolute top-7 left-0 right-0 h-0.5 bg-gray-200 rounded-full"></div>

        {/* Progress Fill */}
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="absolute top-7 left-0 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full shadow-sm"
        />

        {/* Step Circles */}
        <div className="relative flex justify-between">
          {steps.map((step, index) => {
            const status = getStepStatus(index);
            const colors = getStepColors(status);

            return (
              <div key={index} className="flex flex-col items-center group relative">
                {/* Step Circle */}
                <motion.div
                  initial={false}
                  animate={{
                    scale: status === 'current' ? 1.4 : 1,
                    rotate: status === 'completed' ? [0, 360] : 0
                  }}
                  transition={{
                    scale: { duration: 0.3 },
                    rotate: { duration: 0.6, delay: 0.2 }
                  }}
                  className={`
                    relative w-14 h-14 rounded-full border-2 ${colors.border}
                    bg-gradient-to-br ${colors.bg} ${colors.text}
                    shadow-md flex items-center justify-center
                    transition-all duration-300
                    ${status === 'current' ? 'ring-4 ring-blue-200 animate-pulse' : ''}
                  `}
                >
                  <div className="relative z-10">
                    {getStepIcon(index, status)}
                  </div>

                  {/* Completion Sparkle */}
                  <AnimatePresence>
                    {status === 'completed' && (
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1.5, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ duration: 0.4 }}
                        className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full flex items-center justify-center"
                      >
                        <div className="w-2 h-2 bg-yellow-200 rounded-full animate-ping"></div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>

                {/* Step Label */}
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 + 0.3 }}
                  className="mt-3 text-center max-w-28"
                >
                  <h3 className={`text-sm font-semibold transition-colors duration-300 ${
                    status === 'completed' ? 'text-green-600' :
                    status === 'current' ? 'text-blue-600' : 'text-gray-500'
                  }`}>
                    {step}
                  </h3>

                  {/* Status Badge */}
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: index * 0.1 + 0.5 }}
                    className={`inline-flex items-center mt-1 px-2 py-1 rounded-full text-xs font-medium ${
                      status === 'completed' ? 'bg-green-100 text-green-700' :
                      status === 'current' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {status === 'completed' && <CheckCircle className="w-3 h-3 mr-1" />}
                    {status === 'current' && <Clock className="w-3 h-3 mr-1" />}
                    {status === 'pending' && <AlertCircle className="w-3 h-3 mr-1" />}
                    {status === 'completed' ? 'Done' :
                     status === 'current' ? 'Active' : 'Pending'}
                  </motion.div>
                </motion.div>

                {/* Connector to Next Step */}
                {index < steps.length - 1 && (
                  <div className="absolute top-7 left-1/2 w-full h-0.5 flex items-center pointer-events-none">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: index < currentStep ? 1 : 0 }}
                      transition={{ duration: 0.6, delay: 0.3 }}
                      className={`w-full h-0.5 bg-gradient-to-r ${getConnectorColors(index)} rounded-full origin-left shadow-sm`}
                    />

                    {/* Arrow */}
                    {index < currentStep && (
                      <motion.div
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.8, duration: 0.4 }}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2"
                      >
                        <ArrowRight className="w-3 h-3 text-blue-500" />
                      </motion.div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Details Card */}
      <AnimatePresence mode="wait">
  <motion.div
    key={currentStep}
    initial={{ opacity: 0, y: 10, scale: 0.95 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0, y: -10, scale: 0.95 }}
    transition={{ duration: 0.4 }}
    className="bg-white rounded-2xl shadow-lg border border-gray-200 p-4 w-[450px] mx-auto"
  >
    <div className="flex items-center justify-between">
      {/* Icon + Step Name */}
      <div className="flex items-center space-x-3">
        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow">
          <Clock className="w-6 h-6 text-white animate-pulse" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-gray-900">
            {steps[currentStep]}
          </h3>
          <p className="text-sm text-gray-500">
            Step {currentStep + 1} of {steps.length} • {Math.round(((currentStep + 1) / steps.length) * 100)}% Complete
          </p>
        </div>
      </div>

      {/* Completed / Remaining */}
      <div className="flex items-center space-x-3 text-sm">
        {currentStep > 0 && (
          <div className="flex items-center space-x-1 text-green-600">
            <CheckCircle className="w-4 h-4" />
            <span>{currentStep} done</span>
          </div>
        )}
        {currentStep < steps.length - 1 && (
          <div className="flex items-center space-x-1 text-gray-500">
            <AlertCircle className="w-4 h-4" />
            <span>{steps.length - currentStep - 1} left</span>
          </div>
        )}
      </div>
    </div>

    {/* Progress Bar */}
    <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="h-2 rounded-full bg-blue-500"
      />
    </div>
  </motion.div>
</AnimatePresence>

    </div>
  );
}
