const mongoose = require("mongoose");

mongoose
  .connect(process.env.DB)
  .then(() => console.log("DB connected successfully."))
  .catch((err) => console.log("Some Error occure", err));
