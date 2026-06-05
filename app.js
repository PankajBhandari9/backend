require("dotenv").config();
require("./db/conn");

const express = require("express");
const app = express();
const cors = require("cors");
const authRouter = require("./routes/auth-routes");
const expenseRouter = require("./routes/expense-routes");

app.use(express.json());
app.use(cors());

const { errorMiddleware } = require("./middleware/error-middleware");
// const authMiddleware = require("./middleware/auth-middleware");

const PORT = process.env.PORT || 9090;

app.use("/auth", authRouter);

app.use("/expenses", expenseRouter);

// app.get("/", authMiddleware, (req, res)=>{
//     const user = req.user;
//     res.send(user)
// })

app.use(errorMiddleware);

app.listen(PORT, () => {
  console.log(`PORT is running on the ${PORT}`);
});
