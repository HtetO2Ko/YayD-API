import mongoose, { Mongoose } from 'mongoose';

const connectDB = async (dbUrl: string) => {
    try {
        await mongoose.connect(dbUrl).then((data: Mongoose) => {
            console.log(`Database connected with ${data.connection.host}`);
        });
    } catch (error) {
        if (error instanceof Error) {
            console.log(error.message);
            setTimeout(() => connectDB(dbUrl), 5000);
        }
    }
};

export default connectDB;
