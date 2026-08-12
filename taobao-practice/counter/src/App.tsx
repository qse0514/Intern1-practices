import './App.css'
import { useState, useEffect } from 'react'

const nums: number[] = [1, 2, 3, 4, 5] 
const nums2 = nums.map((num, index) => (num * 2 + index))
console.log(nums2)


function App(){
  const [count, setCount] = useState(() => {
    const saved = localStorage.getItem('count');
    return saved !== null ? Number(saved) : 0;
  });

  useEffect(() => {
    localStorage.setItem('count', String(count));
  }, [count]);

  function handleClick() {
    setCount(count + 1);
  }

  function reset() {
    setCount(0);
  }

  return (
    <div>
      <button onClick={handleClick}>+1</button>
      <div>{count}</div>
      <button onClick={reset}>Reset</button>
    </div>
  )
}

export default App




