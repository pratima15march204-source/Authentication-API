require("dotenv").config();

const express = require("express");  
const connectDB = require("./config/db");  
const userRoutes = require("./routes/user.route");   
const cookieParser = require("cookie-parser");                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use("/api/users", userRoutes);
connectDB();


app.get("/", (req, res) => {
    res.send("Authentication API is Running");
});

const PORT = process.env.PORT || 5000;



app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});