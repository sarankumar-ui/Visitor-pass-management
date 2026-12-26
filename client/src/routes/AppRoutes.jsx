
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";


import Login from "../pages/auth/Login";
import Signup from "../pages/auth/Signup";
import Unauthorized from "../pages/auth/Unauthorized";


import ProtectedRoute from "./ProtectedRoute";


import Dashboard from "../pages/DashBoard.jsx";


import VisitorRegistration from "../pages/visitors/VisitorRegistration";
import MyPass from "../pages/visitors/MyPass";


import InviteVisitor from "../pages/appointments/InviteVisitor";
import MyInvitations from "../pages/appointments/MyInvitations";
import PendingApprovals from "../pages/appointments/PendingApprovals";
import AppointmentDetails from "../pages/appointments/AppointmentDetails";


import QRScanner from "../pages/security/QRScanner";
import CheckLogs from "../pages/security/CheckLogs";
import VisitorList from "../pages/security/VisitorList";


import UserManagement from "../pages/admin/UserManagement";

import IssuePass from "../pages/security/IssuePass";
import RequestAppointment from "../pages/visitors/RequestAppointment";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>

        

        <Route path="/login" element={<Login />} />

        <Route path="/signup" element={<Signup />} />

        <Route
          path="/unauthorized"
          element={<Unauthorized />}
        />


        

        <Route element={<ProtectedRoute />}>

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />


          

          <Route
            element={
              <ProtectedRoute allowedRoles={["admin"]} />
            }
          >

            <Route
              path="/admin"
              element={<Dashboard />}
            />

            <Route
              path="/admin/users"
              element={<UserManagement />}
            />

          </Route>


          

          <Route
            element={
              <ProtectedRoute allowedRoles={["host"]} />
            }
          >

            <Route
              path="/host"
              element={<Dashboard />}
            />

            <Route
              path="/appointments/my-invitations"
              element={<MyInvitations />}
            />

          </Route>


          

          <Route
            element={
              <ProtectedRoute
                allowedRoles={["admin", "host", "security"]}
              />
            }
          >

            <Route
              path="/appointments/invite"
              element={<InviteVisitor />}
            />

          </Route>


          

          <Route
            element={
              <ProtectedRoute
                allowedRoles={["admin", "host"]}
              />
            }
          >

            <Route
              path="/appointments/pending"
              element={<PendingApprovals />}
            />

            <Route
              path="/appointments/:id"
              element={<AppointmentDetails />}
            />

          </Route>



         

          <Route
            element={
              <ProtectedRoute
                allowedRoles={["admin", "security"]}
              />
            }
          >
            <Route
              path="/security/issue-pass"
              element={<IssuePass />}
            />
          </Route>


          

          <Route
            element={
              <ProtectedRoute allowedRoles={["security"]} />
            }
          >

            <Route
              path="/security"
              element={<Dashboard />}
            />

            <Route
              path="/security/scanner"
              element={<QRScanner />}
            />

            <Route
              path="/security/logs"
              element={<CheckLogs />}
            />

            <Route
              path="/security/visitors"
              element={<VisitorRegistration />}
            />

            <Route
              path="/security/visitors/list"
              element={<VisitorList />}
            />

          </Route>


         

          <Route
            element={
              <ProtectedRoute allowedRoles={["visitor"]} />
            }
          >

            <Route
              path="/visitor"
              element={<Dashboard />}
            />

            <Route
              path="/visitor/register"
              element={<VisitorRegistration />}
            />

            <Route
              path="/visitor/pass"
              element={<MyPass />}
            />

            <Route
              path="/visitor/appointment"
              element={<RequestAppointment />}
            />

          </Route>

        </Route>


        

        <Route
          path="/"
          element={<Navigate to="/dashboard" replace />}
        />

        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}
