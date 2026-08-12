import './App.css'
import { useEffect, useState } from 'react'

type Todo = {
    id: number
    text: string
    completed: boolean
}

function App() {

  const [todos, setTodos] = useState<Todo[]>(() => {
    const saved = localStorage.getItem("todos")
    return saved ? JSON.parse(saved) : []
  })
  const [input, setInput] = useState("")
  
  // add a todo
  async function handleAdd() {
    if (!input.trim()) return

    const response = await fetch ("https://jsonplaceholder.typicode.com/todos", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        title: input.trim(),
        completed: false
      })
    })

    const data = await response.json()

    console.log(data)

    setTodos([...todos, { id: data.id, text: input.trim(), completed: false }])
    setInput("")
  }

  async function handleDelete(i: number) {
    await fetch(`https://jsonplaceholder.typicode.com/todos/${todos[i].id}`, {
      method: "DELETE",
      headers: {"Content-Type": "application/json"}
    })
    setTodos(todos.filter((_todo, todoIndex) => todoIndex !== i))
  }

  async function handleComplete(i: number) {
    await fetch(`https://jsonplaceholder.typicode.com/todos/${todos[i].id}`, {
      method: "PUT",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        completed: !todos[i].completed
      })
    })


    setTodos(todos.map((todo, index) => {
      if (index === i) {
        return {...todo, completed: !todo.completed}
      }
      return todo
    }))

  }

  useEffect(() => {localStorage.setItem("todos", JSON.stringify(todos))}, [todos]) 

  
  
  return (
    <div className = "container">
      <h1>To do list</h1>

      <input className="addbar" value ={input} onChange={(e) => setInput(e.target.value)}/> 
      <button onClick={handleAdd}>Add</button>

      <ul className = "ul">
        {todos.map((todo, index) => (

        <li className="li"  
          key={index}
          onClick={() => handleComplete(index)}
          style={{ textDecoration: todo.completed ? "line-through" : "none" }}
        > {todo.text}
          
          <button onClick={(e) => {e.stopPropagation(); handleDelete(index)}}>删除</button>
         
        </li>
      ))}
        
      </ul>

    </div>
  )

}

export default App