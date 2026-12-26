

const express = require("express");
const dotenv = require("dotenv");
const path = require("path");
const cors = require("cors");
const mongoose = require("mongoose");

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

app.use(express.json());

// app.use(
//   cors({
//     origin: process.env.CLIENT_URL || "http://localhost:5173",
//     methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
//     allowedHeaders: ["Content-Type", "Authorization"],
//   })
// );


app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://kaleidoscopic-sunburst-363d79.netlify.app/login",
      /^https:\/\/[a-z0-9-]+--kaleidoscopic-sunburst-363d79\.netlify\.app$/,
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.get("/", (req, res) => {
  res.send("Welcome to the Visitor Pass Management System");
});


const userAuthRoute = require("./routes/userAuthRoute");
app.use("/api/user", userAuthRoute);


const userRoute = require("./routes/userRoute");
app.use("/api/user", userRoute);
app.use("/api/users", userRoute);


const visitorRoutes = require("./routes/visitorRoutes");
app.use("/api/visitors", visitorRoutes);


app.use("/uploads", express.static(path.join(__dirname, "uploads")));


const appointmentRoutes = require("./routes/appointmentRoutes");
app.use("/api/appointments", appointmentRoutes);


const passRoutes = require("./routes/passRoutes");
app.use("/api/passes", passRoutes);


const checkRoutes = require("./routes/checkRoutes");
app.use("/api/check", checkRoutes);


mongoose
  .connect(process.env.MONGODB_URI, {
    dbName: "Visitor-Pass-Management",
  })
  .then(() => {
    console.log("Connected to MongoDB");

    app.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });
  })
  .catch((err) => {
    console.error("Error connecting to MongoDB:", err);
  });

