// pages/NotFound.jsx
import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { AlertCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gradient-to-b from-pink-100 via-white to-pink-50">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="flex flex-col items-center text-center p-6"
      >
        {/* Icon */}
        <motion.div
          initial={{ rotate: -10, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-6"
        >
          <AlertCircle className="w-24 h-24 text-red-500 drop-shadow-lg" />
        </motion.div>

        {/* Title */}
        <h1 className="text-5xl font-extrabold text-gray-800 tracking-tight drop-shadow-sm">
          404
        </h1>
        <p className="mt-2 text-xl text-gray-600">
          Oops! The page you're looking for doesn’t exist.
        </p>

        {/* Button */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <Link
            to="/"
            className="mt-6 inline-block px-6 py-3 text-lg font-medium bg-blue-600 text-white rounded-2xl shadow-md hover:bg-blue-700 transition-transform transform hover:scale-105"
          >
            Go to Dashboard
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}
