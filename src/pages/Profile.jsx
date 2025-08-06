import React, { useState } from "react";
import { useAppContext } from "../context/AppContext";
import Sidebar from "../components/Sidebar";

const Profile = () => {
  const { user, updateAuthProfile, updateAuthPassword } = useAppContext();
  const [name, setName] = useState(user?.name || "");
  const [email] = useState(user?.email || "");
  const [currentPasswordForProfile, setCurrentPasswordForProfile] =
    useState("");
  const [currentPasswordForPassword, setCurrentPasswordForPassword] =
    useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    if (!currentPasswordForProfile) {
      setMessage("⚠ Please enter your current password to update profile.");
      return;
    }
    try {
      await updateAuthProfile(name, email, currentPasswordForProfile);
      setMessage("✅ Profile updated successfully!");
      setCurrentPasswordForProfile("");
    } catch (error) {
      setMessage("❌ Failed to update profile. Please check your password.");
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (!currentPasswordForPassword) {
      setMessage("⚠ Please enter your current password to change password.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage("⚠ Passwords do not match.");
      return;
    }
    try {
      await updateAuthPassword(currentPasswordForPassword, newPassword);
      setMessage("✅ Password updated successfully!");
      setNewPassword("");
      setConfirmPassword("");
      setCurrentPasswordForPassword("");
    } catch (error) {
      setMessage(
        "❌ Failed to update password. Please check your current password."
      );
    }
  };

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar onToggle={setSidebarOpen} />
      <main
        className={`flex-1 p-8 transition-all duration-300 ${
          sidebarOpen ? "ml-64" : "ml-20"
        }`}
      >
        <div className="max-w-2xl mx-auto p-6">
          <h1 className="text-3xl font-bold mb-6 text-center">My Profile</h1>
          {message && (
            <div className="mb-4 text-center text-sm text-blue-600">
              {message}
            </div>
          )}

          {/* Profile Update */}
          <form
            onSubmit={handleProfileUpdate}
            className="bg-white shadow-md rounded-lg p-6 mb-6"
          >
            <h2 className="text-xl font-semibold mb-4">Update Profile</h2>
            <div className="mb-4">
              <label className="block text-gray-700 mb-1">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 border rounded-md focus:ring focus:ring-blue-300"
              />
            </div>
            <div className="mb-4">
              <label className="block text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                disabled
                className="w-full px-4 py-2 border rounded-md bg-gray-100 cursor-not-allowed"
              />
            </div>
            <div className="mb-4">
              <label className="block text-gray-700 mb-1">
                Current Password
              </label>
              <input
                type="password"
                value={currentPasswordForProfile}
                onChange={(e) => setCurrentPasswordForProfile(e.target.value)}
                className="w-full px-4 py-2 border rounded-md focus:ring focus:ring-blue-300"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition"
            >
              Save Changes
            </button>
          </form>

          {/* Password Update */}
          <form
            onSubmit={handlePasswordUpdate}
            className="bg-white shadow-md rounded-lg p-6"
          >
            <h2 className="text-xl font-semibold mb-4">Change Password</h2>
            <div className="mb-4">
              <label className="block text-gray-700 mb-1">
                Current Password
              </label>
              <input
                type="password"
                value={currentPasswordForPassword}
                onChange={(e) => setCurrentPasswordForPassword(e.target.value)}
                className="w-full px-4 py-2 border rounded-md focus:ring focus:ring-blue-300"
              />
            </div>
            <div className="mb-4">
              <label className="block text-gray-700 mb-1">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-2 border rounded-md focus:ring focus:ring-blue-300"
              />
            </div>
            <div className="mb-4">
              <label className="block text-gray-700 mb-1">
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-2 border rounded-md focus:ring focus:ring-blue-300"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-green-600 text-white py-2 rounded-md hover:bg-green-700 transition"
            >
              Update Password
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};

export default Profile;
