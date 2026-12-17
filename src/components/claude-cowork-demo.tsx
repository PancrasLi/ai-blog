'use client';

import { useEffect, useState } from 'react';

/**
 * Claude Cowork 流程演示：用户描述目标 → 拆解子任务并由子智能体并行执行
 * → 生成交付文件 → 在 Projects 中沉淀 / 通过计划任务周期执行。
 * 纯 SVG + CSS 动画，无外部依赖；支持中英文、深浅色主题、移动端自适应与 reduced-motion。
 */
export function CoworkDemo({ lang = 'zh' }: { lang?: 'zh' | 'en' }) {
  const en = lang === 'en';
  const t = (zh: string, eng: string) => (en ? eng : zh);

  // 0 描述目标 / 1 拆解并行 / 2 交付文件 / 3 计划任务
  const STEPS = 4;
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
      step === 0 ? 2600 : 3000
    );
    return () => clearTimeout(timer);
  }, [reduced, step]);

  const on = (n: number) => (reduced ? true : step >= n);
  const cls = (n: number) =>
    `cw-fade ${on(n) ? 'cw-in' : ''} ${reduced ? 'cw-static' : ''}`;

  const subtasks = [
    {
      title: t('资料整理', 'Gather sources'),
      agent: t('子智能体 A', 'Sub-agent A'),
      line: t('读取 14 份访谈记录', 'Read 14 interview notes'),
    },
    {
      title: t('数据分析', 'Analyze data'),
      agent: t('子智能体 B', 'Sub-agent B'),
      line: t('归纳 5 个核心痛点', 'Cluster 5 key pain points'),
    },
    {
      title: t('撰写成稿', 'Draft output'),
      agent: t('子智能体 C', 'Sub-agent C'),
      line: t('生成汇报与图表', 'Write report & charts'),
    },
  ];

  const deliverables = [
    { name: 'report.md', desc: t('分析报告', 'Analysis report') },
    { name: 'slides.pptx', desc: t('汇报演示', 'Slide deck') },
    { name: 'data.xlsx', desc: t('原始数据表', 'Data table') },
  ];

  const stepLabels = en
    ? ['Goal', 'Parallel', 'Deliverables', 'Schedule']
    : ['描述目标', '拆解并行', '交付文件', '周期执行'];

  const tpl = `
    .cw-fg { fill: hsl(var(--foreground)); }
    .cw-muted { fill: hsl(var(--muted-foreground)); }
    .cw-brand { fill: hsl(var(--brand)); }
    .cw-card { fill: hsl(var(--card)); stroke: hsl(var(--border)); }
    .cw-muted-bg { fill: hsl(var(--muted)); }
    .cw-brand-soft { fill: hsl(var(--brand) / 0.12); }
    .cw-stroke-brand { stroke: hsl(var(--brand)); }
    .cw-ok { fill: hsl(152 60% 40%); }
    .cw-ok-bg { fill: hsl(152 60% 40% / 0.14); }
    .cw-text { font-family: ui-sans-serif, system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif; }
    .cw-fade { opacity: 0; transition: opacity .55s ease, transform .55s ease; transform: translateY(6px); }
    .cw-fade.cw-in { opacity: 1; transform: translateY(0); }
    .cw-static { transition: none !important; transform: none !important; }
    .cw-bar { transform-box: fill-box; transform-origin: left center; animation: cw-grow 2.2s ease-in-out infinite; }
    .cw-d1 { animation-delay: .15s; }
    .cw-d2 { animation-delay: .45s; }
    .cw-loop { animation: cw-rotate 6s linear infinite; transform-box: fill-box; transform-origin: center; }
    @keyframes cw-grow { 0% { transform: scaleX(.15); } 50% { transform: scaleX(.95); } 100% { transform: scaleX(.15); } }
    @keyframes cw-rotate { to { transform: rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) {
      .cw-fade { transition: none; transform: none; }
      .cw-bar { animation: none; transform: none; }
      .cw-loop { animation: none; }
    }
  `;

  return (
    <figure className="my-8 max-w-full overflow-hidden rounded-2xl border border-border bg-card p-3 sm:p-5 shadow-sm">
      <style>{tpl}</style>
      <svg
        viewBox="0 0 800 360"
        width="100%"
        role="img"
        aria-label={t(
          'Claude Cowork 流程图：用户描述目标后，Cowork 将任务拆解给多个子智能体并行执行，生成报告、演示文稿与数据表等交付文件，并可在 Projects 中沉淀或设为计划任务周期执行。',
          'Claude Cowork flow: the user describes a goal, Cowork splits it into subtasks run in parallel by sub-agents, produces deliverables such as a report, deck and spreadsheet, and can save them in Projects or run them on a schedule.'
        )}
        style={{ display: 'block', height: 'auto', maxWidth: '100%' }}
      >
        <title>{t('Claude Cowork 工作流程图', 'Claude Cowork workflow')}</title>

        {/* 目标输入框 */}
        <rect x="12" y="12" width="776" height="56" rx="14" className="cw-brand-soft" />
        <circle cx="40" cy="40" r="10" className="cw-brand" />
        <text x="40" y="44" textAnchor="middle" fontSize="11" fill="#fff" className="cw-text">✳</text>
        <text x="60" y="37" fontSize="11.5" fontWeight="700" className="cw-text cw-fg">
          {t('你描述目标', 'You describe the goal')}
        </text>
        <text x="60" y="55" fontSize="11.5" className="cw-text cw-fg">
          {t(
            '“把 14 份用户访谈整理成一份汇报演示，附上数据表。”',
            '“Turn 14 user interviews into a presentation deck with a data table.”'
          )}
        </text>

        {/* 步骤 0：Cowork 拆解中提示 */}
        <g className={cls(0)}>
          <rect x="300" y="80" width="200" height="26" rx="13" className="cw-card" strokeWidth="1.2" />
          <text x="400" y="97" textAnchor="middle" fontSize="11" className="cw-text cw-brand" fontWeight="600">
            {t('Cowork 正在规划步骤…', 'Cowork is planning steps…')}
          </text>
        </g>

        {/* 子智能体并行卡片 */}
        {subtasks.map((s, i) => {
          const x = 12 + i * 264;
          return (
            <g key={i} className={cls(1)} style={{ transitionDelay: `${i * 0.12}s` }}>
              <rect x={x} y="116" width="248" height="92" rx="14" className="cw-card" strokeWidth="1.2" />
              <rect x={x + 12} y="128" width="72" height="20" rx="10" className="cw-brand-soft" />
              <text x={x + 48} y="142" textAnchor="middle" fontSize="10" className="cw-text cw-brand" fontWeight="600">
                {s.agent}
              </text>
              <text x={x + 92} y="142" fontSize="11.5" fontWeight="700" className="cw-text cw-fg">
                {s.title}
              </text>
              <text x={x + 14} y="166" fontSize="11" className="cw-text cw-muted">
                {s.line}
              </text>
              <rect x={x + 14} y="180" width="220" height="8" rx="4" className="cw-muted-bg" />
              <rect
                x={x + 14}
                y="180"
                width="220"
                height="8"
                rx="4"
                className={`cw-brand ${reduced ? '' : `cw-bar cw-d${i}`}`}
              />
              <text x={x + 14} y="200" fontSize="10" className="cw-text cw-muted">
                {on(2) ? t('✓ 已完成', '✓ Done') : t('并行执行中…', 'Running in parallel…')}
              </text>
            </g>
          );
        })}

        {/* 步骤 2：交付文件 */}
        <g className={cls(2)}>
          <rect x="12" y="222" width="470" height="96" rx="14" className="cw-card" strokeWidth="1.2" />
          <text x="28" y="244" fontSize="11.5" fontWeight="700" className="cw-text cw-fg">
            {t('生成的交付文件', 'Deliverables')}
          </text>
          {deliverables.map((d, i) => {
            const x = 28 + i * 148;
            return (
              <g key={d.name}>
                <rect x={x} y="256" width="136" height="50" rx="10" className="cw-muted-bg" />
                <rect x={x + 10} y="264" width="22" height="26" rx="4" className="cw-card" strokeWidth="1.2" />
                <path d={`M${x + 14} 272 h14 M${x + 14} 278 h14 M${x + 14} 284 h9`} className="cw-stroke-brand" strokeWidth="1.4" strokeLinecap="round" />
                <text x={x + 40} y="276" fontSize="11" fontWeight="600" className="cw-text cw-fg">
                  {d.name}
                </text>
                <text x={x + 40} y="292" fontSize="10" className="cw-text cw-muted">
                  {d.desc}
                </text>
              </g>
            );
          })}
        </g>

        {/* 步骤 3：Projects / 计划任务 */}
        <g className={cls(3)}>
          <rect x="494" y="222" width="294" height="96" rx="14" className="cw-card cw-stroke-brand" strokeWidth="1.4" />
          <g className={reduced ? undefined : 'cw-loop'}>
            <path
              d="M518 250 a9 9 0 1 1 2.6 6.4"
              fill="none"
              className="cw-stroke-brand"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path d="M519 243 l1.5 7 l-7 1" fill="none" className="cw-stroke-brand" strokeWidth="1.8" strokeLinecap="round" />
          </g>
          <text x="536" y="248" fontSize="11.5" fontWeight="700" className="cw-text cw-fg">
            {t('计划任务 · 每周一 9:00', 'Scheduled · Mondays 9:00')}
          </text>
          <text x="510" y="268" fontSize="10.5" className="cw-text cw-muted">
            {t('新访谈录入后，自动重跑并更新汇报', 'Re-runs and refreshes the deck when new notes arrive')}
          </text>
          <rect x="510" y="280" width="60" height="20" rx="10" className="cw-brand-soft" />
          <text x="540" y="294" textAnchor="middle" fontSize="10" className="cw-text cw-brand" fontWeight="600">
            Projects
          </text>
          <rect x="578" y="280" width="78" height="20" rx="10" className="cw-ok-bg" />
          <text x="617" y="294" textAnchor="middle" fontSize="10" className="cw-text" fill="hsl(152 60% 40%)" fontWeight="600">
            {t('已保存成果', 'Saved output')}
          </text>
        </g>

        {/* 底部步骤指示 */}
        {stepLabels.map((label, i) => {
          const active = reduced ? false : step === i;
          const done = reduced ? true : step >= i;
          return (
            <g key={label}>
              <circle cx={128 + i * 184} cy="338" r="5" className={active ? 'cw-brand' : done ? 'cw-ok' : 'cw-muted-bg'} />
              <text
                x={140 + i * 184}
                y="342"
                fontSize="11"
                className={`cw-text ${active ? 'cw-brand' : done ? 'cw-fg' : 'cw-muted'}`}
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
          '图示：描述目标后，Claude Cowork 将任务拆解给多个子智能体并行执行，直接产出报告、演示文稿与数据表；成果可沉淀到 Projects，也能设为计划任务按周自动重跑。',
          'Figure: describe a goal and Claude Cowork splits it into parallel subtasks run by sub-agents, producing a report, deck and spreadsheet. Outputs can live in Projects and re-run on a weekly schedule.'
        )}
      </figcaption>
    </figure>
  );
}
