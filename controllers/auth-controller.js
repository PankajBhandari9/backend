const UserModel = require("../models/user-model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { AppError } = require("../middleware/error-middleware");

const signup = async (req, res, next) => {
  const { full_name, username, email, password } = req.body;
  if (!full_name || !email || !password) {
    // return res.status(400).json({ message: "All Fields are Required." });
    return next(new AppError(400, "All Fields are Required."));
  }
  try {
    const userExists = await UserModel.findOne({
      // same same name i would have write like email as this is js feature
      $or: [{ email }, { username: username }],
    });

    if (!userExists) {
      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await new UserModel({
        full_name,
        username,
        email,
        password: hashedPassword,
      });
      await user.save();
      res.status(201).json({
        error: false,
        message: "User Created Successfully",
        user: { full_name, email, username },
      });
    } else {
      return next(new AppError(400, "Username or Email should be unique."));
    }
  } catch (error) {
    return next(
      new AppError(400, "Username or Password Invalid vvvv." + error),
    );
  }
};

const login = async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    next(new AppError(400, "All Fields are Required."));
  }
  try {
    const user = await UserModel.findOne({ email });
    if (user) {
      const isMatching = await bcrypt.compare(password, user.password);

      if (isMatching) {
        const payload = {
          username: user.username,
          user_id: user.user_id,
          email: user.email,
          is_admin: user.is_admin,
        };

        const token = jwt.sign(payload, process.env.SECRET_KEY, {
          expiresIn: "5m",
        });

        const refresh_token = jwt.sign(
          { user_id: user.user_id },
          process.env.REFRESH_SECRET_KEY,
          { expiresIn: "1d" },
        );

        user.refresh_token = refresh_token;
        await user.save();

        return res.status(200).json({
          message: "Login Successfully",
          token,
          refresh_token,
          user: payload,
          error: false,
        });
      } else {
        return next(
          new AppError(401, "Either Email or Password is incorrect."),
        );
      }
    } else {
      return next(new AppError(400, "Invalid User."));
    }
  } catch (err) {
    return next(new AppError(400, "Username or Password Invalid."));
  }
};

const getProfile = async (req, res, next) => {
  const user_id = req.user.user_id;
  try {
    const user = await UserModel.findOne({ user_id });
    const user_details = {
      full_name: user.full_name,
      username: user.username,
      email: user.email,
      user_id,
    };
    if (user) {
      return res
        .status(200)
        .json({ user_details, error: false, message: "User Profile Details" });
    } else {
      return next(new AppError(401, "Sorry Invalid User."));
    }
  } catch (error) {
    return next(new AppError(500, "Internal Server Error."));
  }
};

const refreshToken = async (req, res, next) => {
  const { refresh_token } = req.body;
  if (!refresh_token) {
    return next(new AppError(401, "Sorry no refresh token found."));
  }
  try {
    const verifiedToken = jwt.verify(
      refresh_token,
      process.env.REFRESH_SECRET_KEY,
    );

    const user = await UserModel.findOne({ user_id: verifiedToken.user_id });

    if (!user) {
      return next(new AppError(401, "Invalid User"));
    }

    const payload = {
      username: user.username,
      user_id: user.user_id,
      email: user.email,
      is_admin: user.is_admin,
    };

    const token = jwt.sign(payload, process.env.SECRET_KEY, {
      expiresIn: "5m",
    });

    return res.status(200).json({
      message: "Access Token Generated Successfully.",
      token,
      user: payload,
      error: false
    });
  } catch (error) {
    return next(new AppError(403, "Refresh Token invalid"));
  }
};

module.exports = {
  signup,
  login,
  getProfile,
  refreshToken
};
