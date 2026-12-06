export interface MonitorHourBucket { hands: number; players: number; rooms: number }

export interface MonitorOverview {
  generatedAt: number
  fromMs: number
  liveRoomCount: number
  liveRooms: { id: string; name: string | null }[]
  today: { visitors: number; players: number; hands: number; avgHandMinutes: number | null; avgTurns: number | null }
  hourly: MonitorHourBucket[]   // همیشه ۲۴ عضو؛ عضو i یعنی بازه‌ی یک‌ساعته‌ی شروع‌شده از fromMs + i ساعت
}

export interface MonitorUserRow {
  id: number
  telegram_id: string | number | null
  first_name: string | null
  last_name: string | null
  username: string | null
  photo_url: string | null
  role: string
  active_room_id: string | null
  handsTotal: number
  hands7d: number
  lastPlayedAt: number | null
  claimsByTurn: number[]
  bluffsByTurn: number[]
}
export interface MonitorUsersResponse { rows: MonitorUserRow[]; total: number }

export interface MonitorUserDetail {
  hoursOfDay: number[]   // ۲۴ عضو، به وقت تهران
  recentHands: { roomId: string; endedAt: number; durationMinutes: number; turns: number; won: boolean; claims: number; bluffs: number }[]
}

export interface MonitorRoomActivity {
  roomId: string; name: string | null; hands: number; players: number; firstAt: number; lastAt: number; hours: number[]
}
export interface MonitorRoomsResponse {
  fromMs: number
  live: { id: string; name: string | null; status: string }[]
  activity: MonitorRoomActivity[]
}

export interface CloudflareBlock<DataType> { ok: boolean; error?: string; data?: DataType }
export interface MonitorServerResponse {
  now: number
  d1PingMs: number | null
  d1Error?: string
  tableCounts: Record<string, number>
  cloudflare: {
    configured: boolean
    workers?: CloudflareBlock<{ requests: number; errors: number; subrequests: number; cpuP50: number | null; cpuP99: number | null; byStatus: { status: string; requests: number }[] }>
    d1?: CloudflareBlock<{ readQueries: number; writeQueries: number; queryTimeP90Ms: number | null }>
    durableObjects?: CloudflareBlock<{ requests: number; cpuTime: number; storedBytes: number | null }>
  }
}