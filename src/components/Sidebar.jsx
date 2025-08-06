// import React, { useState } from "react";
// import { Link, useLocation } from "react-router-dom";
// import { FiBookOpen, FiBarChart2, FiMenu, FiX, FiLogOut } from "react-icons/fi";

// const Sidebar = () => {
//   const location = useLocation();
//   const [isOpen, setIsOpen] = useState(true);

//   return (
//     <div
//       className={`${
//         isOpen ? "w-64" : "w-20"
//       } bg-white shadow-lg transition-all duration-300 flex flex-col fixed h-screen`}
//     >
//       <div className="flex items-center justify-between p-4 border-b">
//         {isOpen && (
//           <h1 className="text-xl font-bold text-blue-600">Study Tracker</h1>
//         )}
//         <button
//           onClick={() => setIsOpen(!isOpen)}
//           className="text-gray-600 text-2xl"
//         >
//           {isOpen ? <FiX /> : <FiMenu />}
//         </button>
//       </div>

//       {/* Navigation */}
//       <nav className="flex-1 p-4 space-y-2">
//         <Link
//           to="/"
//           className={`flex items-center p-3 rounded-lg transition ${
//             location.pathname === "/"
//               ? "bg-blue-100 text-blue-700"
//               : "text-gray-700 hover:bg-gray-100"
//           }`}
//         >
//           <FiBarChart2 className="text-xl mr-3" />
//           {isOpen && "Dashboard"}
//         </Link>

//         <Link
//           to="/sessions"
//           className={`flex items-center p-3 rounded-lg transition ${
//             location.pathname === "/sessions"
//               ? "bg-blue-100 text-blue-700"
//               : "text-gray-700 hover:bg-gray-100"
//           }`}
//         >
//           <FiBookOpen className="text-xl mr-3" />
//           {isOpen && "Sessions"}
//         </Link>
//       </nav>

//       {/* Logout */}
//       <div className="p-4 border-t">
//         <button className="flex items-center p-3 rounded-lg text-red-600 hover:bg-red-100 w-full">
//           <FiLogOut className="text-xl mr-3" />
//           {isOpen && "Logout"}
//         </button>
//       </div>
//     </div>
//   );
// };

// export default Sidebar;

import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FiBookOpen,
  FiBarChart2,
  FiMenu,
  FiX,
  FiLogOut,
  FiUser,
} from "react-icons/fi";
import { useAppContext } from "../context/AppContext";

const Sidebar = ({ onToggle }) => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(true);
  const { logOut } = useAppContext();
  const navigate = useNavigate();
  const toggleSidebar = () => {
    setIsOpen(!isOpen);
    if (onToggle) onToggle(!isOpen); // Send sidebar state to parent
  };

  const handleOut = async () => {
    await logOut();
    navigate("/login");
  };

  return (
    <div
      className={`${
        isOpen ? "w-64" : "w-20"
      } bg-white shadow-lg transition-all duration-300 flex flex-col fixed h-screen z-50`}
    >
      <div className="flex items-center justify-between p-4 border-b">
        {isOpen && (
          <h1 className="text-xl font-bold text-blue-600 whitespace-nowrap">
            StudyBuddy
          </h1>
        )}
        {isOpen ? (
          <button
            onClick={toggleSidebar}
            className="text-gray-600 text-2xl ml-auto"
          >
            {<FiX />}
          </button>
        ) : (
          <button
            onClick={toggleSidebar}
            className="text-gray-600 text-2xl ml-3"
          >
            {<FiMenu />}
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        <Link
          to="/"
          className={`flex items-center p-3 rounded-lg transition ${
            location.pathname === "/"
              ? "bg-blue-100 text-blue-700"
              : "text-gray-700 hover:bg-gray-100"
          }`}
        >
          <FiBarChart2 className="text-2xl min-w-[24px] text-center" />
          {isOpen && <span className="ml-3">Dashboard</span>}
        </Link>

        <Link
          to="/sessions"
          className={`flex items-center p-3 rounded-lg transition ${
            location.pathname === "/sessions"
              ? "bg-blue-100 text-blue-700"
              : "text-gray-700 hover:bg-gray-100"
          }`}
        >
          <FiBookOpen className="text-2xl min-w-[24px] text-center" />
          {isOpen && <span className="ml-3">Sessions</span>}
        </Link>

        <Link
          to="/profile"
          className={`flex items-center p-3 rounded-lg transition ${
            location.pathname === "/profile"
              ? "bg-blue-100 text-blue-700"
              : "text-gray-700 hover:bg-gray-100"
          }`}
        >
          <FiUser className="text-2xl min-w-[24px] text-center" />
          {isOpen && <span className="ml-3">Profile</span>}
        </Link>
      </nav>

      {/* Logout */}
      <div className="p-4 border-t">
        <button
          className="flex items-center p-3 rounded-lg text-red-600 hover:bg-red-100 w-full"
          onClick={handleOut}
        >
          <FiLogOut className="text-2xl min-w-[24px] text-center" />
          {isOpen && <span className="ml-3">Logout</span>}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
