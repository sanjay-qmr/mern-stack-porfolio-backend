import mongoose from "mongoose";

const dbConnection = () => {
  // console.log(process.env.MONGO_URI);
  mongoose.connect(process.env.MONGO_URI, {
    dbName: "PortFolioMern"
  }).then(() => {
    console.log("Connected to database");
  }).catch((error) => {
    console.log(`Some error occured while connecting to Database: ${error}`);
  })
}

export default dbConnection;