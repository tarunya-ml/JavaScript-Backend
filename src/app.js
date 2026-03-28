const express = require("express");
const connectDB = require("./config/db");
const userRoutes = require("./routes/user.routes");
const cookieParser = require("cookie-parser");

const app = express();
app.use(express.json());  // middleware 
app.use("/api", userRoutes); // middleware
// app.use(express.urlencoded({ extended: true }));
app.use(cookieParser()); // middleware

async function startServer() {
    try {
        await connectDB();
        app.listen(3000, () => {
            console.log("Server is running on port 3000!");
        });
    } catch (err) {
        console.error("Failed to start:", err);
        process.exit(1);
    }
}

module.exports = startServer;