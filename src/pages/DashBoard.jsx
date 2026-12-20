
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import Navbar from "../components/layout/Navbar";
import "./Dashboard.css";

export default function Dashboard() {
  const { user } = useAuth();

  const role = user?.role;

  const dashboards = {
    admin: {
      title: "Admin Dashboard",
      description: "Manage your organization and visitor activities.",
      cards: [
        {
          title: "Manage Users",
          description: "View organization users.",
          icon: "👥",
          link: "/admin/users",
          color: "blue",
        },
        {
          title: "Invite Visitor",
          description: "Create a visitor invitation.",
          icon: "📨",
          link: "/appointments/invite",
          color: "purple",
        },
        {
          title: "Pending Approvals",
          description: "Review pending appointments.",
          icon: "📋",
          link: "/appointments/pending",
          color: "orange",
        },
      ],
    },

    security: {
      title: "Security Dashboard",
      description: "Manage visitor entry and registration.",
      cards: [
        {
          title: "Invite Visitor",
          description: "Create a new visitor invitation.",
          icon: "📨",
          link: "/appointments/invite",
          color: "blue",
        },
        {
          title: "Visitor Records",
          description: "View registered visitors.",
          icon: "👥",
          link: "/security/visitors",
          color: "purple",
        },
      ],
    },

    host: {
      title: "Host Dashboard",
      description: "Manage your visitor invitations.",
      cards: [
        {
          title: "My Invitations",
          description: "View your invitations.",
          icon: "📨",
          link: "/appointments/my-invitations",
          color: "blue",
        },
        {
          title: "Pending Approvals",
          description: "Review visitor requests.",
          icon: "📋",
          link: "/appointments/pending",
          color: "orange",
        },
        {
          title: "Invite Visitor",
          description: "Invite someone to visit you.",
          icon: "👤",
          link: "/appointments/invite",
          color: "purple",
        },
      ],
    },

    visitor: {
      title: "Visitor Dashboard",
      description: "Welcome to your VisitFlow workspace.",
      cards: [
        {
          title: "Register as Visitor",
          description: "Fill in your details to register for a visitor pass.",
          icon: "📝",
          link: "/visitor/register",
          color: "blue",
        },
      ],
    },
  };

  const dashboard = dashboards[role];

  if (!dashboard) {
    return <p>Unable to load dashboard.</p>;
  }

  return (
    <>
      <Navbar />

      <main className="dashboard-container">

        <section className="dashboard-welcome">
          <div>
            <span className="dashboard-label">
              VISITFLOW WORKSPACE
            </span>

            <h1>{dashboard.title}</h1>

            <p>
              Welcome, <strong>{user?.name}</strong>!
              {" "}{dashboard.description}
            </p>
          </div>

          <div className="welcome-avatar">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
        </section>

        <section className="dashboard-user-info">
          <div>
            <span>Organization</span>
            <h3>{user?.organization}</h3>
          </div>

          <div>
            <span>Account Role</span>
            <h3 className="text-capitalize">{role}</h3>
          </div>

          <div>
            <span>Account Status</span>
            <h3 className="active-status">Active</h3>
          </div>
        </section>

        <section className="dashboard-section">
          <h2>Quick Actions</h2>
          <p>Choose an option to continue.</p>

          <div className="dashboard-grid">
            {dashboard.cards.map((card) => (
              <Link
                to={card.link}
                className="dashboard-card"
                key={card.title}
              >
                <div className={`dashboard-card-icon ${card.color}`}>
                  {card.icon}
                </div>

                <h3>{card.title}</h3>

                <p>{card.description}</p>

                <span className="dashboard-card-link">
                  Open page →
                </span>
              </Link>
            ))}
          </div>
        </section>

      </main>
    </>
  );
}
