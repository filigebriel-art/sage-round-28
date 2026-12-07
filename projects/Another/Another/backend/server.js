import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config()

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true

}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))


app.get('/api/health',(req,res)=>{
    res.json({status: "ok", message: 'Backend is running'})
})

app.get('/api/users',(req,res)=> {
    res.json([
        {id: 1, name: 'John Doe', email: 'john.doe@example.com'},
        {id: 2, name: 'Jane Smith', email: 'jane.smith@example.com'},
        {id: 3, name: 'Alice Johnson', email: 'alice.johnson@example.com'}
    ])
})

app.post('/api/users',(req,res)=>{
    const { name, email } = req.body;

    if (!name || !email) {
        return res.status(400).json({ error: 'Name and email are required'})}


const newUser = {
    id: Date.now(),
    name,
    email,
    createdAt: new Date().toISOString()
}

res.status(201).json(newUser)
})



//error handling



app.use((err,req,res,next)=>{
    console.error(err.stack)
    res.status(500).json({error: 'Something went wrong!'})
})

app.listen(PORT,()=> {
    console.log(`🚀  Backend server running on http://localhost:${PORT}`)
    console.log(`📡 API available at http://localhost:${PORT}/api/users `)
})
