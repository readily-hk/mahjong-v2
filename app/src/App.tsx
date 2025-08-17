import { useState } from 'react'

import Mahjong from './pages/Mahjong'

function App() {
  const [count, setCount] = useState(0)

  return (
    <Mahjong />
  )
}

export default App
