import { useState, useRef } from 'react';

const sentence = 'wowww, this is a typewriter effect demo!';

function App() {
  const [text, setText] = useState('');
  const timerRef = useRef<number | null>(null);

  const handleStart = () => {
    // Clear any existing interval to prevent multiple timers
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
    }
    let index = 0;
    setText('');
    timerRef.current = setInterval(() => {
      const char = sentence[index];
      setText((prev) => prev + char);
      index++;
      if (index >= sentence.length) {
        clearInterval(timerRef.current!);
        timerRef.current = null;
      }
    }, 100);
  };

  return (
    <div>
      <h1>Typewriter demo</h1>
      <button onClick={handleStart}>Click me</button>
      <p>{text}</p>
    </div>
  );
}

export default App;
