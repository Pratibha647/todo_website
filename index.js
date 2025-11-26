const express=require("express");
const app=express();
const jwt=require("jsonwebtoken");
const JWT_SECRET="pratibhalovesherself";

const users=[];

app.use(express.json());

app.post("/signup", (req,res)=>{
    const username=req.body.username;
    const password=req.body.password;

    users.push({
        username: username,
        password: password
    })

    res.json({
        message: "You are signed In!!!"
    })
});

app.post("/signin",(req,res)=>{
    const username=req.body.username;
    const password=req.body.password;

    const user=users.find((u)=>{
        if(u.username==username && u.password==password){
            return true;
        }else{
            return false;
        }
    })

    if(user){
        const token=jwt.sign({
            username: username
        }, JWT_SECRET);
        res.json({
            token:token
        })
    }else{
        res.status(403).send({
            message:"Invalid username and password"
        })
    }
})

const todos=[];

function getUserInfo(req,res,next){
    const token=req.headers.token;
    const decodeInfo=jwt.verify(token,JWT_SECRET);
    const username=decodeInfo.username;
    req.username=username;
    next();
}

app.post("/todos-post", getUserInfo, (req,res)=>{
    
    const todo=req.body.todo;
    todos.push({
        uid: Date.now(),
        username:req.username,
        todos:[todo]
    });
    res.json({
        message:"Your to-do is added in the list!"
    });
    console.log(todo);
})
app.get("/todos-get", getUserInfo, (req,res)=>{
    

    const userTodos=todos.filter((todoItem)=>{
        return todoItem.username === req.username;
    })
    res.json({
        todos: userTodos
    })
})

app.put("/todos-update/:uid", getUserInfo, (req,res)=>{
    const uid=req.params.uid;
    const newTodo=req.body.todo;
    const todoToUpdate=todos.find((item)=>{
        return item.uid == uid && item.username == req.username;
    })

    if(!todoToUpdate){
        res.status(404).json({
            message:"todo not found"
        })
        return;
    }
    todoToUpdate.todos[0]=newTodo;
    res.json({
        message:"Todo updated successfully"
    })
    console.log(todos);
})

app.delete("/todos-delete/:uid", getUserInfo, (req,res)=>{
    let uid=req.params.uid;
    todos=todos.filter((item)=>{
        if(item.uid==uid && item.username==req.username){
            return false;
        }else{
            return true;
        }
    });
    console.log("Todos after deletion:", todos); // Add this line
    
    res.json({
        message: "Todo deleted successfully"
    });
})
app.listen(3000);