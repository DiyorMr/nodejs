
import express from "express"; // Express kutubxonasini chaqiramiz
import nodemailer from "nodemailer"; // Email yuborish uchun
import dotenv from "dotenv"; // .env faylini o'qish uchun
import cors from "cors"; // Frontend bilan bog'lanish uchun

dotenv.config(); // .env ma'lumotlarini yuklaymiz

const app = express(); // Express server yaratamiz

// Middleware
app.use(cors()); // Boshqa portlardan so'rov kelishiga ruxsat
app.use(express.json()); // JSON ma'lumotlarni o'qish

// PORT
const PORT = process.env.PORT || 3000; // Server portini belgilaymiz

// Gmail sozlamalari
const transporter = nodemailer.createTransport({
    service: "gmail", // Gmail xizmatidan foydalanamiz
    auth: {
        user: process.env.EMAIL_USER, // Yuboruvchi Gmail
        pass: process.env.EMAIL_PASS  // Gmail App Password
    }
});

// Email HTML ichida xavfsiz chiqarish
function escapeHTML(value) {
    // HTML belgilarini xavfsiz ko'rinishga o'tkazamiz
    return String(value).replace(/[&<>"']/g, (char) => {
        const entities = {
            "&": "&amp;", // & belgisini almashtirish
            "<": "&lt;",  // < belgisini almashtirish
            ">": "&gt;",  // > belgisini almashtirish
            '"': "&quot;", // Qo'shtirnoqni almashtirish
            "'": "&#39;"  // Bitta tirnoqni almashtirish
        };

        return entities[char]; // Almashtirilgan belgini qaytaramiz
    });
}

// Asosiy route
app.get("/", (req, res) => {
    // Brauzerga API ishlayotganini bildiramiz
    res.json({
        message: "Contact API ishlayapti!"
    });
});

// Contact API
app.post("/contact", async (req, res) => {
    try {
        // Frontenddan kelgan ma'lumotlarni olamiz
        const { name, email, message } = req.body;

        // 1. Majburiy maydonlarni tekshirish
        if (!name || !email || !message) {
            return res.status(400).json({
                success: false,
                message: "Barcha maydonlarni to'ldiring!"
            });
        }

        // 2. Ismni tekshirish
        if (typeof name !== "string" || name.trim().length < 2) {
            return res.status(400).json({
                success: false,
                message: "Ism kamida 2 ta belgidan iborat bo'lsin!"
            });
        }

        // 3. Email formatini tekshirish
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            typeof email !== "string" ||
            !emailRegex.test(email.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Email manzil noto'g'ri!"
            });
        }

        // 4. Xabar uzunligini tekshirish
        if (
            typeof message !== "string" ||
            message.trim().length < 10
        ) {
            return res.status(400).json({
                success: false,
                message: "Xabar kamida 10 ta belgidan iborat bo'lsin!"
            });
        }

        // 5. Email yuborish
        const mailOptions = {
            from: process.env.EMAIL_USER, // Kim yuboryapti
            to: process.env.TEACHER_EMAIL, // Kimga yuboriladi
            replyTo: email.trim(), // Javob yuboriladigan email
            subject: `Yangi xabar: ${name.trim()}`, // Email mavzusi

            text: `
Ism: ${name}
Email: ${email}

Xabar:
${message}
            `, // Oddiy matn ko'rinishidagi email

            html: `
                <h2>Yangi Contact xabari</h2>

                <p>
                    <b>Ism:</b>
                    ${escapeHTML(name.trim())}
                </p>

                <p>
                    <b>Email:</b>
                    ${escapeHTML(email.trim())}
                </p>

                <p>
                    <b>Xabar:</b>
                </p>

                <p>
                    ${escapeHTML(message.trim()).replace(/\n/g, "<br>")}
                </p>
            ` // Chiroyli HTML ko'rinishidagi email
        };

        // Emailni yuboramiz va natijasini kutamiz
        await transporter.sendMail(mailOptions);

        // 6. Muvaffaqiyatli javob
        return res.status(200).json({
            success: true,
            message: "Xabar yuborildi!"
        });

    } catch (error) {
        // Xatolikni terminalda ko'rsatamiz
        console.error("Email yuborishda xatolik:", error);

        // Foydalanuvchiga xatolik haqida javob
        return res.status(500).json({
            success: false,
            message: "Xabar yuborilmadi!"
        });
    }
});

// Serverni ishga tushirish
app.listen(PORT, () => {
    // Server ishga tushganini terminalga chiqaramiz
    console.log(`Server http://localhost:${PORT} da ishlayapti`);
});
