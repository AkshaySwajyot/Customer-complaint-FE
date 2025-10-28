import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRightCircle } from "lucide-react";

export default function AnnexureCard({ annexure }) {
  const navigate = useNavigate();
  const Icon = annexure.icon;

  const statusColors = {
    completed: "bg-green-100 text-green-800",
    "in-progress": "bg-yellow-100 text-yellow-800",
    pending: "bg-red-100 text-red-800",
  };

  const handleClick = () => {
    navigate(`/annexure/${annexure.id}`);
  };

  return (
    <div
      onClick={handleClick}
      className="group cursor-pointer p-6 bg-white border border-gray-200 shadow-lg rounded-2xl 
                 hover:shadow-2xl hover:border-blue-400 transition-all duration-300 flex flex-col h-full"
    >
      {/* Header: Icon + Title */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-blue-50 group-hover:bg-blue-100 transition">
          {Icon && <Icon className="w-7 h-7 text-blue-600" />}
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">{annexure.title}</h2>
          <p className="text-gray-500 text-sm mt-1">
            {annexure.description || "View and manage submissions"}
          </p>
        </div>
      </div>

      {/* Body: Details */}
      <div className="flex-1 mt-4">
        {annexure.details ? (
          <ul className="space-y-2 text-sm text-gray-600">
            {annexure.details.map((item, idx) => (
              <li key={idx} className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-400 italic text-sm">No extra details</p>
        )}
      </div>

      {/* Footer: Status + Action */}
      <div className="flex items-center justify-between mt-6">
        {annexure.status && (
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[annexure.status]}`}
          >
            {annexure.status.replace("-", " ")}
          </span>
        )}
        <button
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg 
                     hover:bg-blue-700 transition-colors duration-300 text-sm shadow-md"
        >
          <span>Open</span>
          <ArrowRightCircle size={18} />
        </button>
      </div>
    </div>
  );
}
