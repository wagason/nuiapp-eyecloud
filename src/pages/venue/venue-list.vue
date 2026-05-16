<!-- 场馆列表 -->
<template>
  <view class="min-h-[100vh] bg-[#f5f6fa]">
    <wd-navbar title="场馆列表" />

    <!-- 搜索栏 -->
    <view class="bg-white px-4 py-3">
      <view class="flex items-center gap-2 bg-[#f5f6fa] rounded-xl px-3 h-10">
        <wd-icon name="search" size="16" color="#bbb" />
        <input
          v-model="searchText"
          class="flex-1 bg-transparent text-sm outline-none text-[#333]"
          type="text"
          placeholder="搜索场馆名称或地址"
          @input="handleSearch"
        />
      </view>
    </view>

    <!-- 分类 -->
    <scroll-view
      scroll-x
      :show-scrollbar="false"
      class="bg-white border-b border-[#eee]"
    >
      <view class="flex gap-2 px-4 py-2.5">
        <view
          v-for="(cat, index) in categories"
          :key="index"
          class="shrink-0 px-3.5 py-1.5 rounded-2xl text-xs transition-all"
          :class="catIndex === index ? 'bg-[#2b7fff] text-white' : 'bg-[#f5f6fa] text-[#666]'"
          @click="setCat(index)"
        >
          {{ cat }}
        </view>
      </view>
    </scroll-view>

    <!-- 场馆列表 -->
    <scroll-view
      scroll-y
      :show-scrollbar="false"
      class="flex-1"
      style="height: calc(100vh - 180px)"
    >
      <view class="p-3 flex flex-col gap-3 pb-20">
        <!-- 空状态 -->
        <view
          v-if="filteredVenues.length === 0"
          class="text-center text-[#ccc] py-10 text-sm"
        >
          没有找到相关场馆
        </view>

        <!-- 场馆卡片 -->
        <view
          v-for="venue in filteredVenues"
          :key="venue.id"
          class="bg-white rounded-2xl overflow-hidden shadow-sm active:scale-[0.98] transition-transform"
          @click="enterVenue(venue)"
        >
          <!-- 封面图 -->
          <view
            class="h-40 relative"
            :style="{ background: venue.color }"
          >
            <view class="absolute top-2.5 left-2.5 bg-[rgba(0,0,0,0.5)] text-white text-[11px] px-2 py-1 rounded">
              {{ venue.type }}
            </view>
            <view
              class="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-[rgba(255,255,255,0.9)] flex items-center justify-center text-base"
              @click.stop="toggleFav(venue)"
            >
              {{ venue.fav ? '❤️' : '🤍' }}
            </view>
          </view>

          <!-- 卡片内容 -->
          <view class="p-3.5">
            <view class="text-base font-bold mb-1.5">{{ venue.name }}</view>

            <view class="flex items-center gap-2 text-xs text-[#999] mb-2">
              <text class="text-[#ff9800]">★ {{ venue.rating }}</text>
              <text>{{ venue.reviews }}条评价</text>
              <text>{{ venue.distance }}</text>
            </view>

            <view class="flex gap-1.5 mb-2.5">
              <view
                v-for="tag in venue.tags"
                :key="tag"
                class="px-2 py-0.5 rounded-xl text-[11px] font-medium bg-[#e8f0ff] text-[#2b7fff]"
              >
                {{ tag }}
              </view>
            </view>

            <view class="flex items-center justify-between">
              <text class="text-[13px] text-[#666]">{{ venue.courts }} 个场地</text>
              <view class="px-4 py-1.5 rounded-2xl bg-[#2b7fff] text-white text-xs font-medium">
                查看
              </view>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script lang="ts" setup>
import { ref, computed } from 'vue'
import { VENUES, VENUE_CATEGORIES, type VenueItem } from '@/mock'
import { useToast } from '@/wd'

const toast = useToast()

const categories = VENUE_CATEGORIES
const catIndex = ref(0)
const searchText = ref('')
const venues = ref<VenueItem[]>(VENUES.map(v => ({ ...v })))

const filteredVenues = computed(() => {
  let list = venues.value
  const cat = categories[catIndex.value]
  if (cat !== '全部') {
    list = list.filter(v => v.type === cat)
  }
  if (searchText.value.trim()) {
    const s = searchText.value.trim().toLowerCase()
    list = list.filter(v => v.name.toLowerCase().includes(s) || v.address.toLowerCase().includes(s))
  }
  return list
})

function setCat(index: number) {
  catIndex.value = index
}

function handleSearch() {
  // reactive, computed handles filtering
}

function toggleFav(venue: VenueItem) {
  venue.fav = !venue.fav
  toast.success(venue.fav ? '已收藏' : '已取消收藏')
}

function enterVenue(venue: VenueItem) {
  uni.navigateTo({ url: `/pages/record/video-segments?venueId=${venue.id}&venueName=${encodeURIComponent(venue.name)}` })
}
</script>

<style lang="scss" scoped>
// custom styles if needed
</style>
