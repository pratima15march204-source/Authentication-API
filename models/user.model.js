const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

   name: {
    type: String,
    required : true,
    trim : true
   },

    profileImage: {
        type: String,
        default: ""
    },

    profileImagePublicId: {
    type: String,
    default: ""
},

otp: {
    type: String,
    default: ""
},

otpExpireAt: {
    type: Date,
    default: 0
},

   email:{
    type: String,
    required: true,
    trim: true,
     unique: true,
     lowercase: true
   },

   password:{
    type: String,
    required : true,
   
   },

   role: {
  type: String,
   enum: ["user", "admin"],
   default: "user"
   
    },

        isVerified: {
            type: Boolean,
            default: false
        },

        wishlist: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Product"
            }
        ],
         lastLogin: {
            type: Date,
            default: null
        }
    // fields
},
{
    timestamps: true
});

const User = mongoose.model("User", userSchema);

module.exports = User;