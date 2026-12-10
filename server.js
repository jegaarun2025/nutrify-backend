// const app=require('./app');
// const connectdb = require('./config/db')
// require('dotenv').config();

// const  startServer=()=>{
//     connectdb();
//     app.listen(process.env.port,()=>{
//     console.log(`Server is Running on port ${process.env.port}`);
// })
// }

// startServer()

require('dotenv').config();

const app = require('./app');
const connectdb = require('./config/db');

const startServer = async () => {
    try {
        await connectdb();

        const PORT = process.env.PORT || 3000;

        app.listen(PORT, '0.0.0.0', () => {
            console.log(`Server running on port ${PORT}`);
        });
    }
    catch (err) {
        console.log("Server failed:", err);
        process.exit(1);
    }
};

startServer();