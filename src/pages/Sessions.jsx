import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import { db } from "../config/Firebase";
import { useAppContext } from "../context/AppContext";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import { FiEdit2, FiTrash2, FiPlus, FiX, FiSearch } from "react-icons/fi";

const colorMap = {
  Math: "bg-blue-100 text-blue-800",
  Science: "bg-green-100 text-green-800",
  History: "bg-yellow-100 text-yellow-800",
  English: "bg-purple-100 text-purple-800",
};

const Sessions = () => {
  const { user } = useAppContext();
  const userid = user?.uid;
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [sessions, setSessions] = useState([]);
  const [filteredSessions, setFilteredSessions] = useState([]);
  const [formData, setFormData] = useState({
    subject: "",
    time: "",
    notes: "",
    date: "",
  });
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("date");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // ✅ Fetch sessions for logged-in user only
  const fetchSessions = async () => {
    if (!userid) return;
    const q = query(
      collection(db, "studySessions"),
      where("userid", "==", userid)
    );
    const querySnapshot = await getDocs(q);
    const data = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setSessions(data);
    setFilteredSessions(data);
  };

  useEffect(() => {
    fetchSessions();
  }, [userid]);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ✅ Add or Update session with user id
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userid) return;

    if (editId) {
      await updateDoc(doc(db, "studySessions", editId), {
        ...formData,
        userid,
      });
      setEditId(null);
    } else {
      await addDoc(collection(db, "studySessions"), { ...formData, userid });
    }
    setFormData({ subject: "", time: "", notes: "", date: "" });
    setIsModalOpen(false);
    fetchSessions();
  };

  // Edit session
  const handleEdit = (session) => {
    setFormData(session);
    setEditId(session.id);
    setIsModalOpen(true);
  };

  // Delete session
  const handleDelete = async (id) => {
    await deleteDoc(doc(db, "studySessions", id));
    fetchSessions();
  };

  // Search filter
  useEffect(() => {
    const filtered = sessions.filter((s) =>
      s.subject.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredSessions(filtered);
  }, [search, sessions]);

  // Sort sessions
  const handleSort = (value) => {
    setSortBy(value);
    let sorted = [...filteredSessions];
    if (value === "date") {
      sorted.sort((a, b) => new Date(b.date) - new Date(a.date));
    } else if (value === "time") {
      sorted.sort((a, b) => Number(b.time) - Number(a.time));
    }
    setFilteredSessions(sorted);
  };

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar onToggle={setSidebarOpen} />
      <main
        className={`flex-1 p-8 transition-all duration-300 ${
          sidebarOpen ? "ml-64" : "ml-20"
        }`}
      >
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">
            📚 Study Sessions
          </h1>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col md:flex-row justify-between mb-6 gap-3">
          <div className="relative w-full md:w-1/3">
            <FiSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search by subject..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-3 py-2 w-full border rounded-lg focus:ring-2 focus:ring-blue-400"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => handleSort(e.target.value)}
            className="border px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-400"
          >
            <option value="date">Sort by Date</option>
            <option value="time">Sort by Time Spent</option>
          </select>
        </div>

        {/* Table */}
        <div className="bg-white shadow-lg rounded-xl overflow-hidden">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-blue-50 to-blue-100 text-blue-900">
              <tr>
                <th className="p-4 text-left">Subject</th>
                <th className="p-4 text-left">Time (hrs)</th>
                <th className="p-4 text-left">Notes</th>
                <th className="p-4 text-left">Date</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSessions.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-gray-500">
                    No sessions found.
                  </td>
                </tr>
              ) : (
                filteredSessions.map((session) => (
                  <tr
                    key={session.id}
                    className="border-t hover:bg-blue-50 transition-colors"
                  >
                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          colorMap[session.subject] ||
                          "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {session.subject}
                      </span>
                    </td>
                    <td className="p-4 font-semibold text-gray-700">
                      {session.time}
                    </td>
                    <td className="p-4 text-gray-600">{session.notes}</td>
                    <td className="p-4">{session.date}</td>
                    <td className="p-4 text-center space-x-3">
                      <button
                        onClick={() => handleEdit(session)}
                        className="text-blue-600 hover:text-blue-800 transition"
                      >
                        <FiEdit2 />
                      </button>
                      <button
                        onClick={() => handleDelete(session.id)}
                        className="text-red-600 hover:text-red-800 transition"
                      >
                        <FiTrash2 />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Floating Add Button */}
        <button
          onClick={() => setIsModalOpen(true)}
          className="fixed bottom-6 right-6 bg-blue-600 hover:bg-blue-700 text-white rounded-full p-4 shadow-lg transition transform hover:scale-105"
        >
          <FiPlus className="text-2xl" />
        </button>

        {/* Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-gray-500/30 backdrop-blur-sm flex justify-center items-center z-50 transition-opacity">
            <div className="bg-white p-6 rounded-xl shadow-xl w-96 relative animate-fadeIn">
              <button
                onClick={() => {
                  setIsModalOpen(false);
                  setEditId(null);
                  setFormData({ subject: "", time: "", notes: "", date: "" });
                }}
                className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
              >
                <FiX />
              </button>
              <h2 className="text-xl font-semibold mb-5 text-gray-800">
                {editId ? "Edit Session" : "Add New Session"}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  type="text"
                  name="subject"
                  placeholder="Subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full border px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-400"
                  required
                />
                <input
                  type="number"
                  name="time"
                  placeholder="Time Spent (hrs)"
                  value={formData.time}
                  onChange={handleChange}
                  className="w-full border px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-400"
                  required
                />
                <textarea
                  name="notes"
                  placeholder="Notes"
                  value={formData.notes}
                  onChange={handleChange}
                  className="w-full border px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-400"
                />
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  className="w-full border px-3 py-2 rounded-lg focus:ring-2 focus:ring-blue-400"
                  required
                />
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 w-full transition"
                >
                  {editId ? "Update Session" : "Add Session"}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Sessions;
