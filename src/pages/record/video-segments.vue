<!-- 24h 录制视频片段 -->
<template>
  <view class="app-container">
    <!-- 顶栏 -->
    <wd-navbar :title="venueDisplayName" />

    <!-- 播放器区域 -->
    <view class="player">
      <text v-if="!previewSegment" class="player-placeholder">点击片段封面播放</text>
      <view v-if="previewSegment" class="player-badge">{{ currentCourt }} · {{ previewSegment.cameraName }}</view>
      <view
        v-if="previewSegment"
        class="play-btn"
        @click="togglePlay"
      >
        <wd-icon :name="isPlaying ? 'pause' : 'play'" size="24" color="#fff" />
      </view>
      <text v-if="previewSegment" class="player-time-tag">{{ previewSegment.timeRange }} · 5:00</text>
      <view class="player-progress" :style="{ width: progressWidth + '%' }" />
    </view>

    <!-- 控制栏 - 选择场地/摄像头 -->
    <view class="control-bar" @click="openSheet">
      <view class="control-label">
        <text>{{ currentCourt }}-{{ currentCamera }}</text>
        <wd-icon name="arrow-down" size="14" color="#999" />
      </view>
    </view>

    <!-- 主体：时间线 + 网格 -->
    <view class="main-body">
      <!-- 左侧时间线 -->
      <scroll-view
        scroll-y
        :show-scrollbar="false"
        class="timeline-sidebar"
      >
        <view
          v-for="hour in hourList"
          :key="hour"
          class="timeline-item"
          :class="{ active: activeHour === hour }"
          @click="scrollToHour(hour)"
        >
          {{ String(hour).padStart(2, '0') }}:00
        </view>
      </scroll-view>

      <!-- 右侧网格区 -->
      <scroll-view
        ref="gridScrollRef"
        scroll-y
        :show-scrollbar="false"
        class="grid-area"
        :scroll-top="gridScrollTop"
        @scroll="handleGridScroll"
      >
        <view
          v-for="hour in displayHours"
          :key="hour"
          :id="'hour-' + hour"
          class="hour-section"
        >
          <view class="hour-label">{{ String(hour).padStart(2, '0') }}:00</view>
          <view class="card-grid">
            <view
              v-for="seg in hourSegments[hour]"
              :key="seg.id"
              class="segment-card"
              :class="{ selected: selectedSet.has(seg.id) }"
              @click="handleCardClick(seg)"
              @longpress="handleLongPress(seg)"
            >
              <view class="card-cover">
                <wd-icon name="play" size="28" color="rgba(255,255,255,0.6)" />
                <view class="card-time-bar">{{ seg.timeRange }}</view>
                <view
                  class="card-watching"
                  :class="{ show: previewSegment?.id === seg.id }"
                >
                  <view class="dot" /><text>在看</text>
                </view>
                <view
                  class="card-checkbox"
                  :class="{ checked: selectedSet.has(seg.id) }"
                  @click.stop="toggleSelect(seg)"
                >
                  <text v-if="selectedSet.has(seg.id)" class="check-icon">✓</text>
                </view>
              </view>
            </view>
          </view>
        </view>
        <!-- 底部留白 -->
        <view style="height: 80px" />
      </scroll-view>
    </view>

    <!-- 底部操作栏 -->
    <view class="bottom-bar" :class="{ show: selectedSet.size > 0 }">
      <view class="bottom-summary">
        <text>已选 {{ selectedSet.size }} 个片段 · 总时长 {{ selectedSet.size * 5 }} 分钟</text>
        <view class="bottom-price">¥{{ (selectedSet.size * 9.9).toFixed(2) }}</view>
      </view>
      <view class="bottom-actions">
        <view class="clear-btn" @click="clearSelection">✕</view>
        <view class="pay-btn" @click="openOrderModal">去支付</view>
      </view>
    </view>

    <!-- 订单确认弹窗 -->
    <wd-popup
      v-model="showOrderModal"
      position="center"
      :custom-style="{ borderRadius: '12px', width: 'calc(100% - 32px)', maxWidth: '400px' }"
    >
      <view class="modal-content">
        <view class="modal-title">订单确认</view>
        <view class="modal-row">
          <text>订单号</text><text class="modal-value">{{ orderInfo.orderNo }}</text>
        </view>
        <view class="modal-row">
          <text>片段数量</text><text class="modal-value">{{ orderInfo.count }} 个</text>
        </view>
        <view class="modal-row">
          <text>金额</text><text class="modal-value">¥{{ orderInfo.amount }}</text>
        </view>
        <view class="modal-row">
          <text>状态</text><text class="modal-status" :style="{ color: orderInfo.statusColor }">{{ orderInfo.statusText }}</text>
        </view>
        <view class="modal-actions">
          <view class="btn-cancel" @click="showOrderModal = false">取消</view>
          <view class="btn-confirm" :style="{ opacity: orderBtnDisabled ? 0.6 : 1 }" @click="handlePayAction">
            {{ orderInfo.btnText }}
          </view>
        </view>
      </view>
    </wd-popup>

    <!-- 场地/摄像头选择面板 -->
    <wd-popup
      v-model="showSelectSheet"
      position="bottom"
      :custom-style="{ borderRadius: '12px 12px 0 0' }"
    >
      <view class="sheet-content">
        <view class="sheet-header">
          <text class="sheet-title">选择录制来源</text>
          <text class="sheet-close" @click="showSelectSheet = false">✕</text>
        </view>
        <view class="sheet-body">
          <!-- 日期 -->
          <view class="sheet-section">
            <text class="section-title">日期</text>
            <scroll-view scroll-x :show-scrollbar="false">
              <view class="date-scroll">
                <view
                  v-for="d in dateList"
                  :key="d"
                  class="date-pill"
                  :class="{ selected: d === sheetDraft.date }"
                  @click="sheetDraft.date = d"
                >
                  {{ formatDateLabel(d) }}
                </view>
              </view>
            </scroll-view>
          </view>

          <!-- 场地 -->
          <view class="sheet-section">
            <text class="section-title">场地</text>
            <view class="option-group">
              <view
                v-for="c in courtList"
                :key="c"
                class="option-btn"
                :class="{ selected: c === sheetDraft.court }"
                @click="sheetDraft.court = c"
              >
                {{ c }}
              </view>
            </view>
          </view>

          <!-- 摄像头 -->
          <view class="sheet-section">
            <text class="section-title">摄像头</text>
            <view class="option-group">
              <view
                v-for="cam in cameraList"
                :key="cam.id"
                class="option-btn"
                :class="{ selected: cam.name === sheetDraft.camera }"
                @click="sheetDraft.camera = cam.name"
              >
                {{ cam.name }}
              </view>
            </view>
          </view>
        </view>
        <view class="sheet-footer">
          <view class="sheet-confirm" @click="confirmSheet">确定</view>
        </view>
      </view>
    </wd-popup>
  </view>
</template>

<script lang="ts" setup>
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { useToast } from '@/wd'
import {
  type SegmentItem,
  generateSegments,
  getDates,
  formatLocalDate,
  COURTS,
  CAMERAS,
  START_HOUR,
  END_HOUR,
  VENUE_NAME,
} from '@/mock'

const toast = useToast()

// 页面参数
const venueDisplayName = ref(VENUE_NAME)

onMounted(() => {
  // 从路由参数获取场馆名称
  const pages = getCurrentPages()
  const page = pages[pages.length - 1] as any
  if (page?.$page?.options?.venueName) {
    venueDisplayName.value = decodeURIComponent(page.$page.options.venueName)
  }
})

// 数据
const allSegments = ref<SegmentItem[]>(generateSegments())
const selectedSet = reactive<Set<number>>(new Set())
const previewSegment = ref<SegmentItem | null>(null)
const isPlaying = ref(false)
const progressWidth = ref(0)
let playTimer: ReturnType<typeof setTimeout> | null = null

// 场地/摄像头状态
const currentCourt = ref(COURTS[0])
const currentDate = ref(getDates()[0])
const currentCamera = ref(CAMERAS[0].name)

const courtList = COURTS
const cameraList = CAMERAS as { id: string; name: string }[]
const dateList = getDates()

// 时间线
const hourList = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => START_HOUR + i)
const displayHours = computed(() => hourList.slice(0, -1)) // exclude END_HOUR
const activeHour = ref(START_HOUR)
const gridScrollTop = ref(0)

// 按小时分组当前摄像头片段
const hourSegments = computed(() => {
  const groups: Record<number, SegmentItem[]> = {}
  const cam = CAMERAS.find(c => c.name === currentCamera.value)
  displayHours.value.forEach((h) => {
    groups[h] = allSegments.value.filter(s => s.hour === h && (!cam || s.cameraId === cam.id))
  })
  return groups
})

// 底部栏
const bottomVisible = computed(() => selectedSet.size > 0)

// 订单弹窗状态
const showOrderModal = ref(false)
const orderState = ref<'pending' | 'paid' | 'done'>('pending')
const orderInfo = reactive({
  orderNo: '',
  count: 0,
  amount: '0.00',
  statusText: '待支付',
  statusColor: '#ff9800',
  btnText: '模拟支付',
})

const orderBtnDisabled = computed(() => orderState.value === 'paid')

// 选择面板
const showSelectSheet = ref(false)
const sheetDraft = reactive({
  date: currentDate.value,
  court: currentCourt.value,
  camera: currentCamera.value,
})

// 点击卡片封面
function handleCardClick(seg: SegmentItem) {
  previewSegment.value = seg
  startPlay()
}

// 长按选中/取消
function handleLongPress(seg: SegmentItem) {
  toggleSelect(seg)
}

// 切换选中
function toggleSelect(seg: SegmentItem) {
  if (selectedSet.has(seg.id)) {
    selectedSet.delete(seg.id)
  } else {
    selectedSet.add(seg.id)
  }
}

// 清除选中
function clearSelection() {
  selectedSet.clear()
}

// 滚动到指定小时
const isProgrammaticScroll = ref(false)

function scrollToHour(hour: number) {
  activeHour.value = hour
  nextTick(() => {
    const query = uni.createSelectorQuery()
    query.select(`#hour-${hour}`).boundingClientRect()
    query.select('.grid-area').boundingClientRect()
    query.select('.grid-area').scrollOffset()
    query.exec((res) => {
      if (res && res[0] && res[1] && res[2]) {
        const targetRect = res[0] as any
        const gridRect = res[1] as any
        const scrollInfo = res[2] as any
        if (targetRect && gridRect && scrollInfo) {
          isProgrammaticScroll.value = true
          // 目标位置 = 当前实际滚动位置 + 偏移量，减去 grid padding 让 label 完整可见
          gridScrollTop.value = scrollInfo.scrollTop + (targetRect.top - gridRect.top) - 12
          setTimeout(() => { isProgrammaticScroll.value = false }, 300)
        }
      }
    })
  })
}

function handleGridScroll(e: any) {
  if (isProgrammaticScroll.value) return
  const st: number = e.detail?.scrollTop ?? 0
  // 每个小时区块约 320px，反推当前小时
  const estimatedHour = START_HOUR + Math.round(st / 320)
  if (estimatedHour >= START_HOUR && estimatedHour <= END_HOUR) {
    activeHour.value = estimatedHour
  }
}

// 播放控制
function startPlay() {
  isPlaying.value = true
  progressWidth.value = 0
  // animate progress
  let start = Date.now()
  const duration = 3000
  function step() {
    const elapsed = Date.now() - start
    progressWidth.value = Math.min((elapsed / duration) * 100, 100)
    if (progressWidth.value < 100 && isPlaying.value) {
      playTimer = setTimeout(step, 30)
    } else {
      stopPlay()
    }
  }
  step()
}

function stopPlay() {
  isPlaying.value = false
  if (playTimer) {
    clearTimeout(playTimer)
    playTimer = null
  }
  progressWidth.value = 0
}

function togglePlay() {
  if (!previewSegment.value) return
  if (isPlaying.value) stopPlay()
  else startPlay()
}

// 订单弹窗
function openOrderModal() {
  if (selectedSet.size === 0) return
  orderState.value = 'pending'
  orderInfo.count = selectedSet.size
  orderInfo.amount = (selectedSet.size * 9.9).toFixed(2)
  orderInfo.orderNo = 'ORD' + Date.now().toString().slice(-8)
  orderInfo.statusText = '待支付'
  orderInfo.statusColor = '#ff9800'
  orderInfo.btnText = '模拟支付'
  showOrderModal.value = true
}

function handlePayAction() {
  if (orderState.value === 'pending') {
    orderState.value = 'paid'
    orderInfo.statusText = '已支付 — 转码中'
    orderInfo.statusColor = '#2b7fff'
    orderInfo.btnText = '处理中...'
    setTimeout(() => {
      orderState.value = 'done'
      orderInfo.statusText = '已完成 — 可下载'
      orderInfo.statusColor = '#00c853'
      orderInfo.btnText = '关闭'
    }, 2000)
  } else if (orderState.value === 'done') {
    showOrderModal.value = false
    clearSelection()
    toast.success('支付完成，已加入下载队列')
  }
}

// 选择面板
function openSheet() {
  sheetDraft.date = currentDate.value
  sheetDraft.court = currentCourt.value
  sheetDraft.camera = currentCamera.value
  showSelectSheet.value = true
}

function confirmSheet() {
  currentDate.value = sheetDraft.date
  currentCourt.value = sheetDraft.court
  currentCamera.value = sheetDraft.camera
  previewSegment.value = null
  stopPlay()
  clearSelection()
  showSelectSheet.value = false
}

function formatDateLabel(dateStr: string): string {
  const now = new Date()
  const todayStr = formatLocalDate(now)
  const yest = new Date(now.getTime() - 86400000)
  const yestStr = formatLocalDate(yest)
  if (dateStr === todayStr) return '今天'
  if (dateStr === yestStr) return '昨天'
  const [y, m, day] = dateStr.split('-').map(Number)
  const d = new Date(y, m - 1, day)
  const weekdays = ['日', '一', '二', '三', '四', '五', '六']
  return `${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')} 周${weekdays[d.getDay()]}`
}
</script>

<style lang="scss" scoped>
.app-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #fff;
  overflow: hidden;
}

/* 播放器 */
.player {
  height: 200px;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.player-placeholder {
  color: rgba(255,255,255,0.4);
  font-size: 14px;
}
.player-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  background: rgba(0,0,0,0.5);
  color: #fff;
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 4px;
}
.play-btn {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(255,255,255,0.2);
  display: flex;
  align-items: center;
  justify-content: center;
}
.player-time-tag {
  position: absolute;
  bottom: 12px;
  right: 12px;
  color: rgba(255,255,255,0.8);
  font-size: 12px;
}
.player-progress {
  position: absolute;
  bottom: 0;
  left: 0;
  height: 3px;
  background: #2b7fff;
  transition: width 0.1s linear;
}

/* 控制栏 */
.control-bar {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px 16px;
  background: #fff;
  border-bottom: 1px solid #eee;
  flex-shrink: 0;
}
.control-label {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  color: #333;
  font-weight: 500;
}

/* 主体 */
.main-body {
  flex: 1;
  display: flex;
  overflow: hidden;
}

/* 时间线 */
.timeline-sidebar {
  width: 52px;
  background: #fff;
  border-right: 1px solid #eee;
  flex: none;
}
.timeline-item {
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  color: #999;
  position: relative;
}
.timeline-item.active {
  color: #2b7fff;
  font-weight: 600;
}
.timeline-item.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 20px;
  background: #2b7fff;
  border-radius: 0 2px 2px 0;
}

/* 网格区 */
.grid-area {
  flex: 1;
  padding: 12px;
  background: #f5f6fa;
}
.hour-section {
  margin-bottom: 16px;
}
.hour-label {
  font-size: 13px;
  font-weight: 600;
  color: #666;
  margin-bottom: 8px;
  padding-left: 4px;
}
.card-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

/* 片段卡片 */
.segment-card {
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
  transition: transform 0.1s, box-shadow 0.2s;
}
.segment-card:active {
  transform: scale(0.97);
}
.segment-card.selected {
  box-shadow: 0 0 0 2px #2b7fff;
}
.card-cover {
  aspect-ratio: 4 / 3;
  background: linear-gradient(135deg, #2a2a4a 0%, #1e1e3a 100%);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}
.card-time-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0,0,0,0.55);
  color: #fff;
  font-size: 10px;
  padding: 3px 6px;
  text-align: center;
}
.card-checkbox {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 2px solid rgba(255,255,255,0.8);
  background: rgba(0,0,0,0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
}
.card-checkbox.checked {
  background: #2b7fff;
  border-color: #2b7fff;
}
.check-icon {
  color: #fff;
  font-size: 12px;
}
.card-watching {
  position: absolute;
  top: 6px;
  left: 6px;
  background: #2b7fff;
  color: #fff;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 3px;
  z-index: 2;
  opacity: 0;
  transform: scale(0.9);
  transition: all 0.2s;
}
.card-watching.show {
  opacity: 1;
  transform: scale(1);
}
.card-watching .dot {
  width: 5px;
  height: 5px;
  background: #fff;
  border-radius: 50%;
  animation: pulse 1.2s infinite;
}
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

/* 底部操作栏 */
.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%) translateY(100%);
  width: 100%;
  max-width: 480px;
  background: #fff;
  border-top: 1px solid #eee;
  padding: 12px 16px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  transition: transform 0.3s ease;
  z-index: 50;
}
.bottom-bar.show {
  transform: translateX(-50%) translateY(0);
}
.bottom-summary {
  font-size: 13px;
  color: #333;
}
.bottom-price {
  font-size: 18px;
  font-weight: 700;
  color: #ff6b6b;
  margin-top: 4px;
}
.bottom-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}
.clear-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 1px solid #ddd;
  background: #fff;
  color: #999;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}
.pay-btn {
  padding: 10px 24px;
  border-radius: 20px;
  background: #2b7fff;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
}

/* 订单弹窗 */
.modal-content {
  padding: 20px;
}
.modal-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
  text-align: center;
}
.modal-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  font-size: 14px;
  color: #666;
  border-bottom: 1px solid #f5f6fa;
}
.modal-value {
  color: #333;
  font-weight: 500;
}
.modal-status {
  font-weight: 500;
}
.modal-actions {
  display: flex;
  gap: 12px;
  margin-top: 20px;
}
.btn-cancel {
  flex: 1;
  padding: 12px;
  border-radius: 8px;
  font-size: 14px;
  text-align: center;
  background: #f5f6fa;
  color: #666;
}
.btn-confirm {
  flex: 1;
  padding: 12px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  text-align: center;
  background: #2b7fff;
  color: #fff;
}

/* 选择面板 */
.sheet-content {
  padding: 16px 16px 24px;
}
.sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}
.sheet-title {
  font-size: 16px;
  font-weight: 600;
}
.sheet-close {
  font-size: 20px;
  color: #999;
  width: 32px;
  text-align: center;
}
.sheet-body {
  max-height: 50vh;
  overflow-y: auto;
}
.sheet-section {
  margin-bottom: 16px;
}
.sheet-section:last-child {
  margin-bottom: 0;
}
.section-title {
  font-size: 13px;
  color: #999;
  margin-bottom: 10px;
  display: block;
}
.date-scroll {
  display: flex;
  gap: 8px;
  white-space: nowrap;
}
.date-pill {
  flex-shrink: 0;
  padding: 8px 14px;
  border-radius: 16px;
  background: #f5f6fa;
  color: #333;
  font-size: 13px;
  white-space: nowrap;
}
.date-pill.selected {
  background: #2b7fff;
  color: #fff;
}
.option-group {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.option-btn {
  padding: 8px 20px;
  border-radius: 16px;
  background: #f5f6fa;
  color: #333;
  font-size: 13px;
}
.option-btn.selected {
  background: #2b7fff;
  color: #fff;
}
.sheet-footer {
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid #eee;
}
.sheet-confirm {
  width: 100%;
  padding: 12px;
  border-radius: 8px;
  background: #2b7fff;
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  text-align: center;
}
</style>
