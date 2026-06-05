const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

// note: if you do index or unique in both the cases mongodb will create the indexs just that with
// unique it will aslo add the validation

const userSchema = new mongoose.Schema(
  {
    user_id: {
      type: String,
      default: () => uuidv4(),
      index: true,
    },
    full_name: {
      type: String,
      required: true,
      index: true,
      default: '',
    },
    username: {
      type: String,
      required: true,
      unique: true,
      default: '',
    },
    email: {
      type: String,
      unique: true,
      required: true,
      lowercase: true,
      trim: true,
      validate: {
        validator: (eml) => {
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(eml);
        },
        message: "Invalid email format",
      },
    },
    password: {
      type: String,
      required: true,
    },
    is_admin: {
      type: Boolean,
      required: false,
      default: false,
    },
    refresh_token: {
      type: String
    }
  },
  { timestamps: true },
);

const UserModel = mongoose.model("users", userSchema);

module.exports = UserModel;
