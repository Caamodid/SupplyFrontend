// "use client";

// import { Bell } from "lucide-react";

// type Notification = {
//   id: number;
//   title: string;
//   time: string;
// };

// const notifications: Notification[] = [
//   { id: 1, title: "New comment", time: "21 days ago" },
//   { id: 2, title: "New comment", time: "21 days ago" },
//   { id: 3, title: "New comment", time: "21 days ago" },
// ];

// export default function NotificationsCard() {
//   return (
//     <div className="bg-white rounded-xl border border-gray-200 p-4 h-full">
//       {/* Header */}
//       <div className="flex items-center justify-between mb-4">
//         <h3 className="text-lg font-semibold">Notifications</h3>
//         <Bell className="w-4 h-4 text-gray-400" />
//       </div>

//       {/* List */}
//       <ul className="space-y-4">
//         {notifications.map((item) => (
//           <li
//             key={item.id}
//             className="flex items-start justify-between text-sm"
//           >
//             <span className="text-gray-700">{item.title}</span>
//             <span className="text-gray-400">{item.time}</span>
//           </li>
//         ))}
//       </ul>

//       {/* Footer */}
//       <button className="mt-4 text-sm text-blue-600 hover:underline">
//         Show all
//       </button>
//     </div>
//   );
// }
