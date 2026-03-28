const mongoose=require("mongoose");

async function connecDB() {
    try {
        // await mongoose.connect(process.env.MONGO_URI);
        await mongoose.connect(process.env.DBConnectionURI);

        console.log("Connected to Database successfully!");
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        throw error;
    }
}

module.exports=connecDB;
