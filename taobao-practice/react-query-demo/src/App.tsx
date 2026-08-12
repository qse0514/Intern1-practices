import './App.css'
import NewPost from './NewPost.tsx'
import {useQuery} from '@tanstack/react-query'

function App() {
  const {data, isLoading, error} = useQuery ({
    queryKey: ['posts'],
    queryFn: () => fetch("https://jsonplaceholder.typicode.com/posts").then(res => res.json())
  })

  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error</div>

  return (
    <div>
      <NewPost />
      <h1>React Query Demo</h1>
      <ul>
        {data.map((item: any) => (
          <li key={item.id}>{item.title}</li>
        ))}
      </ul>
    </div>
  )
}

export default App
