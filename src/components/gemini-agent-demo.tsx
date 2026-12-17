'use client';

import { useEffect, useState } from 'react';

/**
 * Gemini Agent 流程演示：连续下指令 → spark 变形为服务图标 → 后台并行执行（Activity）
 * → 敏感操作一键批准 → 次日早间简报。
 * 纯 SVG + CSS 过渡，无外部依赖；支持中英文、深浅色主题、移动端自适应与 reduced-motion。
 */
export function GeminiAgentDemo({ lang = 'zh' }: { lang?: 'zh' | 'en' }) {
  const en = lang === 'en';
  const t = (zh: string, eng: string) => (en ? eng : zh);

  // 0 指令 / 1 服务 / 2 并行执行 / 3 批准 / 4 次日简报
  const STEPS = 5;
  const [step, setStep] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      setReduced(mq.matches);
      if (mq.matches) setStep(STEPS - 1);
    };
    apply();
    mq.addEventListener?.('change', apply);
    return () => mq.removeEventListener?.('change', apply);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const timer = setTimeout(
      () => setStep((s) => (s + 1) % STEPS),
      step === 0 ? 2600 : 2800
    );
    return () => clearTimeout(timer);
  }, [reduced, step]);

  const on = (n: number) => (reduced ? true : step >= n);
  const cur = (n: number) => (reduced ? false : step === n);
  const cls = (n: number) =>
    `gad-fade ${on(n) ? 'gad-in' : ''} ${cur(n) ? 'gad-now' : ''} ${reduced ? 'gad-static' : ''}`;

  const services = [
    { name: 'Gmail', x: 62 },
    { name: 'Calendar', x: 156 },
    { name: 'Maps', x: 252 },
    { name: 'Docs', x: 336 },
  ];

  const activity = [
    t('搜索 12 封航班确认邮件…', 'Searching 12 flight confirmation emails…'),
    t('比对日历空档并锁定 14:00 会议…', 'Checking calendar gaps, booking 14:00 slot…'),
    t('规划机场到会场路线…', 'Planning airport → venue route…'),
    t('起草行程文档…', 'Drafting itinerary doc…'),
  ];

  const stepLabels = en
    ? ['Prompt', 'Services', 'Parallel', 'Approve', 'Brief']
    : ['下指令', '调用服务', '并行执行', '批准操作', '次日简报'];

  const tpl = `
    .gad-fg { fill: hsl(var(--foreground)); }
    .gad-muted { fill: hsl(var(--muted-foreground)); }
    .gad-brand { fill: hsl(var(--brand)); }
    .gad-card { fill: hsl(var(--card)); stroke: hsl(var(--border)); }
    .gad-muted-bg { fill: hsl(var(--muted)); }
    .gad-brand-soft { fill: hsl(var(--brand) / 0.12); }
    .gad-stroke-brand { stroke: hsl(var(--brand)); }
    .gad-stroke-border { stroke: hsl(var(--border)); }
    .gad-stroke-ok { stroke: hsl(152 60% 40%); }
    .gad-ok { fill: hsl(152 60% 40%); }
    .gad-ok-bg { fill: hsl(152 60% 40% / 0.14); }
    .gad-text { font-family: ui-sans-serif, system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif; }
    .gad-fade { opacity: 0; transition: opacity .5s ease, transform .5s ease; }
    .gad-fade.gad-in { opacity: 1; }
    .gad-fade.gad-now { opacity: 1; }
    .gad-slide { transform: translateY(6px); }
    .gad-fade.gad-in.gad-slide { transform: translateY(0); }
    .gad-static { transition: none !important; }
    .gad-typing { opacity: .35; animation: gad-blink 1s steps(2) infinite; }
    .gad-spin { transform-origin: 48px 58px; animation: gad-pulse 1.4s ease-in-out infinite; }
    @keyframes gad-blink { 50% { opacity: 1; } }
    @keyframes gad-pulse { 0%,100% { transform: scale(.92); opacity:.75; } 50% { transform: scale(1.08); opacity:1; } }
    @media (prefers-reduced-motion: reduce) {
      .gad-fade { transition: none; }
      .gad-typing, .gad-spin { animation: none; }
    }
  `;

  return (
    <figure className="my-8 max-w-full overflow-hidden rounded-2xl border border-border bg-card p-3 sm:p-5 shadow-sm">
      <style>{tpl}</style>
      <svg
        viewBox="0 0 800 340"
        width="100%"
        role="img"
        aria-label={t(
          'Gemini Agent 流程图：用户在 Agent 标签页下达连续指令，Agent 调用 Gmail、Calendar、Maps 等服务并行执行，敏感操作需一键批准，次日早上生成简报。',
          'Gemini Agent flow: the user issues a prompt in the Agent tab, the agent calls Gmail, Calendar and Maps in parallel, sensitive actions need one-tap approval, and a morning brief is delivered next day.'
        )}
        style={{ display: 'block', height: 'auto', maxWidth: '100%' }}
      >
        <title>
          {t('Gemini Agent 工作流程图', 'Gemini Agent workflow')}
        </title>

        {/* 左侧：Gemini 应用聊天栏 */}
        <rect x="12" y="12" width="388" height="276" rx="16" className="gad-card" strokeWidth="1.2" />
        {/* 顶栏 */}
        <circle cx="40" cy="40" r="12" className={on(1) ? 'gad-brand' : 'gad-muted-bg'} />
        <text x="40" y="44" textAnchor="middle" fontSize="11" fontWeight="700" className="gad-text" fill={on(1) ? '#fff' : 'hsl(var(--foreground))'}>
          ✦
        </text>
        <text x="60" y="44" fontSize="13" fontWeight="600" className="gad-text gad-fg">
          Gemini
        </text>
        <rect x="130" y="30" width="66" height="20" rx="10" className="gad-brand-soft" />
        <text x="163" y="44" textAnchor="middle" fontSize="11" className="gad-text gad-brand" fontWeight="600">
          {t('Agent', 'Agent')}
        </text>

        {/* 步骤 0：用户指令气泡 */}
        <g className={cls(0)}>
          <rect x="150" y="68" width="236" height="44" rx="12" className="gad-brand-soft" />
          <text x="162" y="86" fontSize="11.5" className="gad-text gad-fg">
            {t('帮我安排周五去上海的行程，', 'Plan my Friday trip to Shanghai,')}
          </text>
          <text x="162" y="102" fontSize="11.5" className="gad-text gad-fg">
            {t('早上再给我一份简报。', 'and send me a brief in the morning.')}
          </text>
        </g>

        {/* 步骤 1：spark 变形为服务图标 */}
        <g className={cls(1)}>
          <g className="gad-spin" style={reduced ? undefined : { transformOrigin: '48px 58px' }}>
            <circle cx="48" cy="58" r="13" className="gad-brand" />
            <text x="48" y="62" textAnchor="middle" fontSize="13" fill="#fff" className="gad-text">✦</text>
          </g>
          {services.map((s, i) => (
            <g key={s.name}>
              <line
                x1="64"
                y1="58"
                x2={s.x + 30}
                y2="58"
                strokeDasharray="3 3"
                className="gad-stroke-brand"
                strokeWidth="1.2"
                opacity="0.6"
              />
              <rect
                x={s.x}
                y="44"
                width="64"
                height="28"
                rx="14"
                className="gad-card"
                strokeWidth="1.2"
                style={{ animationDelay: `${i * 0.12}s` }}
              />
              <text x={s.x + 32} y="62" textAnchor="middle" fontSize="11" className="gad-text gad-fg" fontWeight="500">
                {s.name}
              </text>
            </g>
          ))}
        </g>

        {/* 步骤 2：Agent 回复 + 任务卡片 */}
        <g className={cls(2)}>
          <rect x="28" y="98" width="300" height="96" rx="12" className="gad-brand-soft" />
          <text x="40" y="118" fontSize="11.5" className="gad-text gad-fg" fontWeight="600">
            {t('已拆解为 4 个并行任务', 'Split into 4 parallel tasks')}
          </text>
          {activity.map((a, i) => (
            <g key={i} className={cls(2)} style={{ transitionDelay: `${i * 0.15}s` }}>
              <circle cx="46" cy={136 + i * 14} r="3" className="gad-brand" />
              <text x="56" y={139 + i * 14} fontSize="10.5" className="gad-text gad-muted">
                {a}
              </text>
            </g>
          ))}
        </g>

        {/* 步骤 4：次日早间简报 */}
        <g className={cls(4)}>
          <rect x="28" y="196" width="356" height="80" rx="12" className="gad-card" strokeWidth="1.2" />
          <rect x="28" y="196" width="6" height="80" rx="3" className="gad-brand" />
          <text x="44" y="216" fontSize="11.5" fontWeight="700" className="gad-text gad-brand">
            {t('☀ 7:00 早间简报', '☀ 7:00 Morning Brief')}
          </text>
          <text x="44" y="234" fontSize="10.5" className="gad-text gad-fg">
            {t('• 周五 上海：晴 18–25°C，航班 MU5101 08:40', '• Fri Shanghai: sunny 18–25°C, MU5101 08:40')}
          </text>
          <text x="44" y="249" fontSize="10.5" className="gad-text gad-fg">
            {t('• 14:00 会议已确认，路线与资料已附上', '• 14:00 meeting confirmed, route & docs attached')}
          </text>
          <text x="44" y="264" fontSize="10.5" className="gad-text gad-muted">
            {t('• 无需你操作，一切就绪', '• Nothing to do — all set')}
          </text>
        </g>

        {/* 右侧：Activity / 审批面板 */}
        <rect x="412" y="12" width="376" height="276" rx="16" className="gad-card" strokeWidth="1.2" />
        <text x="430" y="40" fontSize="12" fontWeight="700" className="gad-text gad-fg">
          {t('Activity 后台执行', 'Activity · background')}
        </text>
        <circle cx="760" cy="36" r="4" className="gad-ok" />

        {/* 执行列表 */}
        {activity.map((a, i) => (
          <g key={i} className={cls(2)} style={{ transitionDelay: `${i * 0.18}s` }}>
            <rect x="430" y={54 + i * 32} width="340" height="26" rx="8" className="gad-muted-bg" />
            <circle cx="446" cy={67 + i * 32} r="6" className="gad-ok-bg" />
            <path
              d={`M443 ${67 + i * 32} l2 2 l4 -4`}
              fill="none"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="gad-stroke-ok"
            />
            <text x="460" y={71 + i * 32} fontSize="10.5" className="gad-text gad-fg">
              {a}
            </text>
          </g>
        ))}

        {/* 步骤 3：敏感操作一键批准（reduced-motion 下直接展示已批准终态） */}
        {(reduced ? false : step === 3) && (
        <g className={cls(3)}>
          <rect x="430" y="190" width="340" height="84" rx="12" className="gad-card gad-stroke-brand" strokeWidth="1.4" />
          <text x="444" y="212" fontSize="11.5" fontWeight="700" className="gad-text gad-fg">
            {t('需要你的批准', 'Approval needed')}
          </text>
          <text x="444" y="229" fontSize="10.5" className="gad-text gad-muted">
            {t('将以你的名义发送行程邮件给 3 位同事', 'Will email the itinerary to 3 colleagues as you')}
          </text>
          <rect x="444" y="240" width="88" height="24" rx="8" className="gad-brand" />
          <text x="488" y="256" textAnchor="middle" fontSize="11" fill="#fff" fontWeight="600" className="gad-text">
            {t('一键批准', 'Approve')}
          </text>
          <rect x="542" y="240" width="70" height="24" rx="8" className="gad-card" strokeWidth="1.2" />
          <text x="577" y="256" textAnchor="middle" fontSize="11" className="gad-text gad-fg">
            {t('修改', 'Edit')}
          </text>
          {/* 点击指针示意 */}
          <g>
            <path d="M506 252 l0 16 l4 -4 l3 6 l3 -2 l-3 -6 l5 0 z" className="gad-fg" />
            <circle cx="488" cy="252" r="14" fill="none" className="gad-stroke-brand" strokeWidth="1.2" opacity="0.5" />
          </g>
        </g>
        )}

        {/* 已批准态 */}
        <g className={cls(4)}>
          <rect x="430" y="190" width="340" height="60" rx="12" className="gad-ok-bg" />
          <text x="446" y="214" fontSize="11.5" fontWeight="700" className="gad-text" fill="hsl(152 60% 40%)">
            {t('✓ 已批准并发送', '✓ Approved & sent')}
          </text>
          <text x="446" y="232" fontSize="10.5" className="gad-text gad-muted">
            {t('记录已写入 Activity，可随时回溯', 'Logged in Activity for later review')}
          </text>
        </g>

        {/* 底部步骤指示 */}
        {stepLabels.map((label, i) => {
          const active = reduced ? false : step === i;
          const done = reduced ? true : step >= i;
          return (
            <g key={label}>
              <circle cx={92 + i * 152} cy="314" r="5" className={active ? 'gad-brand' : done ? 'gad-ok' : 'gad-muted-bg'} />
              <text
                x={104 + i * 152}
                y="318"
                fontSize="11"
                className={`gad-text ${active ? 'gad-brand' : done ? 'gad-fg' : 'gad-muted'}`}
                fontWeight={active ? 700 : 500}
              >
                {`${i + 1}. ${label}`}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-3 text-center text-sm text-muted-foreground">
        {t(
          '图示：在 Gemini 应用的 Agent 标签页连续下指令， Gemini Agent 调用 Gmail、Calendar、Maps 等服务并行执行；发送邮件等敏感操作需你一键批准，次日清晨自动送达简报。',
          'Figure: issue prompts in the Agent tab of the Gemini app; Gemini Agent calls Gmail, Calendar, Maps and more in parallel. Sensitive actions such as sending email need one-tap approval, and a morning brief arrives the next day.'
        )}
      </figcaption>
    </figure>
  );
}
