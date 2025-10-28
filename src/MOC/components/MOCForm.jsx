// components/MOCForm.jsx
import { useState } from "react";

export default function MOCForm({ onSubmit }) {
  const [form, setForm] = useState({
    title: "",
    type: "",
    description: "",
    reason: "",
    changeClass: "",
  });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = () => onSubmit(form);

  return (
    <div className="p-4 border rounded-lg">
      <h2 className="text-lg font-bold mb-2">MOC Change Request</h2>

      <input
        type="text"
        name="title"
        placeholder="Change Title"
        value={form.title}
        onChange={handleChange}
        className="border p-2 mb-2 w-full"
      />

      <select
        name="type"
        value={form.type}
        onChange={handleChange}
        className="border p-2 mb-2 w-full"
      >
        <option value="">Select Type</option>
        <option value="Temporary">Temporary</option>
        <option value="Permanent">Permanent</option>
        <option value="Trial">Trial</option>
      </select>

      <textarea
        name="description"
        placeholder="Description"
        value={form.description}
        onChange={handleChange}
        className="border p-2 mb-2 w-full"
      />

      <select
        name="changeClass"
        value={form.changeClass}
        onChange={handleChange}
        className="border p-2 mb-2 w-full"
      >
        <option value="">Select Classification</option>
        <option value="Simple">Simple</option>
        <option value="Complex">Complex</option>
      </select>

      <button
        className="bg-blue-600 text-white px-4 py-2 rounded"
        onClick={handleSubmit}
      >
        Submit
      </button>
    </div>
  );
}
