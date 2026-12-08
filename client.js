window.__ModuleLoader__.load({
  id: 'dsh-session-cost',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    /**
     * 元 / 百万 token——deepseek-flash 谷时价目。
     * 峰时（北京工作日 9:00-12:00、14:00-18:00）官方翻倍；tokenUsage 投影只保留
     * 总量、不分时段，所以这里按谷时价估算，界面上标注“估算”。
     */
    const PRICE = {
      uncachedInputTokens: 1,
      cacheReadTokens: 0.02,
      cacheWriteTokens: 1,
      outputTokens: 4,
    }
    const MILLION = 1e6

    // 每个会话行都要一个稳定的 selector：useSessions(selector) 靠 source/selector
    // 标识缓存绑定，每次渲染新建函数会让每一行都重新订阅。
    const selectors = new Map()
    function selectorFor(sessionId) {
      let fn = selectors.get(sessionId)
      if (fn === undefined) {
        fn = state => state.byId[sessionId]
        selectors.set(sessionId, fn)
      }
      return fn
    }

    function costOf(usage) {
      let total = 0
      for (const key of Object.keys(PRICE)) total += (usage[key] || 0) * PRICE[key]
      return total / MILLION
    }

    function formatCost(cost) {
      if (cost >= 1000) return '¥' + (cost / 1000).toFixed(1) + 'k'
      if (cost >= 100) return '¥' + cost.toFixed(0)
      if (cost >= 10) return '¥' + cost.toFixed(1)
      if (cost >= 0.01) return '¥' + cost.toFixed(2)
      return '<¥0.01'
    }

    function describe(usage) {
      const parts = []
      if (usage.uncachedInputTokens) parts.push('未命中 ' + usage.uncachedInputTokens.toLocaleString('zh-CN'))
      if (usage.cacheReadTokens) parts.push('缓存命中 ' + usage.cacheReadTokens.toLocaleString('zh-CN'))
      if (usage.cacheWriteTokens) parts.push('缓存写入 ' + usage.cacheWriteTokens.toLocaleString('zh-CN'))
      if (usage.outputTokens) parts.push('输出 ' + usage.outputTokens.toLocaleString('zh-CN'))
      return parts.join(' · ')
    }

    const STYLE = {
      marginLeft: 6,
      fontSize: 11,
      lineHeight: 1,
      fontVariantNumeric: 'tabular-nums',
      fontFeatureSettings: '"tnum"',
      opacity: 0.7,
      color: 'inherit',
      whiteSpace: 'nowrap',
      pointerEvents: 'none',
      flex: '0 0 auto',
    }

    /** Reads one row's `tokenUsage` summary projection and renders the estimate. */
    function SessionCostRow(props) {
      const row = props.useSessions(selectorFor(props.sessionId))
      const projectionValues = row === undefined || row === null ? undefined : row.projectionValues
      const usage = projectionValues === undefined ? undefined : projectionValues.tokenUsage
      if (usage === undefined || usage === null) return null
      const cost = costOf(usage)
      if (!(cost > 0)) return null
      return h('span', {
        style: STYLE,
        title: '本会话累计约 ' + formatCost(cost) + '（按 deepseek-flash 价目估算）\n' + describe(usage),
      }, formatCost(cost))
    }

    /** Guard for clients whose standard props do not expose useSessions yet. */
    function SessionCost(props) {
      return props.useSessions === undefined ? null : h(SessionCostRow, props)
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('sidebar.session.row.trailing', () => ctx.slots.register({
          name: 'sidebar.session.row.trailing',
          id: 'session-cost',
          order: 30,
        }, SessionCost))
      },
    }
  },
})
