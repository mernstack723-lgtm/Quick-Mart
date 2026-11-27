// const mongoose = require('mongoose')

import mongoose from "mongoose"

const connectDb = async () => {
    try{
        await mongoose.connect(process.env.MONGODB)
        console.log('Database connected')
    }
    catch(err){
        console.log("Error connecting db:", err)
    }
}
// module.exports = connectDb

export default connectDb;

// mongodb+srv://<db_username>:c0eaPqPj9ZTTbH6O@cluster0.hvg54sd.mongodb.net/