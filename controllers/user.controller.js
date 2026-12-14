const User = require("./models/user.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cloudinary = require("../config/cloudinary");
const transporter = require("../config/nodemailer");


const registerUser = async (req, res) => {
    const { name, email, password } = req.body;


    if (!name || !email || !password) {
    return res.status(400).json({
        success: false,
        message: "All fields are required"
    });
}


const existingUser = await User.findOne({ email });

if (existingUser) {
    return res.status(400).json({
        success: false,
        message: "User already exists"
    });
}

const hashedPassword = await bcrypt.hash(password, 10);

const user = await User.create({
    name,
    email,
    password: hashedPassword
});

return res.status(201).json({
    success: true,
    message: "User registered successfully",
      data: {
        _id: user._id,
        name: user.name,
        email: user.email
    }
});
}



const loginUser = async (req, res) => {
const { email, password } = req.body;

if (!email || !password) {
    return res.status(400).json({
        success: false,
        message: "Email and Password are required"
    });
}
const user = await User.findOne({ email });

if (!user) {
    return res.status(400).json({
        success: false,
        message: "Invalid email or password"
    });
}

const isMatch = await bcrypt.compare(password, user.password);
if (!isMatch) {
    return res.status(400).json({
        success: false,
        message: "Invalid email or password"
    });
}
const token = jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
);

res.cookie("token", token, {
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000
});

return res.status(200).json({
    success: true,
    message: "Login successful",
    
});

}


const getProfile = async (req, res) => {

    const user = await User.findById(req.user.id).select("-password");

    return res.status(200).json({
        success: true,
        user
    });

}


const logoutUser = async (req, res) => {
  res.clearCookie("token");
  return res.status(200).json({
    success: true,
    message: "Logout successful"
});
}


const uploadProfilePhoto = async (req, res) => {
if (!req.file) {
    return res.status(400).json({
        success: false,
        message: "Please upload a file"
    });
}
const result = await cloudinary.uploader.upload(req.file.path, {
    folder: "profile_photos",
});
console.log(req.user);
console.log(req.user.id);

await User.findByIdAndUpdate(
    req.user.id,
    {
        profileImage: result.secure_url,
        profileImagePublicId: result.public_id
    }
);

return res.status(200).json({
    success: true,
    message: "Image uploaded successfully",
    imageUrl: result.secure_url
});

// return res.status(200).json({
//     success: true,
//     message: "Image uploaded successfully",
//     imageUrl: result.secure_url,
// });

// return res.status(200).json({
//     success: true,
//     message: "File uploaded successfully",
//     file: req.file
// });
};




const updateProfile = async (req, res) => {
    try {

        const { name, email } = req.body;

        // Validation
        if (!name && !email) {
            return res.status(400).json({
                success: false,
                message: "Please provide name or email"
            });
        }

        // Logged in user
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Update fields
        if (name) {
            user.name = name;
        }

        if (email) {
            user.email = email;
        }

        // Save changes
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


const changePassword = async (req, res) => {
    try {
     const { oldPassword, newPassword } = req.body;
     if (!oldPassword || !newPassword) {
    return res.status(400).json({
        success: false,
        message: "Please provide old password and new password"
    });
}
const user = await User.findById(req.user.id);

if (!user) {
    return res.status(404).json({
        success: false,
        message: "User not found"
    });
}

const isMatch = await bcrypt.compare(oldPassword, user.password);

if (!isMatch) {
    return res.status(400).json({
        success: false,
        message: "Old password is incorrect"
    });
}
const hashedPassword = await bcrypt.hash(newPassword, 10);
user.password = hashedPassword;
await user.save();
return res.status(200).json({
    success: true,
    message: "Password changed successfully"
});
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });
        if (!user) {
    return res.status(404).json({
        success: false,
        message: "User not found"
    });
}

const otp = String(Math.floor(100000 + Math.random() * 900000));
const otpExpireAt = Date.now() + 5 * 60 * 1000;

user.otp = otp;
user.otpExpireAt = otpExpireAt;

await user.save();
await sendOTP(email, otp);
return res.status(200).json({
    success: true,
    message: "OTP sent successfully"
});

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};



const sendOTP = async (email, otp) => {

    await transporter.sendMail({

        from: process.env.EMAIL_USER,

        to: email,

        subject: "Verify Your Email",

        html: `
            <h2>Email Verification</h2>

            <p>Your OTP is</p>

            <h1>${otp}</h1>

            <p>This OTP is valid for 10 minutes.</p>
        `
    });

}

const verifyOTP = async (req, res) => {

    try {
        const { email, otp } = req.body;
        if(!email || !otp){

    return res.status(400).json({
        success:false,
        message:"Email and OTP are required"
    });

}
const user = await User.findOne({email});

if(!user){

    return res.status(404).json({
        success:false,
        message:"User not found"
    });

}

if(user.otp !== otp){

    return res.status(400).json({
        success:false,
        message:"Invalid OTP"
    });

}
if(Date.now() > user.otpExpireAt){

    return res.status(400).json({
        success:false,
        message:"OTP Expired"
    });

}
return res.status(200).json({

    success:true,

    message:"OTP verified successfully"

});

user.otp = "";

user.otpExpireAt = 0;

await user.save();

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message
        });

    }

}

const resetPassword = async (req, res) => {

    try {
             const { email,otp, newPassword } = req.body;
             if(!email || !otp || !newPassword){

    return res.status(400).json({
        success:false,
        message:"All fields are required"
    });

}

const user = await User.findOne({email});

if(!user){

    return res.status(404).json({
        success:false,
        message:"User not found"
    });

}

if(user.otp !== otp){

    return res.status(400).json({
        success:false,
        message:"Invalid OTP"
    });

}

if(Date.now() > user.otpExpireAt){

    return res.status(400).json({
        success:false,
        message:"OTP Expired"
    });

}
const hashedPassword = await bcrypt.hash(newPassword,10);

user.password = hashedPassword;

user.otp = "";
user.otpExpireAt = 0;
await user.save();

return res.status(200).json({

    success:true,

    message:"Password reset successfully"

});
    } catch (error) {

        return res.status(500).json({
            success: false,
            message: error.message
        });

    }

}



const deleteProfilePhoto = async (req, res) => {
    try {

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (!user.profileImagePublicId) {
            return res.status(400).json({
                success: false,
                message: "No profile photo found"
            });
        }

        await cloudinary.uploader.destroy(
            user.profileImagePublicId
        );

        user.profileImage = "";
        user.profileImagePublicId = "";

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Profile photo deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};





module.exports = {
    registerUser,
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
};
