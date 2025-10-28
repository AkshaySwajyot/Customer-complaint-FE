// src/components/forum/GroupThreads.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";

const GroupThreads = ({ groupId, userEmail }) => {
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newThreadTitle, setNewThreadTitle] = useState("");
  const [newThreadContent, setNewThreadContent] = useState("");
  const API_BASE = "https://qsutrarmsclm.hub.swajyot.co.in:8441/api/forum";

  const fetchThreads = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE}/groups/${groupId}/threads`);
      // ✅ REVERSE TO SHOW OLDEST FIRST (WHATSAPP STYLE)
      setThreads(res.data.reverse());
    } catch (err) {
      console.error("Failed to load threads:", err);
      setError("Failed to load threads");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (groupId) fetchThreads();
  }, [groupId]);

  const handleCreateThread = async () => {
    if (!newThreadTitle.trim() || !newThreadContent.trim()) return;
    try {
      const res = await axios.post(`${API_BASE}/groups/${groupId}/threads`, {
        title: newThreadTitle,
        content: newThreadContent,
        createdBy: userEmail,
      });
      setThreads([...threads, res.data]);
      setNewThreadTitle("");
      setNewThreadContent("");
    } catch (err) {
      console.error("Failed to create thread:", err);
      setError("Failed to create thread");
    }
  };

  if (loading) return <div>Loading threads...</div>;
  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <div className="p-4 bg-gray-100 min-h-screen">
      <h2 className="text-xl font-bold mb-4">Threads for Group: {groupId}</h2>
      <ul className="mb-6">
        {threads.length === 0 && <li>No threads yet.</li>}
        {threads.map((thread) => (
          <li key={thread.id} className="p-4 mb-3 bg-white rounded shadow">
            <h3 className="font-semibold text-lg">{thread.title}</h3>
            <p className="text-gray-700 my-2">{thread.content}</p>
            <div className="text-sm text-gray-500">
              <span>By: {thread.createdBy || "Unknown"}</span>{" "}
              <span className="ml-2">
                On: {new Date(thread.createdAt).toLocaleString()}
              </span>
            </div>
          </li>
        ))}
      </ul>
      
      <div className="bg-white p-4 rounded shadow">
        <h3 className="font-semibold mb-2">Create New Thread</h3>
        <input
          type="text"
          placeholder="Thread title"
          value={newThreadTitle}
          onChange={(e) => setNewThreadTitle(e.target.value)}
          className="w-full mb-2 p-2 border rounded"
        />
        <textarea
          placeholder="Thread content"
          value={newThreadContent}
          onChange={(e) => setNewThreadContent(e.target.value)}
          className="w-full mb-2 p-2 border rounded"
          rows={4}
        />
        <button
          onClick={handleCreateThread}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Post Thread
        </button>
      </div>
    </div>
  );
};

export default GroupThreads;