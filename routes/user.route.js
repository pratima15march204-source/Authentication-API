const express = require("express");
const protect = require("../middlewares/auth.middleware");
const upload = require("../config/multer");

const router = express.Router();

const { registerUser,
    loginUser,
      getProfile,
       logoutUser,
        uploadProfilePhoto,
        updateProfile,
        changePassword,
        deleteProfilePhoto,
        verifyOTP,
         resetPassword,
         forgotPassword
 } = require("../controllers/user.controller");

 const {
    registerValidation,
    validate
} = require("../middlewares/auth.validation");

router.post("/register",  registerValidation, validate, registerUser);
router.post("/login", loginUser);
router.get("/profile", protect, getProfile);
router.post("/logout", protect, logoutUser);
router.post("/upload", protect, upload.single("photo"), uploadProfilePhoto);
 router.put("/profile", protect, updateProfile);
 router.put("/change-password", protect, changePassword);
 router.delete("/delete-profile-photo", protect, deleteProfilePhoto);
 router.post("/forgot-password", forgotPassword);
 router.post("/verify-otp", verifyOTP);
 router.put("/reset-password", resetPassword);

// router.put("/profile",(req,res)=>{ 
//   console.log("put route hit");
//   res.json({
//     success: true,
//     message: "route is working"
//   });
// });

module.exports = router;