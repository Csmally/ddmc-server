/**
 * 种子数据：由前端原 mock（src/mock/goods.js）迁移而来
 * 价格统一以"分"存储
 */

const categories = [
  { id: 1, name: '数码家电' },
  { id: 2, name: '服饰鞋包' },
  { id: 3, name: '美妆个护' },
  { id: 4, name: '食品生鲜' },
  { id: 5, name: '家居日用' }
]

const goodsList = [
  { id: 1, categoryId: 1, name: '无线蓝牙耳机 降噪长续航', price: 12900, originPrice: 19900, image: '', sales: 3200 },
  { id: 2, categoryId: 1, name: '智能手表 运动健康监测', price: 45900, originPrice: 59900, image: '', sales: 2100 },
  { id: 3, categoryId: 1, name: '便携充电宝 20000mAh', price: 9900, originPrice: 0, image: '', sales: 1500 },
  { id: 4, categoryId: 1, name: '机械键盘 87键 青轴', price: 25900, originPrice: 32900, image: '', sales: 980 },
  { id: 5, categoryId: 1, name: '蓝牙音箱 户外便携防水', price: 19900, originPrice: 0, image: '', sales: 2400 },
  { id: 6, categoryId: 2, name: '纯棉圆领T恤 基础百搭', price: 8900, originPrice: 12900, image: '', sales: 4100 },
  { id: 7, categoryId: 2, name: '轻便运动鞋 透气缓震', price: 19900, originPrice: 25900, image: '', sales: 3600 },
  { id: 8, categoryId: 2, name: '双肩背包 大容量防泼水', price: 15900, originPrice: 0, image: '', sales: 1200 },
  { id: 9, categoryId: 2, name: '牛仔外套 复古宽松款', price: 29900, originPrice: 39900, image: '', sales: 860 },
  { id: 10, categoryId: 2, name: '渔夫帽 遮阳休闲', price: 4900, originPrice: 0, image: '', sales: 640 },
  { id: 11, categoryId: 3, name: '保湿面霜 补水修护', price: 16800, originPrice: 21800, image: '', sales: 2800 },
  { id: 12, categoryId: 3, name: '氨基酸洁面乳 温和清洁', price: 5900, originPrice: 0, image: '', sales: 1900 },
  { id: 13, categoryId: 3, name: '口红套装 丝绒哑光', price: 25900, originPrice: 0, image: '', sales: 1450 },
  { id: 14, categoryId: 3, name: '防晒霜 SPF50+ 清爽不油腻', price: 12900, originPrice: 15900, image: '', sales: 2300 },
  { id: 15, categoryId: 3, name: '补水面膜 20片装', price: 11900, originPrice: 14900, image: '', sales: 3900 },
  { id: 16, categoryId: 4, name: '每日坚果礼盒 30包装', price: 9990, originPrice: 13900, image: '', sales: 5200 },
  { id: 17, categoryId: 4, name: '精品咖啡豆 中度烘焙', price: 8800, originPrice: 0, image: '', sales: 1800 },
  { id: 18, categoryId: 4, name: '进口纯牛奶 整箱24盒', price: 6900, originPrice: 8900, image: '', sales: 2600 },
  { id: 19, categoryId: 4, name: '手工曲奇饼干 黄油味', price: 3900, originPrice: 0, image: '', sales: 3100 },
  { id: 20, categoryId: 4, name: '柳州螺蛳粉 6包装', price: 4990, originPrice: 0, image: '', sales: 4800 },
  { id: 21, categoryId: 5, name: '记忆棉枕头 护颈助眠', price: 13900, originPrice: 19900, image: '', sales: 2200 },
  { id: 22, categoryId: 5, name: '香薰蜡烛 助眠安神', price: 5900, originPrice: 7900, image: '', sales: 900 },
  { id: 23, categoryId: 5, name: '收纳箱三件套 可折叠', price: 9900, originPrice: 12900, image: '', sales: 750 },
  { id: 24, categoryId: 5, name: '不锈钢保温杯 500ml', price: 10900, originPrice: 13900, image: '', sales: 1700 }
]

const banners = [
  { id: 1, title: '新品首发', color: '#A8A8A8' },
  { id: 2, title: '限时秒杀', color: '#C0C0C0' },
  { id: 3, title: '热卖榜单', color: '#8A8A8A' }
]

module.exports = { categories, goodsList, banners }
