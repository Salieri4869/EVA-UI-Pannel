/* ROE破动画延迟：ROE 从外部切内部时把按钮抬起延后到数码管进倒计时那一刻。
   参考 EVA:破 33分17秒，动画顺序：
     ① 点内部 → 保持外部抬起 / 内部落下，斑马条不动（ROE 外部默认无斑马条）
     ② 数码管全亮 8888 → 外部斑马条闪一下
     ③ 进入乱码 → 斑马条收起、DANGER 抬起（由主脚本 bootDangerPop 负责）
     ④ 定格 5:00.00 → 内部才抬起、外部才落下
   ⛔ 只管按钮视觉锁与斑马条闪动，不改 mode / DANGER / 数码管 / 配置存储。
   仅在配置抽屉「ROE破动画延迟」开启时上锁；默认关闭时所有方法均为透传。 */
(function(){
  'use strict';

  let locked = false;

  function els(){
    return {
      ext: document.getElementById('modeExternal'),
      int: document.getElementById('modeInternal')
    };
  }
  function enabled(){
    return !!(window.EVA_CFG && window.EVA_CFG.roeBreakDelay);
  }

  /* 尝试上锁；cond 由主脚本给出（roe / 非 EVA05 / 倒计时视图 / 非归零重开） */
  function tryLock(cond){
    locked = enabled() && !!cond;
    return locked;
  }
  function isLocked(){
    return locked;
  }

  /* 清锁：去 class；was 为真且当前是内部时，就地同步按钮（非 render 路径用）。
     调用点：applyMode 离开内部、syncCountdown 切时钟视图、startCountdown ④ 定格、onInternalClick 未上锁。
     ⛔ 清锁只改按钮视觉（active/inactive + delay-ext），DANGER / bar / 标题仍按真实 mode。 */
  function clear(internal){
    const was = locked;
    locked = false;
    const e = els();
    if (e.ext) e.ext.classList.remove('delay-ext','zeb-flash');
    if (was && internal && e.ext && e.int){
      e.ext.classList.remove('active'); e.ext.classList.add('inactive');
      e.int.classList.add('active');    e.int.classList.remove('inactive');
    }
  }
  /* 配置变更时调用：刚关掉「ROE破动画延迟」就撤销可能残留的启动期锁 */
  function clearIfDisabled(internal){
    if (!enabled()) clear(internal);
  }

  function flash(){
    if (!locked) return;
    const e = els();
    if (e.ext) e.ext.classList.add('zeb-flash');
  }
  function unflash(){
    const e = els();
    if (e.ext) e.ext.classList.remove('zeb-flash');
  }

  /* render 用：锁定期间按钮视觉按外部算；斑马条压掉，只在 8888 那一下由 flash 放开 */
  function visualInternal(internal){
    return locked ? false : internal;
  }
  function syncClass(){
    const e = els();
    if (e.ext) e.ext.classList.toggle('delay-ext', locked);
  }

  window.EVARoeDelay = {
    tryLock, isLocked, clear, clearIfDisabled,
    flash, unflash, visualInternal, syncClass
  };
})();
