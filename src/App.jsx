import { useEffect, useState } from 'react'
import { BrowserRouter, Link, NavLink, Outlet, Route, Routes } from 'react-router-dom'
import './App.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DashboardLayout />}>
          <Route index element={<HomePage />} />
          <Route path="github" element={<GitHubFinder />} />
          <Route path="weather" element={<WeatherApp />} />
          <Route path="todo" element={<TodoApp />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

function DashboardLayout() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand">Mini Dashboard</Link>
        <nav className="nav-links">
          <NavLink to="/" end className="nav-link">Home</NavLink>
          <NavLink to="/github" className="nav-link">GitHub</NavLink>
          <NavLink to="/weather" className="nav-link">Weather</NavLink>
          <NavLink to="/todo" className="nav-link">Todo</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  )
}

function HomePage() {
  return (
    <section className="home">
      <div className="hero-card">
        <p className="eyebrow">Modern dashboard</p>
        <h1>Pick one app to start</h1>
        <p>Simple nested routes with three useful mini projects.</p>
      </div>
      <div className="button-grid">
        <Link to="/github" className="dash-card">
          <h2>GitHub Finder</h2>
          <p>Search GitHub users with live data.</p>
        </Link>
        <Link to="/weather" className="dash-card">
          <h2>Weather App</h2>
          <p>Check the weather for any city.</p>
        </Link>
        <Link to="/todo" className="dash-card">
          <h2>Todo App</h2>
          <p>Manage your daily tasks quickly.</p>
        </Link>
      </div>
    </section>
  )
}

function PageCard({ title, description, children }) {
  return (
    <section className="card">
      <h1>{title}</h1>
      <p className="card-text">{description}</p>
      {children}
    </section>
  )
}

function GitHubFinder() {
  const [username, setUsername] = useState('Muhammad-Dani-yal')
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchUser('Muhammad-Dani-yal')
  }, [])

  async function fetchUser(name) {
    if (!name.trim()) {
      setError('Please enter a GitHub username')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await fetch(`https://api.github.com/users/${name}`)
      if (!response.ok) throw new Error('User not found')
      setUser(await response.json())
    } catch (err) {
      setUser(null)
      setError(err.message || 'Unable to fetch GitHub user')
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageCard title="GitHub Finder" description="Search a GitHub profile and view key details.">
      <form className="search-form" onSubmit={(event) => {
        event.preventDefault()
        fetchUser(username)
      }}>
        <input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Enter username" />
        <button type="submit">Search</button>
      </form>
      {loading && <p className="status">Loading...</p>}
      {error && <p className="status error">{error}</p>}
      {user && (
        <div className="result-card">
          <img src={user.avatar_url} alt={user.login} />
          <div>
            <h2>{user.name || user.login}</h2>
            <p>{user.bio || 'No bio available'}</p>
            <p><strong>Followers:</strong> {user.followers}</p>
            <p><strong>Repos:</strong> {user.public_repos}</p>
            <a href={user.html_url} target="_blank" rel="noreferrer">Open profile</a>
          </div>
        </div>
      )}
    </PageCard>
  )
}

function WeatherApp() {
  const [city, setCity] = useState('Pakistan')
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchWeather('Pakistan')
  }, [])

  async function fetchWeather(cityName) {
    if (!cityName.trim()) {
      setError('Please enter a city name')
      return
    }

    setLoading(true)
    setError('')

    try {
      const geoResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`)
      const geoData = await geoResponse.json()
      if (!geoData.results?.length) throw new Error('City not found')

      const result = geoData.results[0]
      const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${result.latitude}&longitude=${result.longitude}&current=temperature_2m,weathercode&timezone=auto`)
      const weatherData = await weatherResponse.json()

      setWeather({
        city: `${result.name}, ${result.country}`,
        temperature: weatherData.current?.temperature_2m,
        code: weatherData.current?.weathercode,
      })
    } catch (err) {
      setWeather(null)
      setError(err.message || 'Unable to fetch weather')
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageCard title="Weather App" description="Get the current weather for a city.">
      <form className="search-form" onSubmit={(event) => {
        event.preventDefault()
        fetchWeather(city)
      }}>
        <input value={city} onChange={(event) => setCity(event.target.value)} placeholder="Search city" />
        <button type="submit">Check</button>
      </form>
      {loading && <p className="status">Loading...</p>}
      {error && <p className="status error">{error}</p>}
      {weather && (
        <div className="weather-card">
          <h2>{weather.city}</h2>
          <p className="temp">{weather.temperature}°C</p>
          <p>{getWeatherLabel(weather.code)}</p>
        </div>
      )}
    </PageCard>
  )
}

function TodoApp() {
  const [tasks, setTasks] = useState([
    { id: 1, text: 'Finish the dashboard', done: true },
    { id: 2, text: 'Test the apps', done: false },
  ])
  const [taskInput, setTaskInput] = useState('')

  function addTask(event) {
    event.preventDefault()
    const text = taskInput.trim()
    if (!text) return

    setTasks((current) => [...current, { id: Date.now(), text, done: false }])
    setTaskInput('')
  }

  return (
    <PageCard title="Todo App" description="Add, complete, and remove your tasks.">
      <form className="search-form" onSubmit={addTask}>
        <input value={taskInput} onChange={(event) => setTaskInput(event.target.value)} placeholder="Add a task" />
        <button type="submit">Add</button>
      </form>
      <ul className="todo-list">
        {tasks.map((task) => (
          <li key={task.id} className={`todo-item ${task.done ? 'done' : ''}`}>
            <label>
              <input type="checkbox" checked={task.done} onChange={() => setTasks((current) => current.map((item) => item.id === task.id ? { ...item, done: !item.done } : item))} />
              <span>{task.text}</span>
            </label>
            <button type="button" onClick={() => setTasks((current) => current.filter((item) => item.id !== task.id))}>Remove</button>
          </li>
        ))}
      </ul>
    </PageCard>
  )
}

function getWeatherLabel(code) {
  const labels = {
    0: 'Clear sky',
    1: 'Mostly clear',
    2: 'Partly cloudy',
    3: 'Cloudy',
    45: 'Fog',
    48: 'Rime fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    71: 'Slight snow',
    73: 'Moderate snow',
    75: 'Heavy snow',
    95: 'Thunderstorm',
    96: 'Thunderstorm with hail',
    99: 'Heavy hail',
  }

  return labels[code] || 'Weather available'
}

export default App
