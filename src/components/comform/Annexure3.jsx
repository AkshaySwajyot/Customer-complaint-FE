import React, { useState, useEffect } from "react";
 
export default function Annexure3() {
  const [form, setForm] = useState({
    plant: "",
    area: "",
    changeTitle: "",
    mocNumber: "",
    changeTypes: {
      mechanical: false,
      electrical: false,
      instrumentation: false,
      enhancedSafety: false,
      qualityImprovement: false,
      easeInOperations: false
    },
    typeOfChange: "",
    temporaryDays: "",
    briefDescription: "",
    drawBacks: "",
    equipmentNames: "",
    referenceDrawing: "",
    changeClassification: "simple",
    riskScore: 3,
    consequences: {
      minor: { lossOfContainment: "1", equipmentDamage: "1", complianceIssues: "1", familiarity: "1" },
      severe: { lossOfContainment: "2", equipmentDamage: "2", complianceIssues: "2", familiarity: "2" }
    },
    safetyReviewRequired: false,
    safetyReviewType: [],
    psrRequired: false,
    safetyReviewDetails: "",
    statutoryClearance: "YES/NO/NA",
    environmentImpact: "YES/NO/NA",
    energyImpact: "YES/NO/NA",
    systemEquipment: "YES/NO/NA",
    detailedDesign: "YES/NO/NA",
    costEstimation: "YES/NO/NA",
    trainingResponsible: "YES/NO/NA"
  });
 
  // Function to update field values
  const update = (field, value) => {
    setForm({ ...form, [field]: value });
  };
 
  // Handle checkbox changes for change types
  const handleChangeTypes = (type, checked) => {
    setForm(prev => ({
      ...prev,
      changeTypes: {
        ...prev.changeTypes,
        [type]: checked
      }
    }));
  };
 
  // Handle consequence changes
  const handleConsequenceChange = (severity, type, value) => {
    setForm(prev => ({
      ...prev,
      consequences: {
        ...prev.consequences,
        [severity]: {
          ...prev.consequences[severity],
          [type]: value
        }
      }
    }));
  };
 
  // Handle safety review type changes
  const handleSafetyReviewTypeChange = (type, checked) => {
    setForm(prev => ({
      ...prev,
      safetyReviewType: checked
        ? [...prev.safetyReviewType, type]
        : prev.safetyReviewType.filter(item => item !== type)
    }));
  };
 
  // Auto-calculate change classification based on risk score
  useEffect(() => {
    setForm(prev => ({
      ...prev,
      changeClassification: prev.riskScore <= 3 ? 'simple' : 'complex'
    }));
  }, [form.riskScore]);
 
  // Reset form
  const resetForm = () => {
    setForm({
      plant: "",
      area: "",
      changeTitle: "",
      mocNumber: "",
      changeTypes: {
        mechanical: false,
        electrical: false,
        instrumentation: false,
        enhancedSafety: false,
        qualityImprovement: false,
        easeInOperations: false
      },
      typeOfChange: "",
      temporaryDays: "",
      briefDescription: "",
      drawBacks: "",
      equipmentNames: "",
      referenceDrawing: "",
      changeClassification: "simple",
      riskScore: 3,
      consequences: {
        minor: { lossOfContainment: "1", equipmentDamage: "1", complianceIssues: "1", familiarity: "1" },
        severe: { lossOfContainment: "2", equipmentDamage: "2", complianceIssues: "2", familiarity: "2" }
      },
      safetyReviewRequired: false,
      safetyReviewType: [],
      psrRequired: false,
      safetyReviewDetails: "",
      statutoryClearance: "YES/NO/NA",
      environmentImpact: "YES/NO/NA",
      energyImpact: "YES/NO/NA",
      systemEquipment: "YES/NO/NA",
      detailedDesign: "YES/NO/NA",
      costEstimation: "YES/NO/NA",
      trainingResponsible: "YES/NO/NA"
    });
  };
 
  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('MOC Form Data:', form);
    alert('Form submitted successfully! Check console for data.');
  };
 
  // Export form data
  const exportFormData = () => {
    const dataStr = JSON.stringify(form, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = 'moc-form-data.json';
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };
 
  return (
    <div className="max-w-6xl mx-auto bg-white shadow-lg rounded-lg p-8 my-6 border">
      {/* Header */}
      <div className="text-center border-2 border-black p-4 mb-6">
        <div className="bg-yellow-200 inline-block px-6 py-3 border border-black">
          <h1 className="text-lg font-bold">
            ANNEXURE - II<br />
            CHANGE OF MANAGEMENT FORM
          </h1>
        </div>
      </div>
 
      <div className="space-y-6">
        {/* Basic Information Section */}
        <div className="border-2 border-black">
          <div className="grid grid-cols-2 divide-x divide-black">
            <div className="p-3">
              <label className="font-semibold text-sm mb-2">Plant:</label>
              <input
                type="text"
                value={form.plant}
                onChange={(e) => update("plant", e.target.value)}
                className="w-full border border-gray-400 px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                placeholder="Enter plant name"
              />
            </div>
            <div className="p-3">
              <label className="block font-semibold text-sm mb-2">Area:</label>
              <input
                type="text"
                value={form.area}
                onChange={(e) => update("area", e.target.value)}
                className="w-full border border-gray-400 px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                placeholder="Enter area"
              />
            </div>
          </div>
         
          <div className="grid grid-cols-2 divide-x divide-black border-t border-black">
            <div className="p-3">
              <label className="block font-semibold text-sm mb-2">Change Title:</label>
              <input
                type="text"
                value={form.changeTitle}
                onChange={(e) => update("changeTitle", e.target.value)}
                className="w-full border border-gray-400 px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                placeholder="Enter change title"
              />
            </div>
            <div className="p-3">
              <label className="block font-semibold text-sm mb-2">MOC Number:</label>
              <input
                type="text"
                value={form.mocNumber}
                onChange={(e) => update("mocNumber", e.target.value)}
                className="w-full border border-gray-400 px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                placeholder="Enter MOC number"
              />
            </div>
          </div>
        </div>
 
        {/* Change Types Section */}
        <div className="border-2 border-black p-4">
          <p className="font-semibold text-sm mb-4">Please tick which of the following are applicable:</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div className="space-y-3">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.changeTypes.mechanical}
                  onChange={(e) => handleChangeTypes("mechanical", e.target.checked)}
                  className="w-4 h-4"
                />
                <span>Mechanical</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.changeTypes.enhancedSafety}
                  onChange={(e) => handleChangeTypes("enhancedSafety", e.target.checked)}
                  className="w-4 h-4"
                />
                <span>Enhanced Safety</span>
              </label>
            </div>
            <div className="space-y-3">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.changeTypes.electrical}
                  onChange={(e) => handleChangeTypes("electrical", e.target.checked)}
                  className="w-4 h-4"
                />
                <span>Electrical</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.changeTypes.qualityImprovement}
                  onChange={(e) => handleChangeTypes("qualityImprovement", e.target.checked)}
                  className="w-4 h-4"
                />
                <span>Quality Improvement</span>
              </label>
            </div>
            <div className="space-y-3">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.changeTypes.instrumentation}
                  onChange={(e) => handleChangeTypes("instrumentation", e.target.checked)}
                  className="w-4 h-4"
                />
                <span>Instrumentation</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.changeTypes.easeInOperations}
                  onChange={(e) => handleChangeTypes("easeInOperations", e.target.checked)}
                  className="w-4 h-4"
                />
                <span>Ease in Operations & Maintenance</span>
              </label>
            </div>
          </div>
 
          <div className="mt-6 border-t pt-4">
            <p className="font-semibold text-sm mb-3">Type of Change:</p>
            <div className="space-y-2 text-sm">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="typeOfChange"
                  value="temporary"
                  checked={form.typeOfChange === 'temporary'}
                  onChange={(e) => update("typeOfChange", e.target.value)}
                  className="w-4 h-4"
                />
                <span className="flex items-center space-x-2">
                  <span>Temporary (No. of days:</span>
                  <input
                    type="number"
                    value={form.temporaryDays}
                    onChange={(e) => update("temporaryDays", e.target.value)}
                    className="w-16 border border-gray-400 px-2 py-1 text-xs"
                    disabled={form.typeOfChange !== 'temporary'}
                  />
                  <span>)</span>
                </span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="typeOfChange"
                  value="permanent"
                  checked={form.typeOfChange === 'permanent'}
                  onChange={(e) => update("typeOfChange", e.target.value)}
                  className="w-4 h-4"
                />
                <span>Permanent</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="typeOfChange"
                  value="trial"
                  checked={form.typeOfChange === 'trial'}
                  onChange={(e) => update("typeOfChange", e.target.value)}
                  className="w-4 h-4"
                />
                <span>Trial</span>
              </label>
            </div>
          </div>
        </div>
 
        {/* Description Sections */}
        <div className="border-2 border-black p-4 space-y-5">
          <div>
            <label className="block font-semibold text-sm mb-2">Brief description of existing system / procedures:</label>
            <textarea
              value={form.briefDescription}
              onChange={(e) => update("briefDescription", e.target.value)}
              rows={4}
              className="w-full border border-gray-400 px-3 py-2 text-sm focus:outline-none focus:border-blue-500 resize-vertical"
              placeholder="Describe the current system or procedures..."
            />
          </div>
         
          <div>
            <label className="block font-semibold text-sm mb-2">Draw backs/problems faced with existing system:</label>
            <textarea
              value={form.drawBacks}
              onChange={(e) => update("drawBacks", e.target.value)}
              rows={4}
              className="w-full border border-gray-400 px-3 py-2 text-sm focus:outline-none focus:border-blue-500 resize-vertical"
              placeholder="Describe problems with current system..."
            />
          </div>
         
          <div>
            <label className="block font-semibold text-sm mb-2">Equipment name & Code:</label>
            <textarea
              value={form.equipmentNames}
              onChange={(e) => update("equipmentNames", e.target.value)}
              rows={3}
              className="w-full border border-gray-400 px-3 py-2 text-sm focus:outline-none focus:border-blue-500 resize-vertical"
              placeholder="List equipment names and codes..."
            />
          </div>
         
          <div>
            <label className="block font-semibold text-sm mb-2">Reference drawing / document number in which modification proposed (old and new to be enclosed):</label>
            <textarea
              value={form.referenceDrawing}
              onChange={(e) => update("referenceDrawing", e.target.value)}
              rows={3}
              className="w-full border border-gray-400 px-3 py-2 text-sm focus:outline-none focus:border-blue-500 resize-vertical"
              placeholder="Reference drawing/document numbers..."
            />
          </div>
        </div>
 
        {/* Change Classification & Risk Assessment */}
        <div className="border-2 border-black p-4">
          <div className="mb-6">
            <label className="block font-semibold text-sm mb-3">Change Classification:</label>
            <div className="space-y-2 text-sm">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="changeClassification"
                  value="simple"
                  checked={form.changeClassification === 'simple'}
                  onChange={(e) => update("changeClassification", e.target.value)}
                  className="w-4 h-4"
                />
                <span>Simple Change</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="radio"
                  name="changeClassification"
                  value="complex"
                  checked={form.changeClassification === 'complex'}
                  onChange={(e) => update("changeClassification", e.target.value)}
                  className="w-4 h-4"
                />
                <span>Complex Change</span>
              </label>
            </div>
          </div>
         
          <div className="bg-gray-50 p-4 rounded border">
            <p className="font-semibold text-sm mb-2">RISK (Sum C+A+Cn+F) = Score ≤ 3 = Simple Change</p>
            <p className="text-sm mb-2">OR</p>
            <p className="font-semibold text-sm mb-4">Score 3 = Complex Change</p>
           
            <div className="flex items-center space-x-4">
              <label className="block font-semibold text-sm">Risk Score:</label>
              <input
                type="number"
                value={form.riskScore}
                onChange={(e) => update("riskScore", parseInt(e.target.value) || 0)}
                min="1"
                max="10"
                className="w-20 border border-gray-400 px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
              />
              <span className="text-sm text-gray-600">
                Classification: <span className="font-semibold capitalize text-blue-600">
                  {form.changeClassification}
                </span>
              </span>
            </div>
          </div>
        </div>
 
        {/* Consequence Table */}
        <div className="border-2 border-black overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-black p-3 text-left font-semibold">Consequence (Cn) of failure.</th>
                <th className="border border-black p-3 text-center font-semibold">Minor<br />1</th>
                <th className="border border-black p-3 text-center font-semibold">Severe<br />2</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-black p-3">
                  <strong>Loss of containment, injury, pollution</strong><br />
                  <span className="text-xs text-gray-600">(e.g. Loss of containment, injury, pollution)</span>
                </td>
                <td className="border border-black p-3 text-center">
                  <select
                    value={form.consequences.minor.lossOfContainment}
                    onChange={(e) => handleConsequenceChange('minor', 'lossOfContainment', e.target.value)}
                    className="w-full border border-gray-400 px-2 py-1 text-center"
                  >
                    <option value="1">1</option>
                    <option value="2">2</option>
                  </select>
                </td>
                <td className="border border-black p-3 text-center">
                  <select
                    value={form.consequences.severe.lossOfContainment}
                    onChange={(e) => handleConsequenceChange('severe', 'lossOfContainment', e.target.value)}
                    className="w-full border border-gray-400 px-2 py-1 text-center"
                  >
                    <option value="1">1</option>
                    <option value="2">2</option>
                  </select>
                </td>
              </tr>
              <tr className="bg-gray-50">
                <td className="border border-black p-3">
                  <strong>Complexity (A) of the change</strong><br />
                  <span className="text-xs text-gray-600">(e.g. many units, People or processes involved)</span>
                </td>
                <td className="border border-black p-3 text-center">
                  <div className="font-medium">Simple</div>
                  <div className="text-lg font-bold text-blue-600">1</div>
                </td>
                <td className="border border-black p-3 text-center">
                  <div className="font-medium">Moderate</div>
                  <div className="text-lg font-bold text-orange-600">2</div>
                </td>
              </tr>
              <tr>
                <td className="border border-black p-3">
                  <strong>Familiarity (F) with system</strong><br />
                  <span className="text-xs text-gray-600">(e.g. change has been made before or on similar equipment)</span>
                </td>
                <td className="border border-black p-3 text-center">
                  <div className="font-medium">Familiar</div>
                  <div className="text-lg font-bold text-green-600">1</div>
                </td>
                <td className="border border-black p-3 text-center">
                  <div className="font-medium">Novel</div>
                  <div className="text-lg font-bold text-red-600">2</div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
 
        {/* Safety Review Section */}
        <div className="border-2 border-black p-4">
          <div className="bg-yellow-200 p-3 mb-4 text-center border border-black">
            <p className="font-bold text-sm mb-2">Safety Review Analysis</p>
            <div className="flex justify-center space-x-6 text-sm">
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="safetyReviewRequired"
                  checked={form.safetyReviewRequired}
                  onChange={(e) => update("safetyReviewRequired", true)}
                  className="w-4 h-4"
                />
                <span>Required</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="safetyReviewRequired"
                  checked={!form.safetyReviewRequired}
                  onChange={(e) => update("safetyReviewRequired", false)}
                  className="w-4 h-4"
                />
                <span>Not Required</span>
              </label>
            </div>
            <p className="text-xs mt-2 font-medium">(HAZOP/ HIRA / BOWITE / What If / FMEA /FTA /LOPA / QRA):</p>
          </div>
 
          {form.safetyReviewRequired && (
            <div className="mb-4 p-3 bg-gray-50 border rounded">
              <p className="font-semibold text-sm mb-3">Select applicable safety review types:</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                {['HAZOP', 'HIRA', 'BOWITE', 'What If', 'FMEA', 'FTA', 'LOPA', 'QRA'].map(type => (
                  <label key={type} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={form.safetyReviewType.includes(type)}
                      onChange={(e) => handleSafetyReviewTypeChange(type, e.target.checked)}
                      className="w-4 h-4"
                    />
                    <span>{type}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
         
          <div className="mb-4">
            <div className="flex items-center space-x-4 mb-3">
              <span className="font-semibold text-sm">Pre-Start Up Safety Review (PSSR):</span>
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="psrRequired"
                  checked={form.psrRequired}
                  onChange={(e) => update("psrRequired", true)}
                  className="w-4 h-4"
                />
                <span className="text-sm">Required</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="psrRequired"
                  checked={!form.psrRequired}
                  onChange={(e) => update("psrRequired", false)}
                  className="w-4 h-4"
                />
                <span className="text-sm">Not Required</span>
              </label>
            </div>
            <textarea
              value={form.safetyReviewDetails}
              onChange={(e) => update("safetyReviewDetails", e.target.value)}
              rows={3}
              className="w-full border border-gray-400 px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
              placeholder="Safety review details and requirements..."
            />
          </div>
 
          {/* Assessment Questions */}
          <div className="space-y-4 text-sm">
            <h3 className="font-semibold text-base mb-3 border-b pb-2">Impact Assessment Questions:</h3>
            {[
              {
                key: 'statutoryClearance',
                label: 'Is there any statutory clearance required for the proposed change? If so detailed requirement along with respective activities to be enclosed'
              },
              {
                key: 'environmentImpact',
                label: 'Impact of proposed modification on Environment (Review of existing EIA needs to be enclosed with revision as applicable)'
              },
              {
                key: 'energyImpact',
                label: 'Impact of proposed modification on Energy (Review of existing Energy Intensity needs to be enclosed with revision as applicable)'
              },
              {
                key: 'systemEquipment',
                label: 'Are there any system /equipment going to be idle /obsolete due to this change? If so critical plan how the old system/equipment is planned to dispose.'
              },
              {
                key: 'detailedDesign',
                label: 'Detailed design calculations of the proposed change if applicable.'
              },
              {
                key: 'costEstimation',
                label: 'Cost of the proposed new system /equipment along with estimation/ quoter to be enclosed'
              },
              {
                key: 'trainingResponsible',
                label: 'Person responsible for training of all the concerned team members on Proposed new system/procedures'
              }
            ].map((item) => (
              <div key={item.key} className="border border-gray-300 rounded p-3 bg-white">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-start">
                  <div className="lg:col-span-3">
                    <p className="font-medium text-sm">{item.label}</p>
                  </div>
                  <div className="lg:col-span-1">
                    <select
                      value={form[item.key]}
                      onChange={(e) => update(item.key, e.target.value)}
                      className="w-full border border-gray-400 px-3 py-2 rounded focus:outline-none focus:border-blue-500"
                    >
                      <option value="YES/NO/NA">Select...</option>
                      <option value="YES">YES</option>
                      <option value="NO">NO</option>
                      <option value="NA">N/A</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
 
        {/* Form Summary */}
        <div className="border-2 border-blue-500 bg-blue-50 p-4 rounded">
          <h3 className="font-semibold text-lg mb-3 text-blue-800">Form Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="font-medium text-blue-700">Change Type:</p>
              <p>{form.typeOfChange || 'Not selected'}</p>
            </div>
            <div>
              <p className="font-medium text-blue-700">Classification:</p>
              <p className="capitalize">{form.changeClassification}</p>
            </div>
            <div>
              <p className="font-medium text-blue-700">Risk Score:</p>
              <p>{form.riskScore}</p>
            </div>
            <div>
              <p className="font-medium text-blue-700">Safety Review:</p>
              <p>{form.safetyReviewRequired ? 'Required' : 'Not Required'}</p>
            </div>
            <div>
              <p className="font-medium text-blue-700">PSSR:</p>
              <p>{form.psrRequired ? 'Required' : 'Not Required'}</p>
            </div>
            <div>
              <p className="font-medium text-blue-700">Selected Change Types:</p>
              <p>{Object.entries(form.changeTypes).filter(([k,v]) => v).map(([k]) => k).join(', ') || 'None'}</p>
            </div>
          </div>
        </div>
      
      </div>
    </div>
  );
}