<!-- 我的下载订单 -->
<template>
  <view class="min-h-[100vh] bg-[#f5f6fa]">
    <wd-navbar title="我的下载订单" />

    <!-- 状态筛选 -->
    <scroll-view
      scroll-x
      :show-scrollbar="false"
      class="bg-white border-b border-[#eee]"
    >
      <view class="flex gap-2 px-4 py-3">
        <view
          v-for="filter in filters"
          :key="filter.value"
          class="chip"
          :class="{ active: currentFilter === filter.value }"
          @click="selectFilter(filter.value)"
        >
          {{ filter.label }}
        </view>
      </view>
    </scroll-view>

    <!-- 订单列表 -->
    <scroll-view
      scroll-y
      :show-scrollbar="false"
      class="order-list-area"
      :style="{ height: 'calc(100vh - 96px)' }"
      @scrolltolower="handleLoadMore"
    >
      <!-- 空状态 -->
      <view v-if="displayOrders.length === 0" class="empty-state">
        <view class="empty-icon">📄</view>
        <text class="empty-title">暂无订单</text>
        <text class="empty-sub">去浏览片段并选择下载</text>
      </view>

      <!-- 订单卡片 -->
      <view
        v-for="order in displayOrders"
        :key="order.id"
        class="order-card"
        @click="goDetail(order.id)"
      >
        <view class="order-card-header">
          <text class="order-no">{{ order.orderNo }}</text>
          <text class="status-badge" :class="'status-' + order.status">
            {{ statusMap[order.status]?.label }}
          </text>
        </view>
        <view class="order-card-body">
          <view class="order-info">
            <text>{{ order.segmentCount }} 个片段 × 5 分钟</text>
            <text>{{ formatTime(order.createTime) }}</text>
          </view>
          <text class="order-amount">¥{{ order.totalAmount.toFixed(2) }}</text>
        </view>
      </view>

      <!-- 加载更多 -->
      <view class="load-more">
        {{ loadMoreText }}
      </view>
    </scroll-view>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'
import { MOCK_ORDERS, ORDER_STATUS_MAP, formatDateTime, type OrderItem } from '@/mock'

const statusMap = ORDER_STATUS_MAP

const filters = [
  { label: '全部', value: '' },
  { label: '待支付', value: '1' },
  { label: '已支付', value: '2' },
  { label: '已关闭', value: '3' },
  { label: '已退款', value: '4' },
]

const currentFilter = ref('')
const page = ref(1)
const pageSize = 10
const allOrders = ref<OrderItem[]>([...MOCK_ORDERS])

const filteredOrders = computed(() => {
  if (!currentFilter.value) return allOrders.value
  return allOrders.value.filter(o => String(o.status) === currentFilter.value)
})

const displayOrders = computed(() => {
  return filteredOrders.value.slice(0, page.value * pageSize)
})

const loadMoreText = computed(() => {
  if (filteredOrders.value.length === 0) return ''
  if (displayOrders.value.length < filteredOrders.value.length) return '上拉加载更多'
  return '已经到底了'
})

function selectFilter(value: string) {
  currentFilter.value = value
  page.value = 1
}

function handleLoadMore() {
  if (displayOrders.value.length < filteredOrders.value.length) {
    page.value++
  }
}

function goDetail(id: number) {
  uni.navigateTo({ url: `/pages/order/order-detail?id=${id}` })
}

function formatTime(isoStr: string): string {
  return formatDateTime(isoStr)
}
</script>

<style lang="scss" scoped>
.chip {
  flex-shrink: 0;
  padding: 6px 14px;
  border-radius: 16px;
  font-size: 13px;
  background: #f5f6fa;
  color: #666;
  transition: all 0.2s;
}
.chip.active {
  background: #2b7fff;
  color: #fff;
}

.order-list-area {
  padding: 12px 16px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 16px;
  text-align: center;
}
.empty-icon {
  width: 80px;
  height: 80px;
  background: #eee;
  border-radius: 50%;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
}
.empty-title {
  font-size: 15px;
  color: #666;
  margin-bottom: 8px;
}
.empty-sub {
  font-size: 13px;
  color: #999;
}

.order-card {
  background: #fff;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  transition: transform 0.1s;
}
.order-card:active {
  transform: scale(0.98);
}
.order-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
.order-no {
  font-size: 14px;
  color: #333;
  font-weight: 500;
}
.status-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 11px;
  font-weight: 500;
}
.status-1 { background: #fff7e6; color: #d46b08; }
.status-2 { background: #e8f0ff; color: #2b7fff; }
.status-3 { background: #f5f5f5; color: #999; }
.status-4 { background: #fff1f0; color: #ff4d4f; }

.order-card-body {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}
.order-info {
  font-size: 13px;
  color: #666;
  line-height: 1.8;
  display: flex;
  flex-direction: column;
}
.order-amount {
  font-size: 20px;
  font-weight: 700;
  color: #1a1a1a;
}

.load-more {
  text-align: center;
  padding: 16px;
  font-size: 12px;
  color: #999;
}
</style>
