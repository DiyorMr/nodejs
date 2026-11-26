
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(express.json());

// Bosh sahifa
app.get("/", (req, res) => {
    res.send("Server ishlayapti!");
});

// Serverni ishga tushirish
async function startServer() {
    try {
        console.log("MongoDB ga ulanish boshlandi...");

        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB Atlas ga muvaffaqiyatli ulandi!");

        const PORT = process.env.PORT || 3000;

        const server = app.listen(PORT, "127.0.0.1", () => {
            console.log("================================");
            console.log("SERVER MUVAFFAQIYATLI ISHLADI!");
            console.log(`http://127.0.0.1:${PORT}`);
            console.log("================================");
        });

        server.on("error", (error) => {
            console.error("Server xatosi:", error.message);
        });

    } catch (error) {
        console.error("Ulanish xatosi:", error.message);
    }
}

startServer();
