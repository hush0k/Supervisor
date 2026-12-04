// Demo-режим: имитация бэкенда прямо в браузере (без сервера).
// Включается переменной VITE_MOCK=true. Данные живут в памяти и сбрасываются при перезагрузке страницы.
// Вход: любой логин и любой пароль. Роль зависит от логина:
//   "user..." -> user, "head..." -> head, "admin..." -> admin, всё остальное -> supervisor.

const day = 86400000
const iso = (offsetDays = 0) => new Date(Date.now() + offsetDays * day).toISOString().slice(0, 10)
const isoFull = (offsetDays = 0) => new Date(Date.now() + offsetDays * day).toISOString()

const positions = [
    { id: 1, name: 'Менеджер', head_of_group: false },
    { id: 2, name: 'Бригадир', head_of_group: true },
    { id: 3, name: 'Аналитик', head_of_group: false },
    { id: 4, name: 'Инженер', head_of_group: false },
]

const mkUser = (id, login, first_name, last_name, role, position_id, salary, bonus = 0) => ({
    id, login, first_name, last_name, role, position_id, salary, bonus,
    date_of_birth: '1992-05-14',
    company_id: 1,
    avatar_url: null,
    position: positions.find(p => p.id === position_id) ?? null,
    created_at: isoFull(-200),
    updated_at: isoFull(-10),
})

const users = [
    mkUser(1, 'supervisor', 'Алия', 'Нурланова', 'supervisor', 1, 900000, 120000),
    mkUser(2, 'head', 'Данияр', 'Сейткали', 'head', 2, 650000, 80000),
    mkUser(3, 'user1', 'Асель', 'Мукашева', 'user', 3, 480000, 40000),
    mkUser(4, 'user2', 'Ерлан', 'Тулеев', 'user', 4, 520000, 55000),
    mkUser(5, 'user3', 'Мадина', 'Касымова', 'user', 4, 500000, 30000),
    mkUser(6, 'user4', 'Тимур', 'Абенов', 'user', 3, 470000, 25000),
]

const company = {
    id: 1,
    owner_id: 1,
    name: 'Supervisor Demo',
    logo: null,
    description: 'Демонстрационная компания. Данные не сохраняются и не отправляются на сервер.',
    date_established: '2020-01-15',
    created_at: isoFull(-400),
    updated_at: isoFull(-30),
}

const cities = ['almaty', 'astana', 'shymkent', 'karaganda', 'aktobe']
let taskSeq = 0
const mkTask = (name, description, step, priority, deadlineOffset, payment, extra = {}) => {
    taskSeq += 1
    return {
        id: taskSeq,
        name, description,
        deadline: iso(deadlineOffset),
        is_active: true,
        task_type: 'solo',
        payment,
        head_payment: null,
        city: cities[taskSeq % cities.length],
        priority,
        group_size_limit: null,
        duration: Math.max(1, Math.ceil(Math.abs(deadlineOffset) / 7)),
        task_step: step,
        completed_at: ['completed', 'verified'].includes(step) ? iso(deadlineOffset - 1) : null,
        verified_at: step === 'verified' ? iso(deadlineOffset) : null,
        executors_ids: [],
        accessed_users_ids: [3, 4, 5, 6],
        ...extra,
    }
}

const tasks = [
    mkTask('Подготовить квартальный отчёт', 'Собрать данные по продажам и оформить отчёт для руководства.', 'available', 'high', 7, 150000),
    mkTask('Обновить прайс-лист', 'Актуализировать цены по всем городам присутствия.', 'available', 'medium', 14, 90000),
    mkTask('Аудит склада в Астане', 'Провести инвентаризацию и сверить остатки с учётной системой.', 'available', 'critical', 3, 220000),
    mkTask('Провести обучение новых сотрудников', 'Организовать двухдневный онбординг для новичков.', 'available', 'low', 21, 70000),
    mkTask('Монтаж оборудования на объекте', 'Групповая задача: установка и запуск линии.', 'available', 'high', 10, 400000,
        { task_type: 'group', head_payment: 120000, group_size_limit: 4, city: 'karaganda' }),
    mkTask('Интеграция с CRM', 'Настроить выгрузку заявок в CRM.', 'in_progress', 'high', 5, 260000, { executors_ids: [3], accessed_users_ids: [3] }),
    mkTask('Редизайн страницы заказа', 'Обновить макеты и передать в разработку.', 'in_progress', 'medium', 9, 180000, { executors_ids: [4], accessed_users_ids: [4] }),
    mkTask('Ремонт вентиляции в офисе', 'Групповая задача: диагностика и замена фильтров.', 'in_progress', 'medium', 6, 300000,
        { task_type: 'group', head_payment: 90000, group_size_limit: 3, executors_ids: [2, 5, 6], accessed_users_ids: [2, 5, 6], city: 'almaty' }),
    mkTask('Анализ оттока клиентов', 'Выявить причины оттока за последние 6 месяцев.', 'completed', 'high', -1, 200000, { executors_ids: [6], accessed_users_ids: [6] }),
    mkTask('Составить регламент закупок', 'Описать процесс согласования закупок.', 'completed', 'medium', -2, 110000, { executors_ids: [3], accessed_users_ids: [3] }),
    mkTask('Миграция данных в новую БД', 'Перенос исторических данных без простоя.', 'verified', 'critical', -10, 350000, { executors_ids: [4], accessed_users_ids: [4] }),
    mkTask('Закупка канцелярии', 'Заказать и принять канцтовары на квартал.', 'verified', 'low', -20, 40000, { executors_ids: [5], accessed_users_ids: [5] }),
    mkTask('Подготовка презентации для инвесторов', 'Слайды и финансовая модель.', 'verified', 'high', -30, 280000, { executors_ids: [3], accessed_users_ids: [3] }),
    mkTask('Обновление договоров с поставщиками', 'Не уложились в срок.', 'failed', 'medium', -15, 120000, { executors_ids: [6], accessed_users_ids: [6] }),
]

const pointsHistory = tasks
    .filter(t => t.task_step === 'verified')
    .map((t, i) => ({
        id: i + 1,
        task_id: t.id,
        user_id: t.executors_ids[0],
        period_date: t.verified_at.slice(0, 7) + '-01',
        deadline: t.deadline,
        completed_at: t.completed_at,
        delay_days: 0,
        difficulty_multiplier: 1.2,
        deadline_multiplier: 1.0,
        raw_points: t.payment / 10000,
        points: Math.round(t.payment / 10000),
        earned_amount: t.payment,
        calculated_at: isoFull(-5 - i),
    }))

// ---------- helpers ----------
const currentUserId = () => Number(localStorage.getItem('mock_user_id')) || 1
const clone = (x) => JSON.parse(JSON.stringify(x))
const withPosition = (u) => ({ ...u, position: positions.find(p => p.id === u.position_id) ?? null })
const ok = (data, status = 200) => ({ status, data: data ?? null })
const notFound = (what = 'Not found') => ({ status: 404, data: { detail: what } })
const taskById = (id) => tasks.find(t => t.id === Number(id))
const stepsOf = (userId, step) =>
    tasks.filter(t => t.task_step === step && (t.executors_ids.includes(userId) || (step === 'verified' && t.executors_ids.includes(userId))))

const monthLabel = (offset) => {
    const d = new Date()
    d.setMonth(d.getMonth() + offset)
    return d.toISOString().slice(0, 7)
}

function leaderboard(params) {
    const rows = users
        .filter(u => u.role !== 'supervisor')
        .map((u, i) => ({
            user_id: u.id,
            user_first_name: u.first_name,
            user_last_name: u.last_name,
            avatar_url: null,
            total_points: [96, 84, 71, 58, 43][i % 5],
            success_rate: [97.5, 92.0, 88.4, 81.2, 76.0][i % 5],
        }))
    const field = params.sort_field || 'total_points'
    const order = params.sort_order === 'asc' ? 1 : -1
    rows.sort((a, b) => (a[field] - b[field]) * order)
    const limit = params.limit ? Number(params.limit) : rows.length
    return rows.slice(0, limit).map((r, i) => ({ ...r, rank_position: i + 1 }))
}

function dashboard(userId) {
    const mine = (step) => tasks.filter(t => t.task_step === step && t.executors_ids.includes(userId)).length
    return {
        tasks_in_progress: mine('in_progress'),
        current_month_points: 64,
        last_month_points: 52,
        leaderboard_position: 2,
        tasks_available: tasks.filter(t => t.task_step === 'available').length,
        tasks_verified: mine('verified') || 3,
        profit_for_period: 420000,
        success_rate: 91.7,
        group_tasks_completed: 2,
        avg_team_size: 3.2,
        group_success_rate: 88.0,
    }
}

function chart(metric) {
    const base = metric === 'total_points' ? 40 : 100000
    const data = Array.from({ length: 12 }, (_, i) => ({
        date: iso(-(11 - i) * 7),
        value: Math.round(base + i * base * 0.08 + ((i * 7) % 5) * base * 0.05),
    }))
    return { metric, data }
}

function overview() {
    const count = (step) => tasks.filter(t => t.task_step === step).length
    const total = tasks.length
    const roles = ['supervisor', 'head', 'user', 'admin']
    const posCount = positions.map(p => ({ position_name: p.name, count: users.filter(u => u.position_id === p.id).length }))
    const totalSalary = users.reduce((s, u) => s + u.salary, 0)
    return {
        company: clone(company),
        employees_count: users.length,
        avg_salary: Math.round(totalSalary / users.length),
        total_salary: totalSalary,
        total_bonus: users.reduce((s, u) => s + (u.bonus || 0), 0),
        tasks_total: total,
        tasks_available: count('available'),
        tasks_in_progress: count('in_progress'),
        tasks_completed: count('completed'),
        tasks_verified: count('verified'),
        tasks_failed: count('failed'),
        success_rate: Math.round((count('verified') / Math.max(1, count('verified') + count('failed'))) * 1000) / 10,
        role_distribution: roles
            .map(role => ({ role, count: users.filter(u => u.role === role).length }))
            .filter(r => r.count > 0),
        position_distribution: posCount.filter(p => p.count > 0),
        monthly_task_stats: [-5, -4, -3, -2, -1, 0].map((o, i) => ({
            month: monthLabel(o), verified: 3 + i, failed: i % 2, completed: 4 + i,
        })),
        monthly_compensation_stats: [-5, -4, -3, -2, -1, 0].map((o, i) => ({
            month: monthLabel(o),
            employees_count: users.length,
            payroll_fund: totalSalary,
            avg_salary: Math.round(totalSalary / users.length),
            bonus_paid: 60000 + i * 15000,
        })),
    }
}

function filterTasks(params) {
    let list = tasks.slice()
    if (params.task_step) list = list.filter(t => t.task_step === params.task_step)
    if (params.priority) list = list.filter(t => t.priority === params.priority)
    if (params.task_type) list = list.filter(t => t.task_type === params.task_type)
    if (params.city) list = list.filter(t => t.city === params.city)
    if (params.search) list = list.filter(t => t.name.toLowerCase().includes(String(params.search).toLowerCase()))
    if (params.sort_field) {
        const dir = params.sort_order === 'desc' ? -1 : 1
        list.sort((a, b) => (a[params.sort_field] > b[params.sort_field] ? 1 : -1) * dir)
    }
    return list.slice(0, params.limit ? Number(params.limit) : list.length)
}

// ---------- routes ----------
// Каждый обработчик получает { id, params, body, userId } и возвращает { status, data }.
const routes = [
    // auth
    ['POST', /^\/auth\/login$/, ({ body }) => {
        const login = String(body?.login || 'supervisor').toLowerCase()
        const found = users.find(u => u.login === login)
        let user = found
        if (!user) {
            const role = login.startsWith('user') ? 'user' : login.startsWith('head') ? 'head'
                : login.startsWith('admin') ? 'admin' : 'supervisor'
            user = users.find(u => u.role === role) ?? users[0]
        }
        localStorage.setItem('mock_user_id', String(user.id))
        return ok({ access_token: 'mock-access', refresh_token: 'mock-refresh', token_type: 'bearer' })
    }],
    ['POST', /^\/auth\/refresh$/, () => ok({ access_token: 'mock-access', refresh_token: 'mock-refresh', token_type: 'bearer' })],
    ['POST', /^\/auth\/register-company$/, ({ body }) => {
        const me = users[0]
        Object.assign(me, {
            login: body?.login || me.login,
            first_name: body?.first_name || me.first_name,
            last_name: body?.last_name || me.last_name,
        })
        if (body?.company_name) company.name = body.company_name
        localStorage.setItem('mock_user_id', '1')
        return ok({ access_token: 'mock-access', refresh_token: 'mock-refresh', token_type: 'bearer' }, 201)
    }],
    ['GET', /^\/auth\/me$/, ({ userId }) => ok(withPosition(users.find(u => u.id === userId) ?? users[0]))],

    // users
    ['GET', /^\/user\/my-employees$/, () => ok(users.map(withPosition))],
    ['POST', /^\/user\/create$/, ({ body }) => {
        const id = Math.max(...users.map(u => u.id)) + 1
        const u = {
            id, login: body.login, first_name: body.first_name, last_name: body.last_name,
            role: body.role || 'user', position_id: body.position_id ?? null,
            salary: body.salary ?? 400000, bonus: body.bonus ?? 0,
            date_of_birth: body.date_of_birth || '1995-01-01', company_id: 1, avatar_url: null,
            created_at: isoFull(), updated_at: isoFull(),
        }
        users.push(u)
        return ok(withPosition(u), 201)
    }],
    ['GET', /^\/user\/(\d+)$/, ({ id }) => {
        const u = users.find(x => x.id === id)
        return u ? ok(withPosition(u)) : notFound('Пользователь не найден')
    }],
    ['PATCH', /^\/user\/(\d+)$/, ({ id, body }) => {
        const u = users.find(x => x.id === id)
        if (!u) return notFound('Пользователь не найден')
        Object.assign(u, body, { updated_at: isoFull() })
        return ok(withPosition(u))
    }],
    ['DELETE', /^\/user\/(\d+)$/, ({ id }) => {
        const i = users.findIndex(x => x.id === id)
        if (i >= 0) users.splice(i, 1)
        return ok(null, 204)
    }],
    ['POST', /^\/user\/(\d+)\/avatar$/, ({ id }) => ok(withPosition(users.find(x => x.id === id) ?? users[0]))],
    ['DELETE', /^\/user\/(\d+)\/avatar$/, ({ id }) => ok(withPosition(users.find(x => x.id === id) ?? users[0]))],
    ['GET', /^\/position\/$/, () => ok(positions)],
    ['POST', /^\/position\/create$/, ({ body }) => {
        const p = { id: Math.max(...positions.map(x => x.id)) + 1, name: body.name, head_of_group: !!body.head_of_group }
        positions.push(p)
        return ok(p, 201)
    }],

    // tasks (порядок важен: специфичные пути выше общего /task/:id)
    ['GET', /^\/task\/$/, ({ params }) => ok(filterTasks(params))],
    ['POST', /^\/task\/create$/, ({ body }) => {
        const t = body?.task_in ?? {}
        taskSeq += 1
        const op = body?.task_operation_in ?? {}
        const created = {
            id: taskSeq, name: t.name, description: t.description, deadline: t.deadline,
            is_active: t.is_active ?? true, task_type: t.task_type || 'solo', payment: t.payment ?? 0,
            head_payment: t.head_payment ?? null, city: t.city || 'almaty', priority: t.priority || 'medium',
            group_size_limit: t.group_size_limit ?? null,
            duration: t.duration ?? Math.max(1, Math.ceil((new Date(t.deadline) - Date.now()) / (7 * day))),
            task_step: 'available', completed_at: null, verified_at: null,
            executors_ids: [], accessed_users_ids: op.accessed_users_ids ?? [],
        }
        tasks.push(created)
        return ok(created, 201)
    }],
    ['GET', /^\/task\/(\d+)\/accessed-users$/, ({ id }) => ok(taskById(id)?.accessed_users_ids ?? [])],
    ['PATCH', /^\/task\/(\d+)\/accessed-users$/, ({ id, body }) => {
        const t = taskById(id)
        if (!t) return notFound('Задача не найдена')
        t.accessed_users_ids = body?.accessed_users_ids ?? []
        return ok(t.accessed_users_ids)
    }],
    ['GET', /^\/task\/(\d+)\/participants$/, ({ id }) => {
        const t = taskById(id)
        if (!t) return notFound('Задача не найдена')
        const pick = (ids) => ids.map(i => users.find(u => u.id === i)).filter(Boolean)
            .map(({ id: uid, first_name, last_name, login }) => ({ id: uid, first_name, last_name, login }))
        return ok({ accessed_users: pick(t.accessed_users_ids), executors: pick(t.executors_ids) })
    }],
    ['POST', /^\/task\/(\d+)\/take$/, ({ id, body, userId }) => {
        const t = taskById(id)
        if (!t) return notFound('Задача не найдена')
        t.task_step = 'in_progress'
        t.executors_ids = [...new Set([userId, ...(body?.executors_ids ?? [])])]
        return ok(t)
    }],
    ['POST', /^\/task\/(\d+)\/complete$/, ({ id }) => {
        const t = taskById(id)
        if (!t) return notFound('Задача не найдена')
        t.task_step = 'completed'
        t.completed_at = iso()
        return ok(t)
    }],
    ['POST', /^\/task\/(\d+)\/verify$/, ({ id }) => {
        const t = taskById(id)
        if (!t) return notFound('Задача не найдена')
        t.task_step = 'verified'
        t.verified_at = iso()
        return ok({ message: 'Задача подтверждена' })
    }],
    ['POST', /^\/task\/(\d+)\/reject$/, ({ id }) => {
        const t = taskById(id)
        if (!t) return notFound('Задача не найдена')
        t.task_step = 'in_progress'
        t.completed_at = null
        return ok({ message: 'Задача отклонена' })
    }],
    ['GET', /^\/task\/(\d+)\/accessed-tasks$/, ({ id }) =>
        ok(tasks.filter(t => t.task_step === 'available' && (t.accessed_users_ids.includes(id) || users.find(u => u.id === id)?.role !== 'user')))],
    ['GET', /^\/task\/(\d+)\/tasks-in-progress$/, ({ id }) => ok(stepsOf(id, 'in_progress'))],
    ['GET', /^\/task\/(\d+)\/tasks-completed$/, ({ id }) => ok(stepsOf(id, 'completed'))],
    ['GET', /^\/task\/(\d+)\/verified-tasks$/, ({ id }) => ok(stepsOf(id, 'verified'))],
    ['GET', /^\/task\/(\d+)$/, ({ id }) => {
        const t = taskById(id)
        return t ? ok(t) : notFound('Задача не найдена')
    }],
    ['PATCH', /^\/task\/(\d+)$/, ({ id, body }) => {
        const t = taskById(id)
        if (!t) return notFound('Задача не найдена')
        Object.assign(t, body)
        return ok(t)
    }],
    ['DELETE', /^\/task\/(\d+)$/, ({ id }) => {
        const i = tasks.findIndex(t => t.id === id)
        if (i >= 0) tasks.splice(i, 1)
        return ok(null, 204)
    }],

    // company / statistics
    ['GET', /^\/company\/my-company\/overview$/, () => ok(overview())],
    ['GET', /^\/company_statistics\/leaderboard\/(\d+)$/, ({ params }) => ok(leaderboard(params))],
    ['GET', /^\/user_statistics\/dashboard\/(\d+)$/, ({ id }) => ok(dashboard(id))],
    ['GET', /^\/user_statistics\/chart\/(\d+)$/, ({ params }) => ok(chart(params.metric || 'total_points'))],
    ['GET', /^\/task_points_history\/all$/, () => ok(pointsHistory)],
    ['GET', /^\/task_points_history\/user\/(\d+)$/, ({ id }) => ok(pointsHistory.filter(h => h.user_id === id))],
]

function parseBody(data) {
    if (!data) return {}
    if (typeof data === 'string') {
        try { return JSON.parse(data) } catch { return {} }
    }
    return data
}

export async function mockAdapter(config) {
    const method = (config.method || 'get').toUpperCase()
    const path = ('/' + String(config.url || '').replace(config.baseURL || '', '')).replace(/\/{2,}/g, '/').split('?')[0]

    for (const [m, re, handler] of routes) {
        if (m !== method) continue
        const match = path.match(re)
        if (!match) continue

        const result = handler({
            id: match[1] ? Number(match[1]) : undefined,
            params: config.params || {},
            body: parseBody(config.data),
            userId: currentUserId(),
        })

        // небольшая задержка, чтобы интерфейс вёл себя как с настоящей сетью
        await new Promise(r => setTimeout(r, 120))

        const response = {
            data: clone(result.data),
            status: result.status,
            statusText: String(result.status),
            headers: {},
            config,
            request: {},
        }
        if (result.status >= 400) {
            const error = new Error(`Mock request failed with status ${result.status}`)
            error.config = config
            error.response = response
            throw error
        }
        return response
    }

    console.warn('[mock api] нет обработчика для', method, path)
    return {
        data: {}, status: 200, statusText: 'OK', headers: {}, config, request: {},
    }
}
