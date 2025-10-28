import React from "react";
import { motion } from "framer-motion";
import { Building2, MapPin, FileText, Hash, Calendar, User, AlertTriangle, Shield } from "lucide-react";

function Annexure2({ formData, setFormData }) {
  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      annexure2: {
        ...prev.annexure2,
        [field]: value
      }
    }));
  };

  const handleCheckboxChange = (field, checked) => {
    setFormData(prev => ({
      ...prev,
      annexure2: {
        ...prev.annexure2,
        [field]: checked
      }
    }));
  };

  const handleRadioChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      annexure2: {
        ...prev.annexure2,
        [field]: value
      }
    }));
  };

  const formValues = formData.annexure2 || {};

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-8"
    >
      {/* Header */}
      <div className="text-center border-b border-gray-200 pb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Annexure II</h2>
        <p className="text-lg text-green-600 font-medium italic">Change of Management Form</p>
      </div>

      {/* Basic Information */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Building2 className="w-5 h-5 mr-2 text-green-600" />
          Basic Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Building2 className="w-4 h-4 inline mr-1" />
              Plant
            </label>
            <input
              type="text"
              value={formValues.plant || ""}
              onChange={(e) => handleInputChange("plant", e.target.value)}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
              placeholder="Enter plant name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <MapPin className="w-4 h-4 inline mr-1" />
              Area
            </label>
            <input
              type="text"
              value={formValues.area || ""}
              onChange={(e) => handleInputChange("area", e.target.value)}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
              placeholder="Enter area"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <FileText className="w-4 h-4 inline mr-1" />
              Change Title
            </label>
            <input
              type="text"
              value={formValues.changeTitle || ""}
              onChange={(e) => handleInputChange("changeTitle", e.target.value)}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
              placeholder="Enter change title"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Hash className="w-4 h-4 inline mr-1" />
              MOC Number
            </label>
            <input
              type="text"
              value={formValues.mocNumber || ""}
              onChange={(e) => handleInputChange("mocNumber", e.target.value)}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
              placeholder="Enter MOC number"
            />
          </div>
        </div>
      </div>

      {/* Reason for Change */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Reason for Change</h3>
        <p className="text-sm text-gray-600 mb-4">(tick whatever is applicable):</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {[
            { key: "enhancedSafety", label: "Enhanced Safety" },
            { key: "qualityImprovement", label: "Quality Improvement" },
            { key: "easeOperationsMaintenance", label: "Ease in Operations & Maintenance" }
          ].map((option) => (
            <label key={option.key} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
              <input
                type="checkbox"
                checked={formValues[option.key] || false}
                onChange={(e) => handleCheckboxChange(option.key, e.target.checked)}
                className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
              />
              <span className="text-sm font-medium text-gray-700">{option.label}</span>
            </label>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Type of Change:</label>
            <div className="space-y-2">
              {[
                { key: "temporary", label: "Temporary (No. of days: _____)" },
                { key: "permanent", label: "Permanent" },
                { key: "trial", label: "Trial" }
              ].map((option) => (
                <label key={option.key} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={formValues[option.key] || false}
                    onChange={(e) => handleCheckboxChange(option.key, e.target.checked)}
                    className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                  />
                  <span className="text-sm text-gray-700">{option.label}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Brief description of existing system / procedure:
            </label>
            <textarea
              value={formValues.existingSystemDescription || ""}
              onChange={(e) => handleInputChange("existingSystemDescription", e.target.value)}
              rows={4}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
              placeholder="Describe the existing system or procedure..."
            />
          </div>
        </div>
      </div>

      {/* System Details */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">System Details</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Draw backs/problems faced with existing system:
            </label>
            <textarea
              value={formValues.existingSystemProblems || ""}
              onChange={(e) => handleInputChange("existingSystemProblems", e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
              placeholder="Describe problems with existing system..."
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Equipment name & Code:
            </label>
            <input
              type="text"
              value={formValues.equipmentNameCode || ""}
              onChange={(e) => handleInputChange("equipmentNameCode", e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
              placeholder="Enter equipment name and code"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reference drawing / document number in which modification proposed (old and new to be enclosed):
            </label>
            <textarea
              value={formValues.referenceDrawings || ""}
              onChange={(e) => handleInputChange("referenceDrawings", e.target.value)}
              rows={2}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
              placeholder="Enter reference drawing/document numbers..."
            />
          </div>
        </div>
      </div>

      {/* Change Classification */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Change Classification</h3>
        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Change Classification:</p>
            <div className="space-y-2">
              {[
                { key: "simpleChange", label: "Simple Change" },
                { key: "complexChange", label: "Complex Change" }
              ].map((option) => (
                <label key={option.key} className="flex items-center space-x-2">
                  <input
                    type="radio"
                    name="changeClassification"
                    value={option.key}
                    checked={formValues.changeClassification === option.key}
                    onChange={(e) => handleRadioChange("changeClassification", e.target.value)}
                    className="w-4 h-4 text-green-600 border-gray-300 focus:ring-green-500"
                  />
                  <span className="text-sm text-gray-700">{option.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm font-medium text-gray-700 mb-2">
              RISK (Sum Cn+Cm+F) = Score = 3 - Simple Change
            </p>
            <p className="text-sm text-center font-medium text-gray-700">OR</p>
            <p className="text-sm font-medium text-gray-700 mt-2">
              = Score &gt; 3 - Complex Change
            </p>
          </div>
        </div>
      </div>

      {/* Risk Assessment Matrix */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <Shield className="w-5 h-5 mr-2 text-orange-600" />
            Risk Assessment Matrix
          </h3>
        </div>
        
        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-3 py-2 text-left font-medium text-gray-700 border">Factor</th>
                  <th className="px-3 py-2 text-center font-medium text-gray-700 border">Minor</th>
                  <th className="px-3 py-2 text-center font-medium text-gray-700 border">Severe</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="px-3 py-2 border font-medium">Consequence (Cn) of failure</td>
                  <td className="px-3 py-2 border text-center">1</td>
                  <td className="px-3 py-2 border text-center">2</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 border text-xs text-gray-600">(e.g. Loss of containment, injury, pollution)</td>
                  <td className="px-3 py-2 border"></td>
                  <td className="px-3 py-2 border"></td>
                </tr>
                <tr>
                  <td className="px-3 py-2 border font-medium">Complexity (Cm) of change</td>
                  <td className="px-3 py-2 border text-center">Simple</td>
                  <td className="px-3 py-2 border text-center">Moderate</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 border text-xs text-gray-600">(e.g. number of systems, people or processes involved)</td>
                  <td className="px-3 py-2 border text-center">1</td>
                  <td className="px-3 py-2 border text-center">2</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 border font-medium">Familiarity (F) with system</td>
                  <td className="px-3 py-2 border text-center">Familiar</td>
                  <td className="px-3 py-2 border text-center">Novel</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 border text-xs text-gray-600">(e.g. change has been made before or on similar equipment)</td>
                  <td className="px-3 py-2 border text-center">1</td>
                  <td className="px-3 py-2 border text-center">2</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Process Hazard Analysis */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <AlertTriangle className="w-5 h-5 mr-2 text-red-600" />
          Process Hazard Analysis
        </h3>
        
        <div className="space-y-4">
          <div>
            <div className="flex items-center space-x-4 mb-2">
              <span className="text-sm font-medium text-gray-700">Process Hazard Analysis:</span>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formValues.processHazardRequired || false}
                  onChange={(e) => handleCheckboxChange("processHazardRequired", e.target.checked)}
                  className="w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                />
                <span className="text-sm text-gray-700">Required</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formValues.processHazardNotRequired || false}
                  onChange={(e) => handleCheckboxChange("processHazardNotRequired", e.target.checked)}
                  className="w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                />
                <span className="text-sm text-gray-700">Not Required</span>
              </label>
            </div>
            <p className="text-xs text-gray-600">(HAZOP/ HIRA / BOWTIE/ What If / FMEA /FTA /LOPA / QRA):</p>
          </div>

          <div>
            <div className="flex items-center space-x-4 mb-2">
              <span className="text-sm font-medium text-gray-700">Pre-Start Up Safety Review (PSSR):</span>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formValues.pssrRequired || false}
                  onChange={(e) => handleCheckboxChange("pssrRequired", e.target.checked)}
                  className="w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                />
                <span className="text-sm text-gray-700">Required</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formValues.pssrNotRequired || false}
                  onChange={(e) => handleCheckboxChange("pssrNotRequired", e.target.checked)}
                  className="w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                />
                <span className="text-sm text-gray-700">Not Required</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Yes/No/NA Questions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Assessment Questions</h3>
        </div>
        
        <div className="p-6">
          <div className="space-y-6">
            {[
              "Is there any statutory clearance required for the proposed change? If so detailed requirement along with respective act/rule/law to be enclosed",
              "Impact of proposed modification on Environment (Review of existing EIA needs to be enclosed with revision as applicable)",
              "Impact of proposed modification on Energy (Review of existing Energy intensity needs to be enclosed with revision as applicable)",
              "Are there any system /equipment going to be idle /obsolete due to this change? If so detail plan how the old system/equipment is planned to dispose.",
              "Detailed design calculations of the proposed change if applicable.",
              "Cost of the proposed new system /equipment along with estimation/ offers to be enclosed",
              "Person responsible for training of all the concerned team members on proposed new system/procedures"
            ].map((question, index) => (
              <div key={index} className="border-b border-gray-100 pb-4">
                <p className="text-sm text-gray-800 mb-3">{question}</p>
                <div className="flex items-center space-x-4">
                  <span className="text-sm font-medium text-gray-700 min-w-[120px]">Response:</span>
                  {["YES", "NO", "N/A"].map((option) => (
                    <label key={option} className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name={`question_${index}`}
                        value={option}
                        checked={formValues[`question_${index}`] === option}
                        onChange={(e) => handleRadioChange(`question_${index}`, e.target.value)}
                        className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{option}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Cross Functional Team */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <User className="w-5 h-5 mr-2 text-purple-600" />
            Cross Functional Team (CFT) & Approvals
          </h3>
        </div>
        
        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-4 py-3 text-left font-medium text-gray-700 border">Role</th>
                  <th className="px-4 py-3 text-center font-medium text-gray-700 border">Name / Signature / Date</th>
                </tr>
              </thead>
              <tbody>
                {[
                  "MOC Initiator",
                  "Operations", 
                  "E&A",
                  "Mechanical Maintenance",
                  "Safety & Fire Services",
                  "Other"
                ].map((role, index) => (
                  <tr key={index}>
                    <td className="px-4 py-3 border font-medium text-gray-700">
                      {role} {index === 0 && <span className="text-red-500">*</span>}
                    </td>
                    <td className="px-4 py-3 border">
                      <input
                        type="text"
                        value={formValues[`cft_${role.toLowerCase().replace(/\s+/g, '_').replace('&', 'and')}`] || ""}
                        onChange={(e) => handleInputChange(`cft_${role.toLowerCase().replace(/\s+/g, '_').replace('&', 'and')}`, e.target.value)}
                        className="w-full px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                        placeholder={index === 0 ? "Mr.Ramanathan." : ""}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 space-y-4">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Review and Approvals by Technical Review Committee:</h4>
              <p className="text-sm text-gray-600 mb-3">(Simple & Complex).</p>
              <div className="space-y-2">
                {[
                  "Head Operations",
                  "Head Electrical Maintenance", 
                  "Head Mech. Maintenance",
                  "Head Re-Engineering & Drawing",
                  "Section Head Safety",
                  "Others (Environment, EMD etc as applicable)"
                ].map((role, index) => (
                  <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-700">{role}</span>
                    <input
                      type="text"
                      value={formValues[`approval_${role.toLowerCase().replace(/\s+/g, '_').replace(/[(),.&]/g, '')}`] || ""}
                      onChange={(e) => handleInputChange(`approval_${role.toLowerCase().replace(/\s+/g, '_').replace(/[(),.&]/g, '')}`, e.target.value)}
                      className="w-64 px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                      placeholder="Date & Signature"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Approvals:</p>
                <div className="space-y-2">
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={formValues.changeApproved || false}
                      onChange={(e) => handleCheckboxChange("changeApproved", e.target.checked)}
                      className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                    />
                    <span className="text-sm text-gray-700">Change Approved</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={formValues.changeRejected || false}
                      onChange={(e) => handleCheckboxChange("changeRejected", e.target.checked)}
                      className="w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                    />
                    <span className="text-sm text-gray-700">Rejected</span>
                  </label>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Complex Change:</p>
                <div className="space-y-1">
                  <p className="text-sm text-gray-700">Plant HOD</p>
                  <input
                    type="text"
                    value={formValues.plantHodApproval || ""}
                    onChange={(e) => handleInputChange("plantHodApproval", e.target.value)}
                    className="w-full px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                    placeholder="Approval signature"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 space-y-3">
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">HOD-Safety & Fire Services</p>
                <input
                  type="text"
                  value={formValues.hodSafetyApproval || ""}
                  onChange={(e) => handleInputChange("hodSafetyApproval", e.target.value)}
                  className="w-full px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                  placeholder="Head Operations approval"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Approvals:</p>
                  <div className="space-y-2">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formValues.finalChangeApproved || false}
                        onChange={(e) => handleCheckboxChange("finalChangeApproved", e.target.checked)}
                        className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                      />
                      <span className="text-sm text-gray-700">Change Approved</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formValues.finalChangeRejected || false}
                        onChange={(e) => handleCheckboxChange("finalChangeRejected", e.target.checked)}
                        className="w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                      />
                      <span className="text-sm text-gray-700">Rejected</span>
                    </label>
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Change Executed and Completed (Confirmation by Executor)</p>
                  <input
                    type="text"
                    value={formValues.changeExecuted || ""}
                    onChange={(e) => handleInputChange("changeExecuted", e.target.value)}
                    className="w-full px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                    placeholder="Executor confirmation"
                  />
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Verification of MOC by PSM Co-coordinator & Dept. Safety Professional</p>
                <input
                  type="text"
                  value={formValues.mocVerification || ""}
                  onChange={(e) => handleInputChange("mocVerification", e.target.value)}
                  className="w-full px-2 py-1 border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                  placeholder="PSM verification"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default Annexure2