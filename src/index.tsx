import { Hono } from 'hono'
import { renderer } from './renderer'
import api from './routes/api'

type Bindings = { DB: D1Database }

const app = new Hono<{ Bindings: Bindings }>()

app.route('/api', api)

app.use(renderer)

app.get('*', (c) => {
  return c.render(
    <div class="screen" id="boot-screen" style="display:grid;place-items:center">
      <div class="aura" />
      <div style="text-align:center;position:relative;z-index:1">
        <div class="boot-mark">Xproperty<span>Hub</span></div>
        <div class="boot-sub">မန္တလေး မြေကွက် များ ရှာဖွေနေသည်…</div>
        <div class="boot-orb" />
      </div>
    </div>,
  )
})

export default app
