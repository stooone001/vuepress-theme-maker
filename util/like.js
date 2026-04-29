const STORAGE_KEY = 'vuepress_theme_maker_likes'
const STATS_KEY = 'vuepress_theme_maker_stats'

function getLikesData() {
  try {
    const data = window.localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : {}
  } catch (e) {
    return {}
  }
}

function saveLikesData(data) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (e) {
    console.error('Failed to save likes data:', e)
  }
}

function getStatsData() {
  try {
    const data = window.localStorage.getItem(STATS_KEY)
    return data ? JSON.parse(data) : { daily: [], weekly: [], monthly: [] }
  } catch (e) {
    return { daily: [], weekly: [], monthly: [] }
  }
}

function saveStatsData(data) {
  try {
    window.localStorage.setItem(STATS_KEY, JSON.stringify(data))
  } catch (e) {
    console.error('Failed to save stats data:', e)
  }
}

export function getLikeCount(path) {
  const data = getLikesData()
  return data[path] || 0
}

export function addLike(path) {
  const data = getLikesData()
  const currentCount = data[path] || 0
  data[path] = currentCount + 1
  saveLikesData(data)
  
  const stats = getStatsData()
  const today = new Date().toISOString().split('T')[0]
  
  let dailyEntry = stats.daily.find(d => d.date === today)
  if (!dailyEntry) {
    dailyEntry = { date: today, likes: 0, views: 0 }
    stats.daily.push(dailyEntry)
  }
  dailyEntry.likes++
  
  if (stats.daily.length > 30) {
    stats.daily = stats.daily.slice(-30)
  }
  
  saveStatsData(stats)
  
  return data[path]
}

export function getAllLikes() {
  return getLikesData()
}

export function getStatistics() {
  return getStatsData()
}

export function recordView(path) {
  const stats = getStatsData()
  const today = new Date().toISOString().split('T')[0]
  
  let dailyEntry = stats.daily.find(d => d.date === today)
  if (!dailyEntry) {
    dailyEntry = { date: today, likes: 0, views: 0 }
    stats.daily.push(dailyEntry)
  }
  dailyEntry.views++
  
  saveStatsData(stats)
}

export function getLikeLevel(count) {
  if (count >= 100) return 5
  if (count >= 50) return 4
  if (count >= 20) return 3
  if (count >= 10) return 2
  if (count >= 5) return 1
  return 0
}
