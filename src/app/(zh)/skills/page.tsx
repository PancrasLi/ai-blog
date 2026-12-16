'use client';

import { useState, useMemo, useEffect } from 'react';
import { Search, Sparkles, X, Zap, Star, Download } from 'lucide-react';
import SkillCard from '@/components/SkillCard';

interface SkillData {
  version: string;
  lastUpdated: string;
  totalSkills: number;
  skills: any[];
}

export default function SkillsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [skillsData, setSkillsData] = useState<SkillData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/data/skills.json')
      .then((res) => res.json())
      .then((data) => {
        setSkillsData(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load skills:', err);
        setLoading(false);
      });
  }, []);

  // Extract unique categories
  const categories = useMemo(() => {
    if (!skillsData) return [];
    const cats = [...new Set(skillsData.skills.map((skill) => skill.category))];
    return (cats as string[]).sort();
  }, [skillsData]);

  // Filter and sort skills
  const filteredSkills = useMemo(() => {
    if (!skillsData) return [];
    let filtered = skillsData.skills;

    if (selectedCategory) {
      filtered = filtered.filter((skill) => skill.category === selectedCategory);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (skill: any) =>
          skill.title.toLowerCase().includes(query) ||
          skill.description.toLowerCase().includes(query) ||
          (skill.tags && skill.tags.some((tag: string) => tag.toLowerCase().includes(query)))
      );
    }

    // Sort: featured first, then by rating
    return [...filtered].sort((a, b) => {
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return b.rating - a.rating;
    });
  }, [selectedCategory, searchQuery, skillsData]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-[3px] border-border border-t-brand" />
          <p className="mt-4 text-sm text-muted-foreground">正在加载 Skills…</p>
        </div>
      </div>
    );
  }

  if (!skillsData) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-muted-foreground">加载 Skills 失败，请稍后重试</p>
      </div>
    );
  }

  const totalDownloadsK = (
    skillsData.skills.reduce((sum, s) => sum + s.downloads, 0) / 1000
  ).toFixed(0);

  return (
    <div className="relative min-h-screen py-12">
      {/* 背景光晕 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-80 w-[760px] max-w-full -translate-x-1/2 rounded-full bg-brand/15 blur-[120px]"
      />

      {/* Header */}
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 space-y-3">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.2em] text-brand">
            <Sparkles className="h-3.5 w-3.5" />
            Directory
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            AI <span className="text-gradient">Skills</span>
          </h1>
          <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">
            发现并集成强大的 AI 技能，让智能体拥有更多可能
          </p>
        </div>

        {/* 搜索栏 */}
        <div className="relative mb-5">
          <Search className="absolute left-4 top-1/2 h-4.5 w-4.5 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="搜索技能名称、描述或标签…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="搜索技能"
            className="h-12 w-full rounded-2xl border border-border/70 bg-card/60 pl-11 pr-10 text-sm text-foreground placeholder:text-muted-foreground backdrop-blur-sm transition-all focus:border-brand/50 focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="清空搜索"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* 分类筛选 */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory(null)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ${
              selectedCategory === null
                ? 'bg-gradient-to-r from-brand to-brand-violet text-white shadow-glow-sm'
                : 'border border-border/70 bg-card/60 text-muted-foreground hover:border-brand/40 hover:text-foreground'
            }`}
          >
            全部技能
          </button>
          {categories.map((category) => (
            <button
              type="button"
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ${
                selectedCategory === category
                  ? 'bg-gradient-to-r from-brand to-brand-violet text-white shadow-glow-sm'
                  : 'border border-border/70 bg-card/60 text-muted-foreground hover:-translate-y-0.5 hover:border-brand/40 hover:text-foreground'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* 主内容 */}
      <div className="mx-auto mt-10 max-w-7xl">
        <div className="mb-6 flex items-center justify-between text-sm text-muted-foreground">
          <p>
            共 <span className="font-medium text-foreground">{filteredSkills.length}</span> 个技能
          </p>
          {(searchQuery || selectedCategory) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory(null);
              }}
              className="transition-colors hover:text-brand"
            >
              重置筛选
            </button>
          )}
        </div>

        {/* Skills Grid */}
        {filteredSkills.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSkills.map((skill, index) => (
              <div
                key={skill.id}
                className="animate-fade-up"
                style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
              >
                <SkillCard {...skill} />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/40 py-16">
            <Zap className="mb-4 h-10 w-10 text-muted-foreground/50" />
            <p className="text-center text-sm text-muted-foreground">
              没有找到符合条件的技能
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory(null);
              }}
              className="mt-4 rounded-full border border-border/70 px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-brand/40 hover:text-brand"
            >
              重置筛选
            </button>
          </div>
        )}

        {/* 统计 */}
        <div className="mt-14 grid gap-4 border-t border-border/70 pt-10 sm:grid-cols-3">
          <div className="rounded-2xl border border-border/70 bg-card/50 p-6 text-center backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-brand/40">
            <p className="text-3xl font-bold text-gradient">{skillsData.totalSkills}</p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5" />
              技能总数
            </p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-card/50 p-6 text-center backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-brand/40">
            <p className="text-3xl font-bold text-gradient">
              {skillsData.skills
                .filter((s) => s.featured)
                .reduce((sum, s) => sum + s.rating, 0)
                .toFixed(1)}
            </p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <Star className="h-3.5 w-3.5" />
              精选评分
            </p>
          </div>
          <div className="rounded-2xl border border-border/70 bg-card/50 p-6 text-center backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-brand/40">
            <p className="text-3xl font-bold text-gradient">{totalDownloadsK}K</p>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <Download className="h-3.5 w-3.5" />
              总下载量
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
