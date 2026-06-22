import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { authAPI } from './services/api';
import logo from '../assets/QsutraMXSquareImage.png';
import logo2 from '../assets/marian.png';
import { Eye, EyeOff, Lock, User } from 'lucide-react';
import { LOGIN_ROLE_OPTIONS } from '../components/utils/roleUtils';

const LoginForm = ({ onLogin }) => {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (data) => {
    try {
      setError('');
      setIsLoading(true);
      
      console.log('=== LOGIN ATTEMPT ===');
      console.log('Username:', data.username);
      console.log('Selected role:', data.selectedField);
      
      // Call the actual backend API
      const response = await authAPI.login(data.username, data.password);
      
      // Backend returns user data
      const user = response.user || response;
      
      console.log('User from backend:', user);
      console.log('User role:', user.role);
      console.log('=== END LOGIN ATTEMPT ===');
      
      // Get selected role option
      const selectedRoleOption = LOGIN_ROLE_OPTIONS.find(option => option.value === data.selectedField);
      const selectedRole = selectedRoleOption ? selectedRoleOption.role : null;
      
      // Validate role match
      if (selectedRole && selectedRole !== user.role?.toUpperCase()) {
        setError(`Role mismatch. Your account is registered as "${user.role}" but you selected "${selectedRole}". Please select the correct role.`);
        setIsLoading(false);
        return;
      }
      
      // Successful login - call onLogin with user data
      onLogin({
        id: user.id || 1,
        role: user.role || selectedRole,
        name: user.name || user.username || data.username,
        email: user.email || `${data.username}@company.com`,
        username: user.username || data.username,
        department: user.department || 'Quality Department',
        field: data.selectedField,
      });
      
    } catch (err) {
      console.error('Login error:', err);
      
      // Handle API errors
      if (err.response?.status === 401) {
        setError('Invalid username or password.');
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.message) {
        setError(err.message);
      } else {
        setError('An error occurred during login. Please try again.');
      }
      
    } finally {
      setIsLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side — Branding & Security Message */}
      <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-purple-600 via-violet-500 to-purple-400 p-12 flex-col justify-center relative overflow-hidden">
        {/* Abstract Decorative Elements */}
        <div className="absolute -top-20 -left-20 w-40 h-40 bg-pink-300/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-orange-300/15 rounded-full blur-3xl"></div>
        <div className="absolute top-1/4 right-10 w-16 h-16 bg-white/10 rounded-full backdrop-blur-sm"></div>

        {/* Content */}
        <div className="relative z-10 max-w-md mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <img
              src={logo}
              alt="Qsutra RMS Logo"
              className="w-auto h-60 opacity-95"
              loading="lazy"
            />
          </div>

          <h1 className="text-2xl font-bold text-white leading-tight mb-2">
            Qsutra - Manufacturing Excellence 
          </h1>
          <h3 className="text-blue-100 text-sm mb-6">Ver 2.0.1 (7th April, 2025)</h3>

          <p className="text-blue-100 text-xs leading-relaxed space-y-2">
            <span>International copyright laws and treaties for Intellectual Property govern & protect this computer program.</span>
            <span>Any unauthorized reproduction, copying, or distribution of this program in whole or part will attract severe civil & criminal prosecution under applicable law.</span>
          </p>

          {/* Security Badge */}
          <div className="mt-10 flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full border border-white/20">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <span className="text-white text-xs font-medium">Secure Access Only</span>
          </div>
        </div>
      </div>

      {/* Right Side — Login Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md space-y-8">
          {/* API Logo — Centered, Clean, Professional */}
          <div className="flex justify-center">
            <img
              src={logo2}
              alt="API Steel Logo"
              className="w-60 h-auto opacity-90 drop-shadow-lg"
              loading="lazy"
            />
          </div>

          {/* Title & Subtitle */}
          <div className="text-center space-y-1">
            <h1 className="text-4xl font-bold text-gray-900">Quality Management System</h1>
            <p className="text-gray-500 text-sm leading-relaxed">
              Login to access 8D Problem Solving and Customer Complaint Management
            </p>
          </div>

          {/* Error Banner — Modern Design */}
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-r-lg shadow-sm">
              <div className="flex items-center">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <span className="font-medium">{error}</span>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Role Selector */}
            <div className="relative">
              <label htmlFor="selectedField" className="block text-sm font-medium text-gray-700 mb-1">
                Role
              </label>
              <div className="relative">
                <select
                  id="selectedField"
                  className={`w-full pl-10 pr-12 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
                    errors.selectedField ? 'border-red-500 ring-1 ring-red-500' : ''
                  }`}
                  disabled={isLoading}
                  {...register("selectedField", { required: "Role selection is required" })}
                >
                  <option value="">Select your role</option>
                  {LOGIN_ROLE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <User className="h-5 w-5 text-blue-500" />
                </div>
              </div>
              {errors.selectedField && (
                <p className="text-red-500 text-xs mt-1">{errors.selectedField.message}</p>
              )}
            </div>

            {/* Username Input */}
            <div className="relative">
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                Username
              </label>
              <div className="relative">
                <input
                  id="username"
                  type="text"
                  autoComplete="username"
                  placeholder="Enter your username"
                  disabled={isLoading}
                  className={`w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
                    errors.username ? 'border-red-500 ring-1 ring-red-500' : ''
                  }`}
                  {...register("username", {
                    required: "Username is required",
                    minLength: { value: 2, message: "Username must be at least 2 characters" },
                  })}
                />
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <User className="h-5 w-5 text-blue-500" />
                </div>
              </div>
              {errors.username && (
                <p className="text-red-500 text-xs mt-1">{errors.username.message}</p>
              )}
            </div>

            {/* Password Input — With Toggle */}
            <div className="relative">
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  disabled={isLoading}
                  className={`w-full pl-10 pr-12 py-3 bg-gray-50 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
                    errors.password ? 'border-red-500 ring-1 ring-red-500' : ''
                  }`}
                  {...register("password", {
                    required: "Password is required",
                    minLength: { value: 6, message: "Password must be at least 6 characters" },
                  })}
                />
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <Lock className="h-5 w-5 text-blue-500" />
                </div>
                <button
                  type="button"
                  onClick={togglePasswordVisibility}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-blue-500 transition-colors duration-200"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  disabled={isLoading}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>
              )}
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded cursor-pointer"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  disabled={isLoading}
                />
                <label
                  htmlFor="remember-me"
                  className="ml-2 block text-gray-600 cursor-pointer"
                >
                  Remember me
                </label>
              </div>
              <button
                type="button"
                className="text-blue-600 hover:text-blue-500 text-sm font-medium transition-colors duration-200"
                disabled={isLoading}
              >
                Forgot password?
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-500 text-white font-semibold py-4 px-6 rounded-xl hover:from-blue-700 hover:to-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg"
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Signing In...
                </div>
              ) : (
                'LOGIN TO SYSTEM'
              )}
            </button>
          </form>

          {/* Demo Credentials Note */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-blue-800 mb-2">Demo Credentials:</h4>
            <div className="text-xs text-blue-600 space-y-1">
              <div>• <strong>Quality Engineer:</strong> engineer / user123</div>
              <div>• <strong>Quality HOD:</strong> hod / user123</div>
              <div>• <strong>Quality Manager:</strong> manager / user123</div>
            </div>
          </div>

          {/* Footer Note */}
          <div className="text-center pt-4">
            <p className="text-xs text-gray-400">
              © 2025 Swajyot Technologies | All rights reserved
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;