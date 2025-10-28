// src/components/steps/D8TeamReward.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  UserCheck,
  Camera,
  Info,
  Eye,
} from "lucide-react";
import Tippy from "@tippyjs/react";
import "tippy.js/dist/tippy.css";
import Drawer from "../Drawer";
import FinalPreview from "./FinalPreview";

export default function D8TeamReward({ eventId = null, updateParent }) {
  const API_URL = "https://qsutrarmsclm.hub.swajyot.co.in:8441/api/eightd/data";
  const LOCAL_STORAGE_KEY = eventId ? `d8-event-${eventId}` : "d8-new-event";
  const [formData, setFormData] = useState({
    eventId: eventId || "",
    rewardDescription: "",
    additionalRecommendations: "",
    teamLeaderName: "",
    signatureDate: "",
  });
  const [signatureFile, setSignatureFile] = useState(null);
  const [attachments, setAttachments] = useState([]);
  const [recordId, setRecordId] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  // Load existing data
  useEffect(() => {
    const fetchData = async () => {
      if (!eventId) return;
      try {
        const res = await axios.get(`${API_URL}/${eventId}`);
        if (res.data.success && res.data.data) {
          const eventData = res.data.data;
          const d8Data = eventData.content?.d8?.[0];
          if (d8Data) {
            setFormData({
              eventId: d8Data.eventId || eventId,
              rewardDescription: d8Data.rewardDescription || "",
              additionalRecommendations: d8Data.additionalRecommendations || "",
              teamLeaderName: d8Data.teamLeaderName || "",
              signatureDate: d8Data.signatureDate || "",
            });
            setRecordId(eventId);
          }
        }
      } catch (err) {
        console.error("Error fetching D8 ", err);
      }
    };
    fetchData();
  }, [eventId]);

  // Auto-save to localStorage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({ ...formData, signatureFile, attachments }));
  }, [formData, signatureFile, attachments]);

  useEffect(() => {
    if (updateParent) updateParent([formData]);
  }, [formData]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignatureUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSignatureFile({
        file,
        name: file.name,
        url: URL.createObjectURL(file),
      });
    }
  };

  const handleAttachmentUpload = (e) => {
    const files = Array.from(e.target.files).map(file => ({
      file,
      name: file.name,
      type: file.type,
      url: URL.createObjectURL(file),
    }));
    setAttachments(prev => [...prev, ...files]);
  };

  const removeAttachment = (index) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!formData.signatureDate) {
      alert("❌ Please select a date & time for the signature.");
      return;
    }
    try {
      const payload = { d8: [formData] };
      const formDataToSend = new FormData();
      formDataToSend.append("jsonContent", JSON.stringify(payload));
      if (signatureFile?.file) {
        formDataToSend.append("files", signatureFile.file);
      }
      attachments.forEach(item => {
        if (item.file) formDataToSend.append("files", item.file);
      });
      let res;
      if (recordId) {
        res = await axios.put(`${API_URL}/${recordId}`, formDataToSend);
      } else {
        res = await axios.post(API_URL, formDataToSend);
      }
      if (res.data.success) {
        const savedEventNo = res.data.data.id;
        setRecordId(savedEventNo);
        localStorage.removeItem(LOCAL_STORAGE_KEY);
        alert("✅ D8 Team Reward saved successfully!");
      }
    } catch (err) {
      console.error("Error saving D8 form:", err);
      alert("Failed to save D8 form. Check console for details.");
    }
  };

  return (
    <div className="space-y-6 w-full max-w-5xl mx-auto px-2 sm:px-4">
      {/* Header - Responsive with Event ID */}
      <div className="relative bg-[#2242a1]/80 text-white px-4 py-3 sm:px-6 sm:py-4 rounded-t-2xl border-t-4 sm:border-t-[10px] border-[#ee161f]/80 shadow">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <h2 className="text-base sm:text-lg md:text-xl font-semibold flex items-center gap-2">
            <UserCheck className="w-5 h-5 sm:w-6 sm:h-6 text-white/90" />
            D8 – Team Reward & Completion
            {eventId && (
              <span className="text-xs sm:text-sm font-normal bg-white/20 px-2 py-0.5 rounded-full">
                {eventId}
              </span>
            )}
          </h2>
          <button
            onClick={() => setPreviewOpen(true)}
            className="flex items-center gap-1 sm:gap-2 bg-white/10 px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg hover:bg-white/20 transition text-xs sm:text-sm"
          >
            <Eye className="w-3 h-3 sm:w-4 sm:h-4" />
            Preview Full Report
          </button>
        </div>
      </div>

      {/* Form Fields */}
      <div className="bg-white p-4 sm:p-6 rounded-b-2xl shadow-lg border border-gray-100 space-y-4 sm:space-y-6">
        {/* Event ID */}
        <div>
          <label className="font-semibold text-gray-800 text-sm sm:text-base">Event ID</label>
          <input
            type="text"
            value={formData.eventId}
            onChange={(e) => setFormData({ ...formData, eventId: e.target.value })}
            className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm sm:text-base shadow-sm focus:ring-2 focus:ring-indigo-500"
            placeholder="Enter Event ID from D0"
          />
        </div>
        {/* Reward Description */}
        <div>
          <label className="font-semibold text-gray-800 flex items-center gap-2 text-sm sm:text-base">
            Reward Description
            <Tippy content="Describe how the team can be rewarded">
              <Info className="w-4 h-4 text-gray-400 cursor-pointer" />
            </Tippy>
          </label>
          <textarea
            name="rewardDescription"
            value={formData.rewardDescription}
            onChange={handleChange}
            rows="3"
            placeholder="Enter reward description..."
            className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm sm:text-base shadow-sm focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        {/* Additional Recommendations */}
        <div>
          <label className="font-semibold text-gray-800 text-sm sm:text-base">Additional Recommendations</label>
          <textarea
            name="additionalRecommendations"
            value={formData.additionalRecommendations}
            onChange={handleChange}
            rows="3"
            placeholder="Enter any additional recommendations..."
            className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm sm:text-base shadow-sm focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        {/* Attach Photos / Reports */}
        <div>
          <label className="font-semibold text-gray-800 flex items-center gap-2 text-sm sm:text-base">
            <Camera className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-600" />
            Attach Photos / Reports
          </label>
          <input
            type="file"
            multiple
            accept="image/*,application/pdf"
            onChange={handleAttachmentUpload}
            className="mt-2 text-xs sm:text-sm"
          />
          {attachments.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2 sm:gap-3">
              {attachments.map((file, index) => (
                <div key={index} className="relative w-24 sm:w-28 h-24 sm:h-28 rounded-lg overflow-hidden shadow border flex items-center justify-center bg-gray-50">
                  {file.type.startsWith("image") ? (
                    <img src={file.url} alt={file.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-gray-600 text-[10px] sm:text-xs p-1 text-center">
                      <FileText size={16} sm:w-4 sm:h-4 />
                      {file.name.substring(0, 8)}...
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => removeAttachment(index)}
                    className="absolute top-1 right-1 bg-white rounded-full p-0.5 sm:p-1 shadow hover:bg-red-100"
                  >
                    <X size={12} sm:w-4 sm:h-4 className="text-red-500" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        {/* Team Leader Name */}
        <div>
          <label className="font-semibold text-gray-800 text-sm sm:text-base">Full Name of 8D Team Leader</label>
          <input
            type="text"
            name="teamLeaderName"
            value={formData.teamLeaderName}
            onChange={handleChange}
            placeholder="Enter team leader name..."
            className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm sm:text-base shadow-sm focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        {/* Signature */}
        <div>
          <label className="font-semibold text-gray-800 text-sm sm:text-base">Signature</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleSignatureUpload}
            className="mt-2 text-xs sm:text-sm"
          />
          {signatureFile && (
            <img
              src={signatureFile.url}
              alt="signature"
              className="mt-2 border rounded w-48 h-24 object-contain"
            />
          )}
        </div>
        {/* Signature Date */}
        <div>
          <label className="font-semibold text-gray-800 text-sm sm:text-base">Date & Time</label>
          <input
            type="datetime-local"
            name="signatureDate"
            value={formData.signatureDate}
            onChange={handleChange}
            className="mt-2 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm sm:text-base shadow-sm focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        {/* Save Button */}
        <button
          onClick={handleSave}
          className="mt-4 px-4 py-2 sm:px-6 sm:py-2 bg-indigo-600 text-white rounded-lg shadow hover:bg-indigo-700 text-sm sm:text-base"
        >
          Save D8
        </button>
      </div>

      {/* ✅ Drawer Preview - Full Report */}
      <Drawer
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Full 8D Report Preview"
        children={<FinalPreview eventId={eventId || formData.eventId} />}
      />
    </div>
  );
}