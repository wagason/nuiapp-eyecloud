<!-- 订单详情 -->
<template>
  <view class="app-container">
    <wd-navbar title="订单详情" />

    <view v-if="!order" class="flex items-center justify-center py-20 text-[#999] text-sm">
      订单不存在
    </view>

    <template v-if="order">
      <!-- 订单信息卡片 -->
      <view class="order-info-card">
        <view class="info-header">
          <text class="info-order-no">{{ order.orderNo }}</text>
          <text class="status-badge-lg" :class="'status-' + order.status">
            {{ statusMap[order.status]?.label }}
          </text>
        </view>

        <view class="info-row">
          <text class="label">创建时间</text>
          <text class="value">{{ formatTime(order.createTime) }}</text>
        </view>

        <!-- 动态行：根据状态显示不同内容 -->
        <view v-if="order.status === 1" class="info-row">
          <text class="label">状态提醒</text>
          <text class="value countdown">{{ countdownText }}</text>
        </view>
        <view v-else-if="order.status === 2 && order.payTime" class="info-row">
          <text class="label">支付时间</text>
          <text class="value">{{ formatTime(order.payTime!) }}</text>
        </view>
        <view v-else-if="order.status === 3 && order.closeTime" class="info-row">
          <text class="label">关闭时间</text>
          <text class="value">{{ formatTime(order.closeTime!) }} · 超时未支付</text>
        </view>
        <view v-else-if="order.status === 4 && order.refundTime" class="info-row">
          <text class="label">退款时间</text>
          <text class="value">{{ formatTime(order.refundTime!) }}</text>
        </view>

        <view class="info-row">
          <text class="label">片段数量</text>
          <text class="value">{{ order.segmentCount }} 个</text>
        </view>
        <view class="info-row">
          <text class="label">总金额</text>
          <text class="value-highlight">¥{{ order.totalAmount.toFixed(2) }}</text>
        </view>
      </view>

      <!-- 片段列表 -->
      <view class="segment-section">
        <text class="section-title">片段列表（{{ order.segments.length }} 个）</text>
        <view class="segment-list">
          <view v-if="order.segments.length === 0" class="segment-empty">
            无片段信息
          </view>
          <view
            v-for="(seg, idx) in order.segments"
            :key="seg.id"
            class="segment-item"
          >
            <view class="segment-index">{{ idx + 1 }}</view>
            <view class="segment-info">
              <text class="segment-location">{{ seg.courtName }} · {{ seg.cameraName }}</text>
              <text class="segment-time">{{ seg.timeRange }}</text>
            </view>
            <view class="segment-right">
              <text class="segment-price">¥{{ seg.price.toFixed(2) }}</text>
              <text class="transcode-status" :class="tcMap[seg.transcodeStatus]?.cls || ''">
                {{ tcMap[seg.transcodeStatus]?.label }}
              </text>
              <view class="segment-actions">
                <text
                  v-if="seg.transcodeStatus === 2"
                  class="btn-sm btn-download"
                  @click="handleDownload(seg)"
                >
                  下载
                </text>
                <text
                  v-if="seg.transcodeStatus === 3"
                  class="btn-sm btn-retry"
                  @click="handleRetry(seg)"
                >
                  重新转码
                </text>
                <view v-if="seg.transcodeStatus === 1" class="transcoding">
                  <view class="spin" /> 转码中...
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </template>

    <!-- 底部操作栏 -->
    <view v-if="order" class="bottom-bar">
      <!-- 待支付 -->
      <template v-if="order.status === 1">
        <text class="bottom-countdown">{{ countdownText }}</text>
        <view class="btn-primary" @click="handlePay">去支付</view>
      </template>

      <!-- 已支付 -->
      <template v-else-if="order.status === 2">
        <view
          v-if="allDone"
          class="btn-primary"
          style="margin-left: auto;"
          @click="handleDownloadAll"
        >
          全部下载
        </view>
        <text v-else-if="anyProcessing" class="hint-text">片段转码中，请稍后刷新查看</text>
        <text v-else class="hint-text">等待转码完成</text>
      </template>
    </view>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { MOCK_ORDERS, ORDER_STATUS_MAP, TC_STATUS_MAP, formatDateTime, type OrderItem, type SegmentDetail } from '@/mock'
import { useToast } from '@/wd'

const toast = useToast()
const statusMap = ORDER_STATUS_MAP
const tcMap = TC_STATUS_MAP

const order = ref<OrderItem | null>(null)
let countdownTimer: ReturnType<typeof setInterval> | null = null

const allDone = computed(() => order.value?.segments.every(s => s.transcodeStatus === 2))
const anyProcessing = computed(() => order.value?.segments.some(s => s.transcodeStatus === 1))

const countdownText = ref('')

function getCountdownText(): string {
  if (!order.value) return ''
  const create = new Date(order.value.createTime).getTime()
  const deadline = create + 20 * 60 * 1000
  const now = Date.now()
  const diff = deadline - now
  if (diff <= 0) return '已超时'
  const m = Math.floor(diff / 60000)
  const s = Math.floor((diff % 60000) / 1000)
  return `剩余 ${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} 自动关闭`
}

function startCountdown() {
  if (!order.value || order.value.status !== 1) return
  countdownText.value = getCountdownText()

  countdownTimer = setInterval(() => {
    countdownText.value = getCountdownText()
    if (countdownText.value === '已超时') {
      if (countdownTimer) clearInterval(countdownTimer)
      if (order.value) {
        order.value.status = 3
        order.value.closeTime = new Date().toISOString()
      }
      toast.error('订单已超时关闭')
    }
  }, 1000)
}

function loadOrder() {
  // 从路由参数获取订单ID
  const pages = getCurrentPages()
  const page = pages[pages.length - 1] as any
  const orderId = page?.$page?.options?.id
  if (orderId) {
    const found = MOCK_ORDERS.find(o => o.id === Number(orderId))
    if (found) {
      order.value = JSON.parse(JSON.stringify(found)) // deep copy
    }
  }
  if (!order.value) {
    // fallback to default
    order.value = JSON.parse(JSON.stringify(MOCK_ORDERS[1])) // order #2
  }
  startCountdown()
}

function handlePay() {
  toast.success('跳转支付...')
  setTimeout(() => {
    if (order.value) {
      order.value.status = 2
      order.value.payTime = new Date().toISOString()
      order.value.segments.forEach(s => {
        if (s.transcodeStatus === 0) s.transcodeStatus = 1
      })
      toast.success('支付成功，开始转码')
      setTimeout(() => {
        if (order.value) {
          order.value.segments.forEach(s => {
            if (s.transcodeStatus === 1) s.transcodeStatus = 2
          })
          toast.success('转码完成')
        }
      }, 4000)
    }
  }, 1000)
}

function handleDownload(seg: SegmentDetail) {
  toast.success('已开始下载: ' + seg.cameraName)
}

function handleDownloadAll() {
  toast.success('正在获取全部下载链接...')
  setTimeout(() => {
    toast.success('全部下载已启动')
  }, 800)
}

function handleRetry(seg: SegmentDetail) {
  seg.transcodeStatus = 1
  toast.success('已重新发起转码')
  setTimeout(() => {
    seg.transcodeStatus = 2
    toast.success('转码完成')
  }, 3000)
}

function formatTime(isoStr: string): string {
  return formatDateTime(isoStr)
}

onMounted(() => {
  loadOrder()
})

onUnmounted(() => {
  if (countdownTimer) clearInterval(countdownTimer)
})
</script>

<style lang="scss" scoped>
.app-container {
  min-height: 100vh;
  background: #f5f6fa;
  padding-bottom: 80px;
}

.order-info-card {
  background: #fff;
  margin: 12px 16px;
  border-radius: 12px;
  padding: 16px;
}
.info-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}
.info-order-no {
  font-size: 15px;
  font-weight: 600;
  color: #1a1a1a;
}
.status-badge-lg {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 600;
}
.status-1 { background: #fff7e6; color: #d46b08; }
.status-2 { background: #e8f0ff; color: #2b7fff; }
.status-3 { background: #f5f5f5; color: #999; }
.status-4 { background: #fff1f0; color: #ff4d4f; }

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  font-size: 14px;
  color: #666;
  border-bottom: 1px solid #f5f6fa;
}
.info-row:last-child { border-bottom: none; }
.info-row .label { color: #999; }
.info-row .value { color: #333; font-weight: 500; }
.countdown { color: #ff6b6b; font-weight: 600; }
.value-highlight {
  color: #ff6b6b;
  font-size: 20px;
  font-weight: 700;
}

.segment-section {
  margin: 12px 16px;
}
.section-title {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 12px;
  padding-left: 4px;
}
.segment-list {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
}
.segment-empty {
  padding: 24px;
  text-align: center;
  color: #999;
  font-size: 13px;
}
.segment-item {
  display: flex;
  align-items: center;
  padding: 14px 16px;
  border-bottom: 1px solid #f5f6fa;
}
.segment-item:last-child { border-bottom: none; }
.segment-index {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: #f5f6fa;
  color: #666;
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-right: 12px;
}
.segment-info {
  flex: 1;
  min-width: 0;
}
.segment-location {
  font-size: 14px;
  color: #333;
  margin-bottom: 4px;
  display: block;
}
.segment-time {
  font-size: 12px;
  color: #999;
  display: block;
}
.segment-right {
  text-align: right;
  flex-shrink: 0;
  margin-left: 8px;
}
.segment-price {
  font-size: 12px;
  color: #999;
  margin-bottom: 6px;
  display: block;
}
.transcode-status {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 8px;
  font-weight: 500;
}
.tc-0 { background: #f5f5f5; color: #999; }
.tc-1 { background: #e8f0ff; color: #2b7fff; }
.tc-2 { background: #e6f7e6; color: #389e0d; }
.tc-3 { background: #fff1f0; color: #ff4d4f; }

.segment-actions { margin-top: 6px; }
.btn-sm {
  padding: 4px 10px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 500;
  display: inline-block;
}
.btn-download { background: #2b7fff; color: #fff; }
.btn-retry { background: #fff7e6; color: #d46b08; }

.transcoding {
  font-size: 12px;
  color: #2b7fff;
  display: flex;
  align-items: center;
  gap: 4px;
}

@keyframes spin { to { transform: rotate(360deg); } }
.spin {
  display: inline-block;
  width: 12px;
  height: 12px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 480px;
  background: #fff;
  border-top: 1px solid #eee;
  padding: 12px 16px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  z-index: 50;
}
.bottom-countdown {
  font-size: 13px;
  color: #666;
}
.btn-primary {
  padding: 10px 28px;
  border-radius: 20px;
  background: #2b7fff;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
}
.hint-text {
  font-size: 13px;
  color: #999;
  text-align: center;
  flex: 1;
}
</style>
