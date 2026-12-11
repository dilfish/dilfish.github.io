/* DeepSeek-V3 → R1：架构、训练与 GRPO —— 系列元信息（由 assets/js/nav.js 读取） */
window.SERIES = {
  brand: 'V3 → R1：架构、训练与 GRPO',
  chapters: [
    { file: '00-map.html',        num: '0',  title: '地图：三篇教程讲完了什么，没讲什么' },
    { file: '01-pipeline.html',   num: '1',  title: '整机前向：从 token 到 logits' },
    { file: '02-block.html',      num: '2',  title: '块内：MLA 的吸收与 MoE 的路由' },
    { file: '02a-mla-moe-math.html', num: '2a', title: '第 2 章数学详解：√d_k、KV 账与负载均衡', label: '第 2 章 · 数学详解' },
    { file: '03-tying.html',      num: '3',  title: '权重共享：\(W_{lm}=E^{\top}\) 到底省了什么' },
    { file: '04-mtp.html',        num: '4',  title: '多 token 预测：索引、权重与投机解码' },
    { file: '05-loss.html',       num: '5',  title: '三项损失合成：每个位置被算了几次' },
    { file: '06-budget.html',     num: '6',  title: '参数与显存：把 30M 和 671B 都数出来' },
    { file: '07-trainer.html',    num: '7',  title: '训练器：累积、退火与混合精度' },
    { file: '08-data.html',       num: '8',  title: '数据与损失口径：50,259、-100 与分母' },
    { file: '09-sampling.html',   num: '9',  title: '采样：温度是指数倾斜，top-k 是投影' },
    { file: '10-pg.html',         num: '10', title: '从策略梯度到组相对优势' },
    { file: '11-clip-kl.html',    num: '11', title: 'clip 的梯度与那个 KL 估计器' },
    { file: '12-practice.html',   num: '12', title: '把 GRPO 跑起来：奖励、LoRA 与失败模式' },
    { file: 'a-cheatsheet.html',  num: 'A',  title: '附录 A. 公式链、数字与出处' }
  ]
};
