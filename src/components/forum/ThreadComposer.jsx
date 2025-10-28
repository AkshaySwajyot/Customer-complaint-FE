// src/components/forum/ThreadComposer.jsx
import React, { useState, useRef, useEffect, useCallback } from "react";
import axios from "axios";
import {
  Paperclip,
  Camera,
  Send,
  X,
  Image as ImageIcon,
  Video as VideoIcon,
  FileText,
  MapPin,
  Calendar,
  Video,
  Circle,
  Mic,
  StopCircle,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

const ThreadComposer = ({
  groupId,
  onThreadCreated,
  onInputStart,
  onInputEnd,
}) => {
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [isCapturing, setIsCapturing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [stream, setStream] = useState(null);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [voiceStream, setVoiceStream] = useState(null);
  const [voiceRecorder, setVoiceRecorder] = useState(null);
  const [attachmentMenu, setAttachmentMenu] = useState(false);
  const [eventModal, setEventModal] = useState(false);
  const [eventData, setEventData] = useState({ title: "", date: "" });
  const [recordingTime, setRecordingTime] = useState(0);
  const textareaRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const recordedChunks = useRef([]);
  const voiceChunks = useRef([]);
  const attachmentMenuRef = useRef(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = Math.min(scrollHeight, 120) + "px";
    }
  }, [content]);

  // Close attachment menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (attachmentMenuRef.current && !attachmentMenuRef.current.contains(event.target)) {
        setAttachmentMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Cleanup media on unmount
  useEffect(() => {
    return () => {
      if (stream) stream.getTracks().forEach((t) => t.stop());
      if (voiceStream) voiceStream.getTracks().forEach((t) => t.stop());
    };
  }, [stream, voiceStream]);

  // Recording timer
  useEffect(() => {
    let timerId;
    if (isRecording || isRecordingVoice) {
      setRecordingTime(0);
      timerId = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timerId);
  }, [isRecording, isRecordingVoice]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const stopWebcamCapture = () => {
    if (stream) stream.getTracks().forEach((t) => t.stop());
    if (mediaRecorder && isRecording) mediaRecorder.stop();
    setStream(null);
    setMediaRecorder(null);
    setIsCapturing(false);
    setIsRecording(false);
    setRecordingTime(0);
  };

  const handleCameraClick = async () => {
    if (isCapturing) return stopWebcamCapture();
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: true,
      });
      setStream(mediaStream);
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = mediaStream;
      }, 100);
      setIsCapturing(true);
      setIsRecording(false);
    } catch (err) {
      setError("Camera access denied.");
    }
  };

  const takePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !video.srcObject) return;
    const ctx = canvas.getContext("2d");
    canvas.width = video.videoWidth || video.clientWidth;
    canvas.height = video.videoHeight || video.clientHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `photo_${Date.now()}.jpg`, { type: "image/jpeg" });
        handleFileUpload([file]);
        stopWebcamCapture();
      }
    }, "image/jpeg", 0.85);
  };

  const toggleVideoRecording = async () => {
    if (isRecording) {
      mediaRecorder?.stop();
      return;
    }
    try {
      let mediaStream = stream;
      if (!mediaStream) {
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: true,
        });
        setStream(mediaStream);
        setTimeout(() => {
          if (videoRef.current) videoRef.current.srcObject = mediaStream;
        }, 100);
      }
      recordedChunks.current = [];
      const recorder = new MediaRecorder(mediaStream, { mimeType: "video/webm;codecs=vp9,opus" });
      recorder.ondataavailable = (e) => recordedChunks.current.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(recordedChunks.current, { type: "video/webm" });
        const file = new File([blob], `video_${Date.now()}.webm`, { type: "video/webm" });
        handleFileUpload([file]);
        stopWebcamCapture();
      };
      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
      setIsCapturing(true);
    } catch (err) {
      setError("Failed to start recording.");
    }
  };

  const handleVoiceRecording = async () => {
    if (isRecordingVoice) {
      voiceRecorder?.stop();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setVoiceStream(stream);
      voiceChunks.current = [];
      const recorder = new MediaRecorder(stream, { mimeType: "audio/webm;codecs=opus" });
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) voiceChunks.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(voiceChunks.current, { type: "audio/webm" });
        const file = new File([blob], `voice_${Date.now()}.webm`, { type: "audio/webm" });
        handleFileUpload([file]);
        setVoiceStream(null);
        setIsRecordingVoice(false);
      };
      recorder.start();
      setVoiceRecorder(recorder);
      setIsRecordingVoice(true);
    } catch (err) {
      setError("Microphone access denied.");
    }
  };

  const handleFileUpload = async (files) => {
    if (files.length === 0) return;
    setUploading(true);
    setError("");
    try {
      const uploadPromises = files.map(async (file) => {
        const formData = new FormData();
        formData.append("file", file);
        const res = await axios.post(
          `https://qsutrarmsclm.hub.swajyot.co.in:8441/api/forum/groups/${groupId}/threads/upload`,
          formData
        );
        return res.data;
      });
      const uploaded = await Promise.all(uploadPromises);
      setAttachments((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError("Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          const url = `https://www.google.com/maps?q=${latitude},${longitude}`;
          const loc = {
            id: null,
            fileName: "My Location",
            fileType: "location/geo",
            fileSize: 0,
            attachmentType: "LOCATION",
            fileUrl: url,
          };
          setAttachments((prev) => [...prev, loc]);
          setContent((prev) => prev || "📍 Location shared");
        },
        () => setError("Location access denied.")
      );
    }
    setAttachmentMenu(false);
  };

  const handleEventSubmit = (e) => {
    e.preventDefault();
    const event = {
      id: null,
      fileName: eventData.title,
      fileType: "text/calendar",
      fileSize: 0,
      attachmentType: "EVENT",
      fileUrl: "",
    };
    setAttachments((prev) => [...prev, event]);
    setContent(`📅 ${eventData.title} - ${new Date(eventData.date).toLocaleString()}`);
    setEventModal(false);
    setEventData({ title: "", date: "" });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!content.trim() && attachments.length === 0) return;

    let messageType = "TEXT";
    if (attachments.length > 0) {
      const first = attachments[0];
      if (first.attachmentType === "IMAGE") messageType = "IMAGE";
      else if (first.attachmentType === "VIDEO") messageType = "VIDEO";
      else if (first.attachmentType === "AUDIO") messageType = "AUDIO";
      else if (first.attachmentType === "LOCATION") messageType = "LOCATION";
      else if (first.attachmentType === "EVENT") messageType = "EVENT";
      else messageType = "FILE";
    }

    const newThread = {
      title: content.substring(0, 50) + (content.length > 50 ? "..." : ""),
      content,
      createdBy: user?.email || "anonymous@example.com",
      messageType,
      attachments: [...attachments],
    };

    onThreadCreated?.(newThread); // Only call once

    setContent("");
    setAttachments([]);
    setError("");
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setContent(val);
    if (val.trim()) onInputStart?.();
    else onInputEnd?.();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleFileInput = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) handleFileUpload(files);
    setAttachmentMenu(false);
  };

  const removeAttachment = (index) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const renderAttachmentPreview = (att, i) => {
    const icons = {
      IMAGE: <ImageIcon size={16} className="text-blue-500" />,
      VIDEO: <VideoIcon size={16} className="text-red-500" />,
      AUDIO: <Mic size={16} className="text-purple-500" />,
      LOCATION: <MapPin size={16} className="text-green-500" />,
      EVENT: <Calendar size={16} className="text-indigo-500" />,
      FILE: <FileText size={16} className="text-gray-500" />,
    };
    return (
      <div key={i} className="relative group bg-gray-100 rounded-lg p-2 border border-gray-200">
        <div className="flex items-center gap-2">
          {icons[att.attachmentType] || icons.FILE}
          <span className="text-sm truncate max-w-[120px]">{att.fileName}</span>
        </div>
        <button
          type="button"
          onClick={() => removeAttachment(i)}
          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100"
        >
          <X size={12} />
        </button>
      </div>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4">
      {/* Camera Modal */}
      {isCapturing && (
        <div className="fixed inset-0 bg-black flex items-center justify-center z-50 p-4">
          <div className="bg-black rounded-2xl w-full max-w-2xl overflow-hidden relative">
            {(isRecording || isRecordingVoice) && (
              <div className="absolute top-4 left-4 z-10 bg-red-600 text-white px-3 py-1 rounded-full flex items-center gap-2">
                <Circle size={12} className="fill-current animate-pulse" />
                <span className="text-sm font-medium">{formatTime(recordingTime)}</span>
              </div>
            )}
            <div className="relative">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted={!isRecording}
                className="w-full h-auto max-h-[70vh] object-contain bg-black"
              />
              <button
                onClick={stopWebcamCapture}
                className="absolute top-4 right-4 bg-red-500 text-white p-2 rounded-full z-10 hover:bg-red-600"
              >
                <X size={20} />
              </button>
              <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4">
                {!isRecording && !isRecordingVoice && (
                  <button
                    onClick={takePhoto}
                    className="w-16 h-16 bg-white rounded-full flex items-center justify-center hover:bg-gray-200 border-2 border-gray-300"
                    title="Take Photo"
                  >
                    <div className="w-14 h-14 bg-white border-2 border-gray-400 rounded-full"></div>
                  </button>
                )}
                <button
                  onClick={toggleVideoRecording}
                  className={`w-16 h-16 rounded-full flex items-center justify-center transition ${
                    isRecording ? "bg-red-500 hover:bg-red-600 animate-pulse" : "bg-red-500 hover:bg-red-600"
                  }`}
                  title={isRecording ? "Stop Recording" : "Start Recording"}
                >
                  {isRecording ? <div className="w-6 h-6 bg-white rounded"></div> : <Video size={24} className="text-white" />}
                </button>
              </div>
            </div>
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>
      )}

      {/* Attachments */}
      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">{attachments.map(renderAttachmentPreview)}</div>
      )}

      {/* Composer */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2 bg-white rounded-2xl border border-gray-300 px-3 py-2">
        <button
          type="button"
          onClick={handleCameraClick}
          className="p-2 text-gray-500 hover:text-blue-600 rounded-full hover:bg-gray-100"
          disabled={uploading}
          title="Camera"
        >
          <Camera size={20} />
        </button>
        {/* 🔊 MIC BUTTON OUTSIDE ATTACHMENT MENU */}
        <div className="flex items-center space-x-3">
  {/* Timer shown only while recording */}
  {isRecordingVoice && (
    <div className="flex items-center bg-[#E6F4EA] text-gray-800 px-3 py-1 rounded-full shadow-sm border border-green-100 transition-all duration-300">
      <span className="text-sm font-mono">{recordingTime || "00:00"}</span>
      <div className="flex items-end ml-2 space-x-1">
        <span className="w-1 h-2 bg-green-500 rounded-sm animate-[wave_0.4s_ease-in-out_infinite]" />
        <span className="w-1 h-3 bg-green-500 rounded-sm animate-[wave_0.5s_ease-in-out_infinite_0.1s]" />
        <span className="w-1 h-4 bg-green-500 rounded-sm animate-[wave_0.45s_ease-in-out_infinite_0.2s]" />
        <span className="w-1 h-3 bg-green-500 rounded-sm animate-[wave_0.55s_ease-in-out_infinite_0.3s]" />
        <span className="w-1 h-2 bg-green-500 rounded-sm animate-[wave_0.4s_ease-in-out_infinite_0.4s]" />
      </div>
    </div>
  )}

  <button
    type="button"
    onClick={handleVoiceRecording}
    className={`flex items-center justify-center w-12 h-12 rounded-full transition-all duration-300 shadow-sm
      ${isRecordingVoice
        ? "bg-green-500 text-white shadow-green-300 scale-110"
        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
      }`}
    title={isRecordingVoice ? "Stop Recording" : "Record Voice"}
  >
    {isRecordingVoice ? (
      <StopCircle size={22} className="transition-transform duration-200" />
    ) : (
      <Mic size={22} className="transition-transform duration-200" />
    )}
  </button>
</div>

        <div className="relative" ref={attachmentMenuRef}>
          <button
            type="button"
            onClick={() => setAttachmentMenu(!attachmentMenu)}
            className="p-2 text-gray-500 hover:text-blue-600 rounded-full hover:bg-gray-100"
            disabled={uploading}
          >
            <Paperclip size={20} />
          </button>
          {attachmentMenu && (
            <div className="absolute bottom-12 left-0 bg-white shadow-lg rounded-lg w-48 z-40 border animate-fadeIn">
              <ul className="py-1 text-sm text-gray-700">
                <li className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 cursor-pointer">
                  <ImageIcon size={16} />
                  <label className="cursor-pointer w-full">
                    Image
                    <input type="file" accept="image/*" onChange={handleFileInput} className="hidden" multiple />
                  </label>
                </li>
                <li className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 cursor-pointer">
                  <VideoIcon size={16} />
                  <label className="cursor-pointer w-full">
                    Video
                    <input type="file" accept="video/*" onChange={handleFileInput} className="hidden" />
                  </label>
                </li>
                <li className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 cursor-pointer">
                  <FileText size={16} />
                  <label className="cursor-pointer w-full">
                    Document
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.txt,.xlsx,.pptx"
                      onChange={handleFileInput}
                      className="hidden"
                    />
                  </label>
                </li>
                <li onClick={handleLocation} className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 cursor-pointer">
                  <MapPin size={16} />
                  Location
                </li>
                <li
                  onClick={() => {
                    setEventModal(true);
                    setAttachmentMenu(false);
                  }}
                  className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 cursor-pointer"
                >
                  <Calendar size={16} />
                  Event
                </li>
              </ul>
            </div>
          )}
        </div>
        <textarea
          ref={textareaRef}
          value={content}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          className="flex-1 bg-transparent border-none outline-none resize-none max-h-32 text-sm py-2 px-1"
          rows={1}
          disabled={uploading}
        />
        <button
          type="submit"
          disabled={(!content.trim() && attachments.length === 0) || uploading}
          className={`p-2 rounded-full transition ${
            (content.trim() || attachments.length > 0) && !uploading
              ? "bg-green-500 text-white hover:bg-green-600"
              : "bg-gray-300 text-gray-500 cursor-not-allowed"
          }`}
        >
          <Send size={18} />
        </button>
      </form>

      {/* Event Modal */}
      {eventModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg w-96 p-4 relative">
            <button onClick={() => setEventModal(false)} className="absolute top-2 right-2 text-gray-500 hover:text-red-500">
              <X size={18} />
            </button>
            <h2 className="text-lg font-semibold mb-3">Create Event</h2>
            <form onSubmit={handleEventSubmit} className="space-y-3">
              <input
                type="text"
                placeholder="Event Title"
                value={eventData.title}
                onChange={(e) => setEventData({ ...eventData, title: e.target.value })}
                className="w-full border rounded-md p-2 text-sm"
                required
              />
              <input
                type="datetime-local"
                value={eventData.date}
                onChange={(e) => setEventData({ ...eventData, date: e.target.value })}
                className="w-full border rounded-md p-2 text-sm"
                required
              />
              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-md text-sm">
                Add Event
              </button>
            </form>
          </div>
        </div>
      )}

      {error && <p className="text-red-500 text-xs mt-1 px-2">{error}</p>}
      {uploading && <p className="text-blue-500 text-xs mt-1 px-2">Uploading...</p>}
    </div>
  );
};

export default ThreadComposer;