// ============================================================
// MOCK DATA — 场馆、视频片段、下载订单
// ============================================================

/** 场馆类型 */
export interface VenueItem {
  id: number
  name: string
  type: string
  rating: number
  reviews: number
  distance: string
  address: string
  courts: number
  priceFrom: number
  priceTo: number
  tags: string[]
  color: string
  fav: boolean
}

/** 视频片段 */
export interface SegmentItem {
  id: number
  cameraId: string
  cameraName: string
  hour: number
  timeRange: string
  startMin: number
  endMin: number
}

/** 片段转码状态 */
export interface SegmentDetail {
  id: number
  cameraName: string
  courtName: string
  timeRange: string
  price: number
  transcodeStatus: number // 0=未转码 1=转码中 2=已完成 3=失败
}

/** 订单 */
export interface OrderItem {
  id: number
  orderNo: string
  status: number // 1=待支付 2=已支付 3=已关闭 4=已退款
  segmentCount: number
  totalAmount: number
  createTime: string
  payTime: string | null
  closeTime: string | null
  refundTime: string | null
  segments: SegmentDetail[]
}

// ============================================================
// 场馆分类
// ============================================================
export const VENUE_CATEGORIES = ['全部', '羽毛球', '篮球', '网球', '足球', '游泳', '健身']

export const VENUES: VenueItem[] = [
  { id: 1, name: '阳光运动馆', type: '羽毛球', rating: 4.8, reviews: 326, distance: '1.2km', address: '朝阳区建国路88号', courts: 12, priceFrom: 45, priceTo: 120, tags: ['24h录制', '空调', '停车免费'], color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', fav: false },
  { id: 2, name: '星空体育中心', type: '篮球', rating: 4.6, reviews: 198, distance: '2.5km', address: '海淀区中关村大街1号', courts: 6, priceFrom: 60, priceTo: 150, tags: ['木地板', '淋浴', '饮料机'], color: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', fav: false },
  { id: 3, name: '绿洲网球俱乐部', type: '网球', rating: 4.9, reviews: 512, distance: '3.8km', address: '朝阳区朝阳公园南路', courts: 8, priceFrom: 80, priceTo: 200, tags: ['室外', '夜景灯光', '教练'], color: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', fav: true },
  { id: 4, name: '极速足球场', type: '足球', rating: 4.4, reviews: 89, distance: '5.1km', address: '丰台区南四环西路', courts: 3, priceFrom: 300, priceTo: 800, tags: ['人工草', '11人制', '更衣室'], color: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', fav: false },
  { id: 5, name: '蓝鲸游泳馆', type: '游泳', rating: 4.7, reviews: 245, distance: '0.8km', address: '东城区东直门外大街', courts: 5, priceFrom: 50, priceTo: 100, tags: ['恒温', '桑拿', '儿童池'], color: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', fav: false },
  { id: 6, name: '钢铁侠健身房', type: '健身', rating: 4.5, reviews: 670, distance: '1.5km', address: '朝阳区三里屯太古里北侧', courts: 1, priceFrom: 30, priceTo: 80, tags: ['24小时', '私教', '团课'], color: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)', fav: false },
  { id: 7, name: '飞羽羽毛球馆', type: '羽毛球', rating: 4.3, reviews: 156, distance: '4.2km', address: '昌平区回龙观西大街', courts: 10, priceFrom: 35, priceTo: 90, tags: ['24h录制', '地胶', '储物柜'], color: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)', fav: false },
  { id: 8, name: '巅峰篮球公园', type: '篮球', rating: 4.7, reviews: 402, distance: '2.0km', address: '海淀区五棵松体育馆东侧', courts: 8, priceFrom: 55, priceTo: 130, tags: ['室内', '看台', '赛事直播'], color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', fav: true },
]

// ============================================================
// 视频片段常量
// ============================================================
export const SEGMENT_MINUTES = 5
export const PRICE_PER_SEGMENT = 9.9
export const START_HOUR = 8
export const END_HOUR = 18
export const VENUE_NAME = '同乐体育公园羽毛球馆'

export const COURTS = ['场地 A', '场地 B']
export const CAMERAS = [
  { id: 'cam1', name: '主视角' },
  { id: 'cam2', name: '辅视角' },
]

export function generateSegments(): SegmentItem[] {
  const segs: SegmentItem[] = []
  let id = 1
  for (let h = START_HOUR; h < END_HOUR; h++) {
    for (let m = 0; m < 60; m += SEGMENT_MINUTES) {
      CAMERAS.forEach((cam) => {
        const startMin = h * 60 + m
        const endMin = startMin + SEGMENT_MINUTES
        segs.push({
          id: id++,
          cameraId: cam.id,
          cameraName: cam.name,
          hour: h,
          timeRange: `${formatHM(startMin)}–${formatHM(endMin)}`,
          startMin,
          endMin,
        })
      })
    }
  }
  return segs
}

export function formatHM(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60)
  const m = totalMinutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function getDates(): string[] {
  const dates: string[] = []
  for (let i = 0; i <= 6; i++) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    dates.push(formatLocalDate(d))
  }
  return dates
}

export function formatLocalDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// ============================================================
// 订单 mock
// ============================================================
export const MOCK_ORDERS: OrderItem[] = [
  {
    id: 1, orderNo: 'ORD24051601', status: 1, segmentCount: 3, totalAmount: 29.70,
    createTime: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    payTime: null, closeTime: null, refundTime: null,
    segments: [
      { id: 101, cameraName: '主视角', courtName: '场地 A', timeRange: '10:00–10:05', price: 9.90, transcodeStatus: 0 },
      { id: 102, cameraName: '主视角', courtName: '场地 A', timeRange: '10:05–10:10', price: 9.90, transcodeStatus: 0 },
      { id: 103, cameraName: '辅视角', courtName: '场地 A', timeRange: '10:00–10:05', price: 9.90, transcodeStatus: 0 },
    ],
  },
  {
    id: 2, orderNo: 'ORD24051502', status: 2, segmentCount: 2, totalAmount: 19.80,
    createTime: '2024-05-15T09:30:00', payTime: '2024-05-15T09:31:15',
    closeTime: null, refundTime: null,
    segments: [
      { id: 201, cameraName: '主视角', courtName: '场地 B', timeRange: '14:00–14:05', price: 9.90, transcodeStatus: 2 },
      { id: 202, cameraName: '主视角', courtName: '场地 B', timeRange: '14:05–14:10', price: 9.90, transcodeStatus: 1 },
    ],
  },
  {
    id: 3, orderNo: 'ORD24051403', status: 2, segmentCount: 1, totalAmount: 9.90,
    createTime: '2024-05-14T16:00:00', payTime: '2024-05-14T16:01:00',
    closeTime: null, refundTime: null,
    segments: [
      { id: 301, cameraName: '辅视角', courtName: '场地 A', timeRange: '08:00–08:05', price: 9.90, transcodeStatus: 2 },
    ],
  },
  {
    id: 4, orderNo: 'ORD24051304', status: 3, segmentCount: 5, totalAmount: 49.50,
    createTime: '2024-05-13T10:00:00', payTime: null,
    closeTime: '2024-05-13T10:20:00', refundTime: null,
    segments: [],
  },
  {
    id: 5, orderNo: 'ORD24051205', status: 4, segmentCount: 2, totalAmount: 19.80,
    createTime: '2024-05-12T11:00:00', payTime: '2024-05-12T11:02:00',
    closeTime: null, refundTime: '2024-05-12T14:30:00',
    segments: [
      { id: 501, cameraName: '主视角', courtName: '场地 C', timeRange: '12:00–12:05', price: 9.90, transcodeStatus: 3 },
      { id: 502, cameraName: '主视角', courtName: '场地 C', timeRange: '12:05–12:10', price: 9.90, transcodeStatus: 3 },
    ],
  },
  {
    id: 6, orderNo: 'ORD24051106', status: 2, segmentCount: 4, totalAmount: 39.60,
    createTime: '2024-05-11T15:20:00', payTime: '2024-05-11T15:22:00',
    closeTime: null, refundTime: null,
    segments: [
      { id: 601, cameraName: '主视角', courtName: '场地 A', timeRange: '09:00–09:05', price: 9.90, transcodeStatus: 2 },
      { id: 602, cameraName: '主视角', courtName: '场地 A', timeRange: '09:05–09:10', price: 9.90, transcodeStatus: 2 },
      { id: 603, cameraName: '辅视角', courtName: '场地 A', timeRange: '09:00–09:05', price: 9.90, transcodeStatus: 2 },
      { id: 604, cameraName: '辅视角', courtName: '场地 A', timeRange: '09:05–09:10', price: 9.90, transcodeStatus: 2 },
    ],
  },
]

export const ORDER_STATUS_MAP: Record<number, { label: string; cls: string }> = {
  1: { label: '待支付', cls: 'status-1' },
  2: { label: '已支付', cls: 'status-2' },
  3: { label: '已关闭', cls: 'status-3' },
  4: { label: '已退款', cls: 'status-4' },
}

export const TC_STATUS_MAP: Record<number, { label: string; cls: string }> = {
  0: { label: '未转码', cls: 'tc-0' },
  1: { label: '转码中', cls: 'tc-1' },
  2: { label: '已完成', cls: 'tc-2' },
  3: { label: '已失败', cls: 'tc-3' },
}

export function formatDateTime(isoStr: string | null): string {
  if (!isoStr) return ''
  const d = new Date(isoStr)
  const M = String(d.getMonth() + 1).padStart(2, '0')
  const D = String(d.getDate()).padStart(2, '0')
  const h = String(d.getHours()).padStart(2, '0')
  const m = String(d.getMinutes()).padStart(2, '0')
  return `${M}-${D} ${h}:${m}`
}
