const multer = require("multer");

// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     let folder = "uploads/";

//     if (file.fieldname === "pan_upload") {
//       folder += "pan/";
//     } else if (file.fieldname === "aadhar_upload") {
//       folder += "aadhar/";
//     }

//     if (!fs.existsSync(folder)) {
//       fs.mkdirSync(folder, { recursive: true });
//     }

//     cb(null, folder);
//   },

//   filename: (req, file, cb) => {
//     const uniqueName =
//       Date.now() + "-" + Math.round(Math.random() * 1e9);
//     cb(null, uniqueName + path.extname(file.originalname));
//   }
// });

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  // Accept all file types
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 } // 2MB
});

module.exports = upload;
