// 按 Steam AppID 添加个人记录。score、rank、note 均可单独填写。
// 构建游戏清单时保留此文件。这里填写的内容会跟随网页一起展示。
// dimensions 各项按百分制记录，允许超过 100 或使用 '∞'。缺失的项保持空白。
// gameplay 核心玩法，polish 完成度，depth 系统深度，art 视听美术，originality 体系独创性。
const reviews = {
  601150: { // 鬼泣 5
    score: 99,
    dimensions: {gameplay: '∞', polish: 94, depth: '∞', art: 95, originality: '∞'}
  }
};
