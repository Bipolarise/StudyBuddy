// import React, { useState, useEffect } from "react";
// import Sidebar from "../components/Sidebar";
// import { db } from "../config/Firebase";
// import { collection, getDocs } from "firebase/firestore";
// import {
//   PieChart,
//   Pie,
//   Cell,
//   Tooltip,
//   ResponsiveContainer,
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
// } from "recharts";
// import dayjs from "dayjs";

// const Dashboard = () => {
//   const [sessions, setSessions] = useState([]);

//   useEffect(() => {
//     const fetchData = async () => {
//       const querySnapshot = await getDocs(collection(db, "studySessions"));
//       setSessions(querySnapshot.docs.map((doc) => doc.data()));
//     };
//     fetchData();
//   }, []);

//   const startOfWeek = dayjs().startOf("week");
//   const totalTime = sessions
//     .filter((s) => dayjs(s.date).isAfter(startOfWeek))
//     .reduce((sum, s) => sum + Number(s.time), 0);

//   const subjects = {};
//   sessions.forEach((s) => {
//     subjects[s.subject] = (subjects[s.subject] || 0) + Number(s.time);
//   });
//   const subjectData = Object.entries(subjects).map(([name, time]) => ({
//     name,
//     time,
//   }));

//   const streakData = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
//     (day, i) => {
//       const date = startOfWeek.add(i, "day").format("YYYY-MM-DD");
//       const hours = sessions
//         .filter((s) => s.date === date)
//         .reduce((sum, s) => sum + Number(s.time), 0);
//       return { day, hours };
//     }
//   );

//   const COLORS = ["#4F46E5", "#06B6D4", "#F59E0B", "#10B981"];

//   return (
//     <div className="flex bg-gray-50 min-h-screen">
//       <Sidebar />
//       <main className="flex-1 p-8 ml-64">
//         <h1 className="text-3xl font-bold text-gray-800 mb-6">
//           📊 Study Dashboard
//         </h1>

//         {/* Cards */}
//         <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
//           <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
//             <h3 className="text-gray-600">Total Study Time (This Week)</h3>
//             <p className="text-4xl font-bold text-blue-600">{totalTime} hrs</p>
//           </div>
//           <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
//             <h3 className="text-gray-600">Subjects Studied</h3>
//             <p className="text-4xl font-bold text-green-500">
//               {Object.keys(subjects).length}
//             </p>
//           </div>
//           <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
//             <h3 className="text-gray-600">Longest Daily Streak</h3>
//             <p className="text-4xl font-bold text-purple-500">
//               {Math.max(...streakData.map((d) => d.hours)) || 0} hrs
//             </p>
//           </div>
//         </div>

//         {/* Charts */}
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//           <div className="bg-white p-6 rounded-lg shadow">
//             <h2 className="text-lg font-semibold text-gray-700 mb-4">
//               Study Time Per Subject
//             </h2>
//             <div className="h-64">
//               <ResponsiveContainer>
//                 <PieChart>
//                   <Pie
//                     data={subjectData}
//                     dataKey="time"
//                     nameKey="name"
//                     outerRadius={100}
//                     label
//                   >
//                     {subjectData.map((entry, index) => (
//                       <Cell
//                         key={`cell-${index}`}
//                         fill={COLORS[index % COLORS.length]}
//                       />
//                     ))}
//                   </Pie>
//                   <Tooltip />
//                 </PieChart>
//               </ResponsiveContainer>
//             </div>
//           </div>

//           <div className="bg-white p-6 rounded-lg shadow">
//             <h2 className="text-lg font-semibold text-gray-700 mb-4">
//               Daily Study Streaks
//             </h2>
//             <div className="h-64">
//               <ResponsiveContainer>
//                 <BarChart data={streakData}>
//                   <XAxis dataKey="day" />
//                   <YAxis />
//                   <Tooltip />
//                   <Bar dataKey="hours" fill="#4F46E5" radius={[5, 5, 0, 0]} />
//                 </BarChart>
//               </ResponsiveContainer>
//             </div>
//           </div>
//         </div>
//       </main>
//     </div>
//   );
// };

// export default Dashboard;

import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import { db } from "../config/Firebase";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { useAppContext } from "../context/AppContext";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from "recharts";
import dayjs from "dayjs";

const Dashboard = () => {
  const { user } = useAppContext();
  const userid = user?.uid;
  const [sessions, setSessions] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    if (!userid) return;

    const q = query(
      collection(db, "studySessions"),
      where("userid", "==", userid)
    );

    // ✅ Real-time listener
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setSessions(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribe();
  }, [userid]);

  const startOfWeek = dayjs().startOf("week");
  const totalTime = sessions
    .filter((s) => dayjs(s.date).isAfter(startOfWeek))
    .reduce((sum, s) => sum + Number(s.time), 0);

  const subjects = {};
  sessions.forEach((s) => {
    subjects[s.subject] = (subjects[s.subject] || 0) + Number(s.time);
  });
  const subjectData = Object.entries(subjects).map(([name, time]) => ({
    name,
    time,
  }));

  const streakData = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
    (day, i) => {
      const date = startOfWeek.add(i, "day").format("YYYY-MM-DD");
      const hours = sessions
        .filter((s) => s.date === date)
        .reduce((sum, s) => sum + Number(s.time), 0);
      return { day, hours };
    }
  );

  const COLORS = ["#4F46E5", "#06B6D4", "#F59E0B", "#10B981"];

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <Sidebar onToggle={setSidebarOpen} />
      <main
        className={`flex-1 p-8 transition-all duration-300 ${
          sidebarOpen ? "ml-64" : "ml-20"
        }`}
      >
        <h1 className="text-3xl font-bold text-gray-800 mb-6">
          📊 Study Dashboard
        </h1>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
            <h3 className="text-gray-600">Total Study Time (This Week)</h3>
            <p className="text-4xl font-bold text-blue-600">{totalTime} hrs</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
            <h3 className="text-gray-600">Subjects Studied</h3>
            <p className="text-4xl font-bold text-green-500">
              {Object.keys(subjects).length}
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition">
            <h3 className="text-gray-600">Longest Daily Streak</h3>
            <p className="text-4xl font-bold text-purple-500">
              {Math.max(...streakData.map((d) => d.hours)) || 0} hrs
            </p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">
              Study Time Per Subject
            </h2>
            <div className="h-64">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={subjectData}
                    dataKey="time"
                    nameKey="name"
                    outerRadius={100}
                    label
                  >
                    {subjectData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">
              Daily Study Streaks
            </h2>
            <div className="h-64">
              <ResponsiveContainer>
                <BarChart data={streakData}>
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="hours" fill="#4F46E5" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
