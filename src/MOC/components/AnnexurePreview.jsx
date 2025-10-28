import React from "react";
import { FileText } from "lucide-react";

// Questions for Annexure 1 preview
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

// Render the fixed CFT and approval sections
const renderFixedSections = () => {
  return (
    <div className="bg-white p-6 border rounded-lg shadow-sm">
      {/* Cross Functional Team (CFT) Table */}
      <div className="mb-8">
        <h4 className="font-semibold text-white text-lg text-center bg-blue-600 py-2 rounded">
          Cross Functional Team (CFT):
        </h4>
        <table className="w-full border-collapse border border-gray-400">
          <thead>
            <tr className="bg-blue-100">
              <th className="border border-gray-400 p-2 font-semibold">Role</th>
              <th className="border border-gray-400 p-2 font-semibold">Name / Signature / Date</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-gray-400 p-2 font-semibold">MOC Initiator *</td>
              <td className="border border-gray-400 p-2">Mr.Ramanathan.</td>
            </tr>
            <tr>
              <td className="border border-gray-400 p-2">Operations</td>
              <td className="border border-gray-400 p-2">Mr. Arjun kapoor</td>
            </tr>
            <tr>
              <td className="border border-gray-400 p-2">E&A</td>
              <td className="border border-gray-400 p-2">MR. Amitabh Bhattacharya</td>
            </tr>
            <tr>
              <td className="border border-gray-400 p-2">Mechanical Maintenance</td>
              <td className="border border-gray-400 p-2">Mr. Sayad Kapoor </td>
            </tr>
            <tr>
              <td className="border border-gray-400 p-2">Safety & Fire Services</td>
              <td className="border border-gray-400 p-2">Ms. Rohit Sharma</td>
            </tr>
            <tr>
              <td className="border border-gray-400 p-2">Other</td>
              <td className="border border-gray-400 p-2">Mr. Krishna Kumar</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Review and Approvals Table */}
      <div className="mb-8">
        <h4 className="font-semibold text-gray-800 mb-4 text-lg border-b pb-2">
          Review and Approvals by Technical Review Committee (Simple & Complex):
        </h4>
        <table className="w-full border-collapse border border-gray-400">
          <thead>
            <tr className="bg-blue-100">
              <th className="border border-gray-400 p-2 font-semibold">Role</th>
              <th className="border border-gray-400 p-2 font-semibold">Date & Signature</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-gray-400 p-2">Head Operations</td>
              <td className="border border-gray-400 p-2"></td>
            </tr>
            <tr>
              <td className="border border-gray-400 p-2">Head Electrical Maintenance</td>
              <td className="border border-gray-400 p-2"></td>
            </tr>
            <tr>
              <td className="border border-gray-400 p-2">Head Mech. Maintenance</td>
              <td className="border border-gray-400 p-2"></td>
            </tr>
            <tr>
              <td className="border border-gray-400 p-2">Head Re-Engineering & Drawing</td>
              <td className="border border-gray-400 p-2"></td>
            </tr>
            <tr>
              <td className="border border-gray-400 p-2">Section Head Safety</td>
              <td className="border border-gray-400 p-2"></td>
            </tr>
            <tr>
              <td className="border border-gray-400 p-2">Others (Environment, EMD etc.as applicable)</td>
              <td className="border border-gray-400 p-2"></td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Approvals Section */}
      <div className="mb-8">
        <h4 className="font-semibold text-gray-800 mb-4 text-lg border-b pb-2">Approvals:</h4>
        <div className="flex items-center mb-4">
          <input 
            type="radio" 
            name="approval" 
            className="mr-2" 
            readOnly
          />
          <span>Change Approved</span>
          <input 
            type="radio" 
            name="approval" 
            className="ml-4 mr-2" 
            readOnly
          />
          <span>Rejected</span>
        </div>
      </div>

      {/* Final Sections */}
      <div className="space-y-4">
        <div>
          <h4 className="font-semibold text-gray-800 mb-2">Change Executed and Completed (Confirmation by Executor)</h4>
          <div className="border border-gray-300 p-3 rounded min-h-12"></div>
        </div>

        <div>
          <h4 className="font-semibold text-gray-800 mb-2">Verification of MOC by PSM Co-coordinator & Dept. Safety Professional</h4>
          <div className="border border-gray-300 p-3 rounded min-h-12"></div>
        </div>
      </div>
    </div>
  );
};

// Render content based on selected annexure and view mode
const renderAnnexureContent = (selectedSubmission, previewAnnexure) => {
  if (!selectedSubmission) return null;

  // If no annexure is selected, show the fixed sections
  if (!previewAnnexure) {
    return renderFixedSections();
  }

  const renderDefaultView = () => {
    switch (previewAnnexure) {
      case "Annexure 1":
        return (
          <div className="bg-white p-6 border rounded-lg shadow-sm">
            <div className="text-center mb-6">
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                ANNEXURE - I
              </h3>
              <h4 className="text-lg font-semibold text-gray-800">
                CHECKLIST FOR MANAGEMENT OF CHANGE
              </h4>
            </div>

            {/* Basic Info Table */}
            <table className="w-full border-collapse border-2 border-gray-800 mb-6">
              <tbody>
                <tr>
                  <td className="border border-gray-600 p-3 font-semibold bg-blue-50 w-1/4">Plant:</td>
                  <td className="border border-gray-600 p-3 w-1/4">{selectedSubmission.plant}</td>
                  <td className="border border-gray-600 p-3 font-semibold bg-blue-50 w-1/4">Area:</td>
                  <td className="border border-gray-600 p-3 w-1/4">{selectedSubmission.area}</td>
                </tr>
                <tr>
                  <td className="border border-gray-600 p-3 font-semibold bg-blue-50" colSpan="1">Change Title:</td>
                  <td className="border border-gray-600 p-3" colSpan="3">{selectedSubmission.changeTitle || selectedSubmission.title}</td>
                </tr>
              </tbody>
            </table>

            {/* Questions Table */}
            <table className="w-full border-collapse border-2 border-gray-800">
              <thead>
                <tr className="bg-blue-100">
                  <th className="border border-gray-600 p-3 text-center font-bold">Sr. No.</th>
                  <th className="border border-gray-600 p-3 text-center font-bold">Checkpoint</th>
                  <th className="border border-gray-600 p-3 text-center font-bold">Yes (✔)</th>
                  <th className="border border-gray-600 p-3 text-center font-bold">No (✘)</th>
                </tr>
              </thead>
              <tbody>
                {questions.map((question, index) => {
                  const answer = (selectedSubmission.answers || selectedSubmission.rawData?.answers || {})[index] || "";
                  const isQuestion19 = index === 18; // Special multi-line question
                  return (
                    <React.Fragment key={index}>
                      <tr className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                        <td className="border border-gray-600 p-3 text-center font-medium">{index + 1}</td>
                        <td className={`border border-gray-600 p-3 text-left ${isQuestion19 ? 'pt-4 pb-4' : ''}`}>
                          {isQuestion19 ? (
                            <>
                              <div>Could this change increase or cause any impact on -</div>
                              <div className="mt-1 ml-4">Air, Water, Land , Flora and Fauna</div>
                            </>
                          ) : (
                            question
                          )}
                        </td>
                        <td className="border border-gray-600 p-3 text-center">
                          {answer === "Yes" ? "✔" : ""}
                        </td>
                        <td className="border border-gray-600 p-3 text-center">
                          {answer === "No" ? "✘" : ""}
                        </td>
                      </tr>
                      {isQuestion19 && (
                        <tr className="bg-gray-50">
                          <td></td>
                          <td className="border border-gray-600 p-3 text-left pl-12">This point covers environmental impact assessment</td>
                          <td></td>
                          <td></td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>

            <div className="mt-6 pt-4 border-t">
              <p className="font-semibold">Signature:</p>
              <p className="font-semibold">HOD (Initiator Department)</p>
            </div> 
            {renderFixedSections()}
          </div>
        );

      case "Annexure 2":
        return (
          <div className="bg-white p-6 border rounded-lg shadow-sm">
            <div className="text-center mb-6">
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                ANNEXURE - II
              </h3>
              <h4 className="text-lg font-semibold text-gray-800">
                CHANGE OF MANAGEMENT FORM
              </h4>
            </div>

            {/* Basic Info Table */}
            <table className="w-full border-collapse border-2 border-gray-800 mb-6">
              <tbody>
                <tr>
                  <td className="border border-gray-600 p-3 font-semibold bg-blue-50 w-1/4">Plant:</td>
                  <td className="border border-gray-600 p-3 w-1/4">{selectedSubmission.plant}</td>
                  <td className="border border-gray-600 p-3 font-semibold bg-blue-50 w-1/4">Area:</td>
                  <td className="border border-gray-600 p-3 w-1/4">{selectedSubmission.area}</td>
                </tr>
                <tr>
                  <td className="border border-gray-600 p-3 font-semibold bg-blue-50">Change Title:</td>
                  <td className="border border-gray-600 p-3">{selectedSubmission.changeTitle || selectedSubmission.title}</td>
                  <td className="border border-gray-600 p-3 font-semibold bg-blue-50">MOC Number:</td>
                  <td className="border border-gray-600 p-3">{(selectedSubmission.formData || selectedSubmission.rawData?.formData || selectedSubmission.rawData?.annexure2Data)?.mocNumber || "N/A"}</td>
                </tr>
              </tbody>
            </table>

            {/* Form Details */}
            {(selectedSubmission.formData || selectedSubmission.rawData?.formData || selectedSubmission.rawData?.annexure2Data) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {Object.entries(selectedSubmission.formData || selectedSubmission.rawData?.formData || selectedSubmission.rawData?.annexure2Data || {}).map(([key, value]) => (
                  <div key={key} className="bg-white p-4 rounded-lg border">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                    </label>
                    <p className="text-gray-900">
                      {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {renderFixedSections()}
          </div>
        );

      case "Annexure 1 + 2 Merged":
        return (
          <div className="bg-white p-6 border rounded-lg shadow-sm">
            <div className="text-center mb-6">
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                ANNEXURE - I + II (MERGED)
              </h3>
              <h4 className="text-lg font-semibold text-gray-800">
                COMBINED CHANGE MANAGEMENT FORM
              </h4>
            </div>

            {/* Basic Info Table */}
            <table className="w-full border-collapse border-2 border-gray-800 mb-6">
              <tbody>
                <tr>
                  <td className="border border-gray-600 p-3 font-semibold bg-blue-50 w-1/4">Plant:</td>
                  <td className="border border-gray-600 p-3 w-1/4">{selectedSubmission.plant}</td>
                  <td className="border border-gray-600 p-3 font-semibold bg-blue-50 w-1/4">Area:</td>
                  <td className="border border-gray-600 p-3 w-1/4">{selectedSubmission.area}</td>
                </tr>
                <tr>
                  <td className="border border-gray-600 p-3 font-semibold bg-blue-50">Change Title:</td>
                  <td className="border border-gray-600 p-3">{selectedSubmission.changeTitle || selectedSubmission.title}</td>
                  <td className="border border-gray-600 p-3 font-semibold bg-blue-50">MOC Number:</td>
                  <td className="border border-gray-600 p-3">{(selectedSubmission.formData || selectedSubmission.rawData?.formData || selectedSubmission.rawData?.annexure2Data)?.mocNumber || "N/A"}</td>
                </tr>
              </tbody>
            </table>

            {/* Annexure 1 Section */}
            <div className="mb-6">
              <h4 className="text-lg font-semibold text-blue-800 mb-4 border-b pb-2">Annexure 1 (Approved)</h4>
              {(selectedSubmission.answers || selectedSubmission.rawData?.annexure1Data?.answers) && (
                <table className="w-full border-collapse border-2 border-gray-800 mb-4">
                  <thead>
                    <tr className="bg-blue-100">
                      <th className="border border-gray-600 p-3 text-center font-bold">Sr. No.</th>
                      <th className="border border-gray-600 p-3 text-center font-bold">Checkpoint</th>
                      <th className="border border-gray-600 p-3 text-center font-bold">Yes (✔)</th>
                      <th className="border border-gray-600 p-3 text-center font-bold">No (✘)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {questions.map((question, index) => {
                      const answer = (selectedSubmission.answers || selectedSubmission.rawData?.annexure1Data?.answers || {})[index] || "";
                      const isQuestion19 = index === 18; // Special multi-line question
                      return (
                        <React.Fragment key={index}>
                          <tr className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                            <td className="border border-gray-600 p-3 text-center font-medium">{index + 1}</td>
                            <td className={`border border-gray-600 p-3 text-left ${isQuestion19 ? 'pt-4 pb-4' : ''}`}>
                              {isQuestion19 ? (
                                <>
                                  <div>Could this change increase or cause any impact on -</div>
                                  <div className="mt-1 ml-4">Air, Water, Land , Flora and Fauna</div>
                                </>
                              ) : (
                                question
                              )}
                            </td>
                            <td className="border border-gray-600 p-3 text-center">
                              {answer === "Yes" ? "✔" : ""}
                            </td>
                            <td className="border border-gray-600 p-3 text-center">
                              {answer === "No" ? "✘" : ""}
                            </td>
                          </tr>
                          {isQuestion19 && (
                            <tr className="bg-gray-50">
                              <td></td>
                              <td className="border border-gray-600 p-3 text-left pl-12">This point covers environmental impact assessment</td>
                              <td></td>
                              <td></td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {/* Annexure 2 Section */}
            <div className="mb-6">
              <h4 className="text-lg font-semibold text-emerald-800 mb-4 border-b pb-2">Annexure 2</h4>
              {(selectedSubmission.formData || selectedSubmission.rawData?.formData || selectedSubmission.rawData?.annexure2Data) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(selectedSubmission.formData || selectedSubmission.rawData?.formData || selectedSubmission.rawData?.annexure2Data || {}).map(([key, value]) => (
                    <div key={key} className="bg-white p-4 rounded-lg border">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                      </label>
                      <p className="text-gray-900">
                        {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {renderFixedSections()}
          </div>
        );

      case "Annexure 3":
        return (
          <div className="bg-white p-6 border rounded-lg shadow-sm">
            <div className="text-center mb-6">
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                ANNEXURE - III
              </h3>
              <h4 className="text-lg font-semibold text-gray-800">
                CHANGE IMPLEMENTATION PLAN
              </h4>
            </div>

            {/* Basic Info Table */}
            <table className="w-full border-collapse border-2 border-gray-800 mb-6">
              <tbody>
                <tr>
                  <td className="border border-gray-600 p-3 font-semibold bg-blue-50 w-1/4">Plant:</td>
                  <td className="border border-gray-600 p-3 w-1/4">{selectedSubmission.plant}</td>
                  <td className="border border-gray-600 p-3 font-semibold bg-blue-50 w-1/4">Area:</td>
                  <td className="border border-gray-600 p-3 w-1/4">{selectedSubmission.area}</td>
                </tr>
                <tr>
                  <td className="border border-gray-600 p-3 font-semibold bg-blue-50">Change Title:</td>
                  <td className="border border-gray-600 p-3" colSpan="3">{selectedSubmission.changeTitle || selectedSubmission.title}</td>
                </tr>
              </tbody>
            </table>

            {/* Implementation Plan Data */}
            {(selectedSubmission.rawData?.annexure3Data || selectedSubmission.rawData?.annexure3ComplexData || selectedSubmission.rawData?.simpleChecks || selectedSubmission.rawData?.complexChecks) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {Object.entries(selectedSubmission.rawData?.annexure3Data || selectedSubmission.rawData?.annexure3ComplexData || selectedSubmission.rawData?.simpleChecks || selectedSubmission.rawData?.complexChecks || {}).map(([key, value]) => (
                  <div key={key} className="bg-white p-4 rounded-lg border">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                    </label>
                    <p className="text-gray-900">
                      {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {renderFixedSections()}
          </div>
        );

      case "Annexure 4":
        return (
          <div className="bg-white p-6 border rounded-lg shadow-sm">
            <div className="text-center mb-6">
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                ANNEXURE - IV
              </h3>
              <h4 className="text-lg font-semibold text-gray-800">
                VERIFICATION CHECKLIST
              </h4>
            </div>

            {/* Basic Info Table */}
            <table className="w-full border-collapse border-2 border-gray-800 mb-6">
              <tbody>
                <tr>
                  <td className="border border-gray-600 p-3 font-semibold bg-blue-50 w-1/4">Plant:</td>
                  <td className="border border-gray-600 p-3 w-1/4">{selectedSubmission.plant}</td>
                  <td className="border border-gray-600 p-3 font-semibold bg-blue-50 w-1/4">Area:</td>
                  <td className="border border-gray-600 p-3 w-1/4">{selectedSubmission.area}</td>
                </tr>
                <tr>
                  <td className="border border-gray-600 p-3 font-semibold bg-blue-50">Change Title:</td>
                  <td className="border border-gray-600 p-3" colSpan="3">{selectedSubmission.changeTitle || selectedSubmission.title}</td>
                </tr>
              </tbody>
            </table>

            {/* Verification Data */}
            {selectedSubmission.rawData?.annexure3ComplexData?.complexChecks && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {Object.entries(selectedSubmission.rawData.annexure3ComplexData.complexChecks).map(([key, value]) => (
                  <div key={key} className="bg-white p-4 rounded-lg border">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Checkpoint {parseInt(key) + 1}
                    </label>
                    <p className="text-gray-900">
                      {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {renderFixedSections()}
          </div>
        );

      case "Annexure 5":
        return (
          <div className="bg-white p-6 border rounded-lg shadow-sm">
            <div className="text-center mb-6">
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                ANNEXURE - V
              </h3>
              <h4 className="text-lg font-semibold text-gray-800">
                FINAL APPROVAL
              </h4>
            </div>

            {/* Basic Info Table */}
            <table className="w-full border-collapse border-2 border-gray-800 mb-6">
              <tbody>
                <tr>
                  <td className="border border-gray-600 p-3 font-semibold bg-blue-50 w-1/4">Plant:</td>
                  <td className="border border-gray-600 p-3 w-1/4">{selectedSubmission.plant}</td>
                  <td className="border border-gray-600 p-3 font-semibold bg-blue-50 w-1/4">Area:</td>
                  <td className="border border-gray-600 p-3 w-1/4">{selectedSubmission.area}</td>
                </tr>
                <tr>
                  <td className="border border-gray-600 p-3 font-semibold bg-blue-50">Change Title:</td>
                  <td className="border border-gray-600 p-3" colSpan="3">{selectedSubmission.changeTitle || selectedSubmission.title}</td>
                </tr>
              </tbody>
            </table>

            {/* Final Approval Data */}
            {(selectedSubmission.formData || selectedSubmission.rawData?.formData || selectedSubmission.rawData?.annexure5) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {Object.entries(selectedSubmission.formData || selectedSubmission.rawData?.formData || selectedSubmission.rawData?.annexure5 || {}).map(([key, value]) => (
                  <div key={key} className="bg-white p-4 rounded-lg border">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                    </label>
                    <p className="text-gray-900">
                      {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {renderFixedSections()}
          </div>
        );

      default:
        return (
          <div className="bg-white p-6 border rounded-lg shadow-sm">
            <p className="text-gray-500 text-center">Please select an annexure to view its content.</p>
          </div>
        );
    }
  };

  return renderDefaultView();
};

// Main preview component
const AnnexurePreview = ({ submission, annexureType = null }) => {
  if (!submission) return null;

  // Determine annexure type if not provided
  const previewAnnexure = annexureType || submission.annexureType;

  return (
    <div className="space-y-6">
      {renderAnnexureContent(submission, previewAnnexure)}
    </div>
  );
};

export default AnnexurePreview;
