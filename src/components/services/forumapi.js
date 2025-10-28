import axios from "axios";

const API_BASE = "https://qsutrarmsclm.hub.swajyot.co.in:8441/api/forum";

export const createForumGroup = async (groupData) => {
  const response = await axios.post(`${API_BASE}/groups`, groupData);
  return response.data;
};

export const fetchUserGroups = async (userEmail) => {
  const response = await axios.get(`${API_BASE}/groups`, {
    params: { userEmail }
  });
  return response.data;
};

export const fetchGroupThreads = async (groupId) => {
  const response = await axios.get(`${API_BASE}/groups/${encodeURIComponent(groupId)}/threads`);
  return response.data;
};

export const createThread = async (groupId, threadData) => {
  const response = await axios.post(
    `${API_BASE}/groups/${encodeURIComponent(groupId)}/threads`,
    threadData
  );
  return response.data;
};