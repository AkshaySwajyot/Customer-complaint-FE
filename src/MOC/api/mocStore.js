import { create } from "zustand";

const useMOCStore = create((set) => ({
  step: 0,
  status: "Draft",
  checklist: {},
  form: {},
  approvals: [],
  setStep: (step) => set({ step }),
  setForm: (form) => set({ form }),
  setChecklist: (checklist) => set({ checklist }),
  updateStatus: (status) => set({ status }),
  addApproval: (approval) =>
    set((state) => ({ approvals: [...state.approvals, approval] })),
}));

export default useMOCStore;
