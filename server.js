// server.js
require("dotenv").config();
const express = require("express");
const multer = require("multer");
const cors = require("cors");
const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const path = require("path");

const app = express();
// Render sẽ tự cấp PORT, nếu không có thì dùng 3000
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.static("public")); // Để chạy frontend cùng backend nếu cần

// 1. Cấu hình Cloudinary (Lấy từ biến môi trường để bảo mật)
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET,
});

// 2. Cấu hình nơi lưu trữ là Cloudinary
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "upload-master", // Tên thư mục trên Cloudinary
    resource_type: "auto", // Tự động nhận diện ảnh/video/audio
    allowed_formats: ["jpg", "png", "jpeg", "gif", "mp4", "mp3", "avi"],
  },
});

const upload = multer({ storage: storage });

// 3. API Upload
app.post("/upload", upload.single("myFile"), (req, res) => {
  if (!req.file) {
    return res
      .status(400)
      .json({ success: false, message: "Chưa chọn file hoặc lỗi định dạng!" });
  }

  // Cloudinary trả về đường dẫn file trong req.file.path
  res.json({
    success: true,
    fileName: req.file.filename,
    originalName: req.file.originalname,
    mimetype: req.file.mimetype,
    url: req.file.path, // Đây là link vĩnh viễn từ Cloudinary
  });
});

// Route trang chủ
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server đang chạy tại port ${PORT}`);
});
