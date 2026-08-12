import { useMutation } from "@tanstack/react-query";
import { useState } from "react";

function NewPost() {

    const[input, setinput] = useState('')

    const mutation = useMutation({
        mutationFn: (newPost: { input: string }) => fetch('https://jsonplaceholder.typicode.com/posts', {
            method: 'POST',
            body: JSON.stringify(newPost),
            headers: {'Content-Type': 'application/json',},
        }).then(res => res.json())
    })

    return (
        <div>
            <h2>New Post</h2>
            <input 
            type="text" 
            placeholder="Enter Title" 
            value = {input}
            onChange={(e) => setinput(e.target.value)}/>
            <button onClick={() => mutation.mutate({input})}>Submit</button>
            {mutation.isSuccess && <p>发送成功！</p>}
            {mutation.isError && <p>发送失败！</p>}
            {mutation.isPending && <p>发送中...</p>}
        </div>
    )
}

export default NewPost