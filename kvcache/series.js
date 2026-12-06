/* KV Cache 系统 —— 系列元信息（由 assets/js/nav.js 读取） */
window.SERIES = {
  brand: 'KV Cache 系统',
  chapters: [
    { file: 'p-prereq.html',        num: 'P',  title: '先修 P. 数学基础：从求和、内积到 softmax' },
    { file: '00-map.html',          num: '0',  title: '地图：一次请求里 KV cache 的八个时刻' },
    { file: '01-ledger.html',       num: '1',  title: '账本：形状、字节与每 token 的成本' },
    { file: '02-validity.html',     num: '2',  title: '合法性：什么时候可以复用缓存' },
    { file: '03-cost.html',         num: '3',  title: '成本：重算、缓存与写入的三角' },
    { file: '04-roofline.html',     num: '4',  title: '屋顶线：decode 为什么是带宽问题' },
    { file: '05-capacity.html',     num: '5',  title: '容量：从一条序列到一张卡' },
    { file: '06-paging.html',       num: '6',  title: '分页：块、碎片与浪费率' },
    { file: '07-prefix.html',       num: '7',  title: '前缀缓存：命中、收益与淘汰' },
    { file: '08-quantization.html', num: '8',  title: '量化：仿射、分组与误差传播' },
    { file: '09-eviction.html',     num: '9',  title: '驱逐：窗口、汇点与注意力质量' },
    { file: '10-architecture.html', num: '10', title: '结构：MHA、GQA、MLA 的统一账' },
    { file: '11-scheduling.html',   num: '11', title: '调度：组批、切块与 PD 分离' },
    { file: '12-distributed.html',  num: '12', title: '分布式：TP、PP、SP 与 KV 传输' },
    { file: '13-numerics.html',     num: '13', title: '数值：存什么精度，误差怎么进 softmax' },
    { file: '14-implementation.html', num: '14', title: '实现：一个可验证的最小 KV cache' },
    { file: '15-measurement.html',  num: '15', title: '测量：账本对不上时查什么' },
    { file: 'a-cheatsheet.html',    num: 'A',  title: '附录 A. 公式速查' },
    { file: 'b-notation.html',      num: 'B',  title: '附录 B. 记号、形状与练习' }
  ]
};
