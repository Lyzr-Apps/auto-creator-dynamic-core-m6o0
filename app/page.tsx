'use client'

import React, { useState, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import type { AIAgentResponse } from '@/lib/aiAgent'
import {
  FiEdit3, FiShare2, FiMail, FiImage, FiTarget, FiBookOpen,
  FiCopy, FiDownload, FiSave, FiTrash2, FiCheck, FiAlertCircle,
  FiLoader, FiTrendingUp, FiCalendar, FiBarChart2, FiGrid,
  FiList, FiChevronRight, FiMenu, FiX, FiHome, FiZap,
  FiFileText, FiHash, FiClock, FiEye, FiStar, FiLayers,
  FiExternalLink, FiRefreshCw, FiSearch, FiPlus
} from 'react-icons/fi'
import {
  FaLinkedin, FaTwitter, FaInstagram, FaFacebook
} from 'react-icons/fa'

// ─── Agent IDs ───
const CONTENT_WRITER_ID = '6998ccc4344803d1bba8955c'
const SOCIAL_MEDIA_ID = '6998ccc47349d43f05d380d8'
const EMAIL_CAMPAIGN_ID = '6998ccc46e8320193957708f'
const IMAGE_GENERATOR_ID = '6998ccc45cb5d92ee525ebed'
const CONTENT_STRATEGY_ID = '6998ccc58d370e1a6cc0b9e9'

// ─── Types ───
interface BlogSection {
  heading: string
  content: string
}

interface BlogResult {
  title: string
  meta_description: string
  sections: BlogSection[]
  keywords_used: string[]
  cta: string
  suggested_links: string[]
  word_count: number
  seo_score: string
}

interface SocialPost {
  platform: string
  post_text: string
  hashtags: string[]
  best_posting_time: string
  engagement_hook: string
  character_count: number
}

interface SocialResult {
  posts: SocialPost[]
  content_theme: string
  target_audience: string
}

interface EmailResult {
  subject_lines: string[]
  preview_text: string
  email_body: string
  primary_cta: string
  secondary_cta: string
  personalization_tokens: string[]
  suggested_send_time: string
  campaign_type: string
  estimated_open_rate: string
  spam_score_notes: string
}

interface ImageResult {
  image_prompt: string
  style: string
  dimensions: string
  usage_suggestion: string
  alt_text: string
  image_url?: string
}

interface CalendarItem {
  day: string
  content_type: string
  topic: string
  platform: string
  priority: string
}

interface KPITarget {
  metric: string
  target: string
  benchmark: string
}

interface ContentMix {
  blog_percentage: number
  social_percentage: number
  email_percentage: number
}

interface StrategyResult {
  calendar: CalendarItem[]
  trending_topics: string[]
  content_mix: ContentMix
  distribution_priorities: string[]
  kpi_targets: KPITarget[]
  repurposing_ideas: string[]
}

interface LibraryItem {
  id: string
  type: 'blog' | 'social' | 'email' | 'image' | 'strategy'
  title: string
  preview: string
  data: any
  createdAt: string
}

type PageKey = 'dashboard' | 'blog' | 'social' | 'email' | 'image' | 'strategy' | 'library'

// ─── Helpers ───
function safeArray<T>(val: unknown): T[] {
  return Array.isArray(val) ? val : []
}

function copyToClipboard(text: string, setCopied: (key: string) => void, key: string) {
  navigator.clipboard.writeText(text).then(() => {
    setCopied(key)
    setTimeout(() => setCopied(''), 2000)
  })
}

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

// ─── Main Component ───
export default function ContentForge() {
  const [activePage, setActivePage] = useState<PageKey>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [copiedKey, setCopiedKey] = useState('')

  // Stats
  const [stats, setStats] = useState({ blogs: 0, social: 0, emails: 0, images: 0 })

  // Content Library
  const [library, setLibrary] = useState<LibraryItem[]>([])

  // Loading states
  const [loadingBlog, setLoadingBlog] = useState(false)
  const [loadingSocial, setLoadingSocial] = useState(false)
  const [loadingEmail, setLoadingEmail] = useState(false)
  const [loadingImage, setLoadingImage] = useState(false)
  const [loadingStrategy, setLoadingStrategy] = useState(false)

  // Error states
  const [errorBlog, setErrorBlog] = useState('')
  const [errorSocial, setErrorSocial] = useState('')
  const [errorEmail, setErrorEmail] = useState('')
  const [errorImage, setErrorImage] = useState('')
  const [errorStrategy, setErrorStrategy] = useState('')

  // Results
  const [blogResult, setBlogResult] = useState<BlogResult | null>(null)
  const [socialResult, setSocialResult] = useState<SocialResult | null>(null)
  const [emailResult, setEmailResult] = useState<EmailResult | null>(null)
  const [imageResult, setImageResult] = useState<ImageResult | null>(null)
  const [strategyResult, setStrategyResult] = useState<StrategyResult | null>(null)

  // ─── Blog Form State ───
  const [blogTopic, setBlogTopic] = useState('')
  const [blogKeywords, setBlogKeywords] = useState('')
  const [blogTone, setBlogTone] = useState('Professional')
  const [blogWordCount, setBlogWordCount] = useState('1500')
  const [blogNiche, setBlogNiche] = useState('')

  // ─── Social Form State ───
  const [socialTopic, setSocialTopic] = useState('')
  const [socialVoice, setSocialVoice] = useState('Professional')
  const [socialPlatforms, setSocialPlatforms] = useState<string[]>(['LinkedIn', 'Twitter/X'])
  const [socialGoal, setSocialGoal] = useState('')

  // ─── Email Form State ───
  const [emailType, setEmailType] = useState('Nurture')
  const [emailAudience, setEmailAudience] = useState('')
  const [emailMessage, setEmailMessage] = useState('')
  const [emailBrand, setEmailBrand] = useState('')
  const [emailSender, setEmailSender] = useState('')

  // ─── Image Form State ───
  const [imageBrief, setImageBrief] = useState('')
  const [imageStyle, setImageStyle] = useState('Modern')
  const [imageColors, setImageColors] = useState('')
  const [imageDimensions, setImageDimensions] = useState('1920x1080')
  const [imageUsage, setImageUsage] = useState('Blog')

  // ─── Strategy Form State ───
  const [stratNiche, setStratNiche] = useState('')
  const [stratAudience, setStratAudience] = useState('')
  const [stratGoals, setStratGoals] = useState<string[]>(['Brand Awareness'])
  const [stratFrequency, setStratFrequency] = useState('3x per week')

  // ─── Library View ───
  const [libraryFilter, setLibraryFilter] = useState<'all' | 'blog' | 'social' | 'email' | 'image' | 'strategy'>('all')
  const [libraryView, setLibraryView] = useState<'grid' | 'list'>('grid')
  const [expandedItem, setExpandedItem] = useState<string | null>(null)

  // Social tab
  const [socialTab, setSocialTab] = useState('LinkedIn')

  // Email subject selection
  const [selectedSubject, setSelectedSubject] = useState(0)

  // ─── Activity feed ───
  const [activities, setActivities] = useState<{ id: string; type: string; title: string; time: string }[]>([])

  const addActivity = useCallback((type: string, title: string) => {
    setActivities(prev => [
      { id: genId(), type, title, time: new Date().toLocaleTimeString() },
      ...prev.slice(0, 9)
    ])
  }, [])

  const saveToLibrary = useCallback((type: LibraryItem['type'], title: string, preview: string, data: any) => {
    const item: LibraryItem = {
      id: genId(),
      type,
      title,
      preview,
      data,
      createdAt: new Date().toISOString()
    }
    setLibrary(prev => [item, ...prev])
  }, [])

  // ─── Agent Calls ───
  const handleBlogGenerate = useCallback(async () => {
    if (!blogTopic.trim()) { setErrorBlog('Please enter a topic.'); return }
    setLoadingBlog(true)
    setErrorBlog('')
    setBlogResult(null)

    const prompt = `Write a comprehensive, SEO-optimized blog post about: "${blogTopic}".
Target Keywords: ${blogKeywords || 'none specified'}
Tone: ${blogTone}
Target Word Count: ${blogWordCount}
Industry/Niche: ${blogNiche || 'General'}
Please provide a well-structured blog post with compelling sections, natural keyword integration, and actionable insights.`

    try {
      const result: AIAgentResponse = await callAIAgent(prompt, CONTENT_WRITER_ID)
      if (result.success && result.response?.result) {
        const data = result.response.result as any
        const parsed: BlogResult = {
          title: data.title || 'Untitled Blog Post',
          meta_description: data.meta_description || '',
          sections: safeArray<BlogSection>(data.sections),
          keywords_used: safeArray<string>(data.keywords_used),
          cta: data.cta || '',
          suggested_links: safeArray<string>(data.suggested_links),
          word_count: typeof data.word_count === 'number' ? data.word_count : 0,
          seo_score: data.seo_score || 'N/A'
        }
        setBlogResult(parsed)
        setStats(p => ({ ...p, blogs: p.blogs + 1 }))
        addActivity('blog', parsed.title)
      } else {
        setErrorBlog(result.error || 'Failed to generate blog post. Please try again.')
      }
    } catch (e: any) {
      setErrorBlog(e.message || 'An unexpected error occurred.')
    } finally {
      setLoadingBlog(false)
    }
  }, [blogTopic, blogKeywords, blogTone, blogWordCount, blogNiche, addActivity])

  const handleSocialGenerate = useCallback(async () => {
    if (!socialTopic.trim()) { setErrorSocial('Please enter a topic.'); return }
    setLoadingSocial(true)
    setErrorSocial('')
    setSocialResult(null)

    const prompt = `Create social media posts for the following platforms: ${socialPlatforms.join(', ')}.
Topic: "${socialTopic}"
Brand Voice: ${socialVoice}
Campaign Goal: ${socialGoal || 'Engagement'}
Create optimized posts for each selected platform with appropriate character limits, hashtags, and engagement hooks.`

    try {
      const result: AIAgentResponse = await callAIAgent(prompt, SOCIAL_MEDIA_ID)
      if (result.success && result.response?.result) {
        const data = result.response.result as any
        const parsed: SocialResult = {
          posts: safeArray<SocialPost>(data.posts),
          content_theme: data.content_theme || '',
          target_audience: data.target_audience || ''
        }
        setSocialResult(parsed)
        setStats(p => ({ ...p, social: p.social + 1 }))
        addActivity('social', `Social posts: ${socialTopic.slice(0, 40)}`)
        if (parsed.posts.length > 0) {
          setSocialTab(parsed.posts[0].platform)
        }
      } else {
        setErrorSocial(result.error || 'Failed to generate social posts. Please try again.')
      }
    } catch (e: any) {
      setErrorSocial(e.message || 'An unexpected error occurred.')
    } finally {
      setLoadingSocial(false)
    }
  }, [socialTopic, socialVoice, socialPlatforms, socialGoal, addActivity])

  const handleEmailGenerate = useCallback(async () => {
    if (!emailMessage.trim()) { setErrorEmail('Please enter a key message.'); return }
    setLoadingEmail(true)
    setErrorEmail('')
    setEmailResult(null)

    const prompt = `Create a complete email campaign draft.
Campaign Type: ${emailType}
Target Audience: ${emailAudience || 'General audience'}
Key Message: "${emailMessage}"
Brand Name: ${emailBrand || 'Our Brand'}
Sender Name: ${emailSender || 'The Team'}
Include 3 A/B-testable subject lines, preview text, full email body with personalization tokens, CTAs, and send time recommendations.`

    try {
      const result: AIAgentResponse = await callAIAgent(prompt, EMAIL_CAMPAIGN_ID)
      if (result.success && result.response?.result) {
        const data = result.response.result as any
        const parsed: EmailResult = {
          subject_lines: safeArray<string>(data.subject_lines),
          preview_text: data.preview_text || '',
          email_body: data.email_body || '',
          primary_cta: data.primary_cta || '',
          secondary_cta: data.secondary_cta || '',
          personalization_tokens: safeArray<string>(data.personalization_tokens),
          suggested_send_time: data.suggested_send_time || '',
          campaign_type: data.campaign_type || emailType,
          estimated_open_rate: data.estimated_open_rate || 'N/A',
          spam_score_notes: data.spam_score_notes || ''
        }
        setEmailResult(parsed)
        setSelectedSubject(0)
        setStats(p => ({ ...p, emails: p.emails + 1 }))
        addActivity('email', `Email: ${emailType}`)
      } else {
        setErrorEmail(result.error || 'Failed to generate email. Please try again.')
      }
    } catch (e: any) {
      setErrorEmail(e.message || 'An unexpected error occurred.')
    } finally {
      setLoadingEmail(false)
    }
  }, [emailType, emailAudience, emailMessage, emailBrand, emailSender, addActivity])

  const handleImageGenerate = useCallback(async () => {
    if (!imageBrief.trim()) { setErrorImage('Please enter a content brief.'); return }
    setLoadingImage(true)
    setErrorImage('')
    setImageResult(null)

    const prompt = `Generate a marketing visual based on the following brief:
Content Brief: "${imageBrief}"
Style: ${imageStyle}
Color Palette: ${imageColors || 'Auto-select based on style'}
Dimensions: ${imageDimensions}
Usage Context: ${imageUsage}
Create a professional, high-quality marketing image that is ready for immediate use.`

    try {
      const result: AIAgentResponse = await callAIAgent(prompt, IMAGE_GENERATOR_ID)
      if (result.success && result.response?.result) {
        const data = result.response.result as any
        const imageUrl = result.module_outputs?.artifact_files?.[0]?.file_url || ''
        const parsed: ImageResult = {
          image_prompt: data.image_prompt || '',
          style: data.style || imageStyle,
          dimensions: data.dimensions || imageDimensions,
          usage_suggestion: data.usage_suggestion || '',
          alt_text: data.alt_text || '',
          image_url: imageUrl
        }
        setImageResult(parsed)
        setStats(p => ({ ...p, images: p.images + 1 }))
        addActivity('image', `Image: ${imageBrief.slice(0, 40)}`)
      } else {
        setErrorImage(result.error || 'Failed to generate image. Please try again.')
      }
    } catch (e: any) {
      setErrorImage(e.message || 'An unexpected error occurred.')
    } finally {
      setLoadingImage(false)
    }
  }, [imageBrief, imageStyle, imageColors, imageDimensions, imageUsage, addActivity])

  const handleStrategyGenerate = useCallback(async () => {
    if (!stratNiche.trim()) { setErrorStrategy('Please enter your business niche.'); return }
    setLoadingStrategy(true)
    setErrorStrategy('')
    setStrategyResult(null)

    const prompt = `Create a comprehensive content strategy plan.
Business Niche: "${stratNiche}"
Target Audience: ${stratAudience || 'General audience'}
Content Goals: ${stratGoals.join(', ')}
Current Posting Frequency: ${stratFrequency}
Provide a 2-week content calendar, trending topics, content mix recommendations, distribution priorities, KPI targets with benchmarks, and content repurposing ideas.`

    try {
      const result: AIAgentResponse = await callAIAgent(prompt, CONTENT_STRATEGY_ID)
      if (result.success && result.response?.result) {
        const data = result.response.result as any
        const parsed: StrategyResult = {
          calendar: safeArray<CalendarItem>(data.calendar),
          trending_topics: safeArray<string>(data.trending_topics),
          content_mix: {
            blog_percentage: data.content_mix?.blog_percentage ?? 30,
            social_percentage: data.content_mix?.social_percentage ?? 50,
            email_percentage: data.content_mix?.email_percentage ?? 20
          },
          distribution_priorities: safeArray<string>(data.distribution_priorities),
          kpi_targets: safeArray<KPITarget>(data.kpi_targets),
          repurposing_ideas: safeArray<string>(data.repurposing_ideas)
        }
        setStrategyResult(parsed)
        addActivity('strategy', `Strategy: ${stratNiche.slice(0, 40)}`)
      } else {
        setErrorStrategy(result.error || 'Failed to generate strategy. Please try again.')
      }
    } catch (e: any) {
      setErrorStrategy(e.message || 'An unexpected error occurred.')
    } finally {
      setLoadingStrategy(false)
    }
  }, [stratNiche, stratAudience, stratGoals, stratFrequency, addActivity])

  // Toggle social platform
  const togglePlatform = (p: string) => {
    setSocialPlatforms(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p])
  }

  // Toggle strategy goal
  const toggleGoal = (g: string) => {
    setStratGoals(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g])
  }

  // Filtered library
  const filteredLibrary = libraryFilter === 'all'
    ? library
    : library.filter(item => item.type === libraryFilter)

  // ─── Sidebar Nav Items ───
  const navItems: { key: PageKey; label: string; icon: React.ReactNode }[] = [
    { key: 'dashboard', label: 'Dashboard', icon: <FiHome size={20} /> },
    { key: 'blog', label: 'Blog Writer', icon: <FiEdit3 size={20} /> },
    { key: 'social', label: 'Social Media', icon: <FiShare2 size={20} /> },
    { key: 'email', label: 'Email Campaign', icon: <FiMail size={20} /> },
    { key: 'image', label: 'Image Studio', icon: <FiImage size={20} /> },
    { key: 'strategy', label: 'Strategy Hub', icon: <FiTarget size={20} /> },
    { key: 'library', label: 'Content Library', icon: <FiBookOpen size={20} /> },
  ]

  const typeIconMap: Record<string, React.ReactNode> = {
    blog: <FiEdit3 size={16} className="text-indigo-400" />,
    social: <FiShare2 size={16} className="text-sky-400" />,
    email: <FiMail size={16} className="text-amber-400" />,
    image: <FiImage size={16} className="text-emerald-400" />,
    strategy: <FiTarget size={16} className="text-violet-400" />,
  }

  // ─── RENDER ───
  return (
    <div className="min-h-screen bg-gray-950 text-white flex">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-30 flex flex-col bg-gray-900 border-r border-gray-800 transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-16'}`}>
        {/* Logo Area */}
        <div className="flex items-center gap-3 px-4 h-16 border-b border-gray-800 shrink-0">
          {sidebarOpen && (
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shrink-0">
                <FiZap size={18} className="text-white" />
              </div>
              <span className="text-lg font-bold text-white truncate">ContentForge</span>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="ml-auto p-1.5 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
          >
            {sidebarOpen ? <FiX size={18} /> : <FiMenu size={18} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
          {navItems.map(item => (
            <button
              key={item.key}
              onClick={() => setActivePage(item.key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                activePage === item.key
                  ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              <span className="shrink-0">{item.icon}</span>
              {sidebarOpen && <span className="truncate">{item.label}</span>}
            </button>
          ))}
        </nav>

        {/* Bottom Brand */}
        {sidebarOpen && (
          <div className="px-4 py-3 border-t border-gray-800 text-xs text-gray-600">
            Powered by AI Agents
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
        <div className="max-w-6xl mx-auto px-6 py-8">

          {/* ═══════════════════════ DASHBOARD ═══════════════════════ */}
          {activePage === 'dashboard' && (
            <div className="space-y-8">
              <div>
                <h1 className="text-3xl font-bold text-white">Welcome to ContentForge</h1>
                <p className="text-gray-400 mt-2">Your AI-powered content creation and distribution hub</p>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 hover:border-gray-700 transition-colors">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-indigo-400"><FiEdit3 size={22} /></span>
                    <span className="text-2xl font-bold text-white">{stats.blogs}</span>
                  </div>
                  <p className="text-sm text-gray-400">Blog Posts</p>
                </div>
                <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 hover:border-gray-700 transition-colors">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sky-400"><FiShare2 size={22} /></span>
                    <span className="text-2xl font-bold text-white">{stats.social}</span>
                  </div>
                  <p className="text-sm text-gray-400">Social Posts</p>
                </div>
                <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 hover:border-gray-700 transition-colors">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-amber-400"><FiMail size={22} /></span>
                    <span className="text-2xl font-bold text-white">{stats.emails}</span>
                  </div>
                  <p className="text-sm text-gray-400">Emails Drafted</p>
                </div>
                <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 hover:border-gray-700 transition-colors">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-emerald-400"><FiImage size={22} /></span>
                    <span className="text-2xl font-bold text-white">{stats.images}</span>
                  </div>
                  <p className="text-sm text-gray-400">Images Created</p>
                </div>
              </div>

              {/* Quick Actions */}
              <div>
                <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {[
                    { key: 'blog' as PageKey, label: 'Write Blog Post', desc: 'SEO-optimized content', icon: <FiEdit3 size={20} /> },
                    { key: 'social' as PageKey, label: 'Create Social Posts', desc: 'Multi-platform content', icon: <FiShare2 size={20} /> },
                    { key: 'email' as PageKey, label: 'Draft Email Campaign', desc: 'Compelling emails', icon: <FiMail size={20} /> },
                    { key: 'image' as PageKey, label: 'Generate Image', desc: 'Marketing visuals', icon: <FiImage size={20} /> },
                    { key: 'strategy' as PageKey, label: 'Plan Strategy', desc: 'Content calendar & KPIs', icon: <FiTarget size={20} /> },
                    { key: 'library' as PageKey, label: 'Content Library', desc: 'View saved content', icon: <FiBookOpen size={20} /> },
                  ].map(action => (
                    <button
                      key={action.key}
                      onClick={() => setActivePage(action.key)}
                      className="flex items-center gap-4 p-4 bg-gray-900 rounded-xl border border-gray-800 hover:border-indigo-500/50 hover:bg-gray-900/80 transition-all text-left group"
                    >
                      <div className="w-10 h-10 rounded-lg bg-indigo-600/20 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-600/30 transition-colors">
                        {action.icon}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{action.label}</p>
                        <p className="text-xs text-gray-500">{action.desc}</p>
                      </div>
                      <FiChevronRight size={16} className="ml-auto text-gray-600 group-hover:text-indigo-400 transition-colors" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Recent Activity */}
              <div>
                <h2 className="text-lg font-semibold text-white mb-4">Recent Activity</h2>
                <div className="bg-gray-900 rounded-xl border border-gray-800">
                  {activities.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                      <FiClock size={28} className="mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No activity yet. Start creating content to see your activity feed here.</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-800">
                      {activities.map(act => (
                        <div key={act.id} className="flex items-center gap-3 px-4 py-3">
                          <span>{typeIconMap[act.type] || <FiFileText size={16} className="text-gray-400" />}</span>
                          <span className="text-sm text-gray-300 flex-1 truncate">{act.title}</span>
                          <span className="text-xs text-gray-600">{act.time}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════════════ BLOG WRITER ═══════════════════════ */}
          {activePage === 'blog' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                  <FiEdit3 size={24} className="text-indigo-400" /> Blog Writer
                </h1>
                <p className="text-gray-400 mt-1">Generate SEO-optimized blog posts with AI</p>
              </div>

              {/* Form */}
              <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Topic / Title</label>
                  <input
                    type="text"
                    value={blogTopic}
                    onChange={e => setBlogTopic(e.target.value)}
                    placeholder="e.g., 10 Proven SEO Strategies for 2026"
                    className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Target Keywords (comma-separated)</label>
                  <input
                    type="text"
                    value={blogKeywords}
                    onChange={e => setBlogKeywords(e.target.value)}
                    placeholder="e.g., SEO strategies, organic traffic, content marketing"
                    className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Tone</label>
                    <select
                      value={blogTone}
                      onChange={e => setBlogTone(e.target.value)}
                      className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-indigo-500 transition-colors"
                    >
                      {['Professional', 'Casual', 'Witty', 'Authoritative', 'Conversational'].map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Target Word Count</label>
                    <input
                      type="number"
                      value={blogWordCount}
                      onChange={e => setBlogWordCount(e.target.value)}
                      className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Industry / Niche</label>
                    <input
                      type="text"
                      value={blogNiche}
                      onChange={e => setBlogNiche(e.target.value)}
                      placeholder="e.g., SaaS, E-commerce"
                      className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                  </div>
                </div>
                <button
                  onClick={handleBlogGenerate}
                  disabled={loadingBlog}
                  className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-white font-medium transition-colors"
                >
                  {loadingBlog ? <><FiLoader size={18} className="animate-spin" /> Generating...</> : <><FiZap size={18} /> Generate Blog Post</>}
                </button>
                {errorBlog && <p className="text-sm text-rose-400 flex items-center gap-1.5"><FiAlertCircle size={14} /> {errorBlog}</p>}
              </div>

              {/* Blog Result */}
              {blogResult && (
                <div className="space-y-4">
                  {/* Title & Meta */}
                  <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <h2 className="text-xl font-bold text-white">{blogResult.title}</h2>
                        <div className="mt-3 px-4 py-2.5 bg-indigo-600/10 border border-indigo-500/20 rounded-lg">
                          <p className="text-xs font-medium text-indigo-400 mb-1">Meta Description</p>
                          <p className="text-sm text-gray-300">{blogResult.meta_description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-3 py-1 bg-emerald-600/20 text-emerald-400 text-xs font-medium rounded-full">
                          SEO: {blogResult.seo_score}
                        </span>
                        <span className="px-3 py-1 bg-gray-800 text-gray-400 text-xs font-medium rounded-full">
                          {blogResult.word_count} words
                        </span>
                      </div>
                    </div>

                    {/* Keywords */}
                    {safeArray(blogResult.keywords_used).length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        <FiHash size={14} className="text-gray-500 mt-1" />
                        {safeArray(blogResult.keywords_used).map((kw, i) => (
                          <span key={i} className="px-2.5 py-1 bg-gray-800 text-gray-300 text-xs rounded-full">{kw}</span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Sections */}
                  {safeArray(blogResult.sections).map((section, i) => (
                    <div key={i} className="bg-gray-900 rounded-xl border border-gray-800 p-6">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-lg font-semibold text-white">{section.heading}</h3>
                        <button
                          onClick={() => copyToClipboard(section.content, setCopiedKey, `section-${i}`)}
                          className="p-2 rounded-lg hover:bg-gray-800 text-gray-500 hover:text-white transition-colors"
                          title="Copy section"
                        >
                          {copiedKey === `section-${i}` ? <FiCheck size={16} className="text-emerald-400" /> : <FiCopy size={16} />}
                        </button>
                      </div>
                      <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{section.content}</p>
                    </div>
                  ))}

                  {/* CTA */}
                  {blogResult.cta && (
                    <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-xl p-5">
                      <p className="text-xs font-medium text-indigo-400 mb-2">Call to Action</p>
                      <p className="text-gray-200 text-sm">{blogResult.cta}</p>
                    </div>
                  )}

                  {/* Suggested Links */}
                  {safeArray(blogResult.suggested_links).length > 0 && (
                    <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
                      <p className="text-sm font-medium text-gray-300 mb-3 flex items-center gap-2"><FiExternalLink size={14} /> Suggested Links</p>
                      <ul className="space-y-1.5">
                        {safeArray(blogResult.suggested_links).map((link, i) => (
                          <li key={i} className="text-sm text-indigo-400 flex items-center gap-2">
                            <FiChevronRight size={12} className="text-gray-600" /> {link}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        const allText = `# ${blogResult.title}\n\n${blogResult.meta_description}\n\n${safeArray(blogResult.sections).map(s => `## ${s.heading}\n\n${s.content}`).join('\n\n')}\n\n${blogResult.cta}`
                        copyToClipboard(allText, setCopiedKey, 'blog-full')
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm text-gray-300 transition-colors"
                    >
                      {copiedKey === 'blog-full' ? <FiCheck size={16} className="text-emerald-400" /> : <FiCopy size={16} />}
                      Copy Full Post
                    </button>
                    <button
                      onClick={() => {
                        saveToLibrary('blog', blogResult.title, blogResult.meta_description, blogResult)
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-sm text-white transition-colors"
                    >
                      <FiSave size={16} /> Save to Library
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ═══════════════════════ SOCIAL MEDIA ═══════════════════════ */}
          {activePage === 'social' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                  <FiShare2 size={24} className="text-sky-400" /> Social Media
                </h1>
                <p className="text-gray-400 mt-1">Generate platform-specific social media posts</p>
              </div>

              {/* Form */}
              <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Topic / Message</label>
                  <textarea
                    value={socialTopic}
                    onChange={e => setSocialTopic(e.target.value)}
                    placeholder="What do you want to post about?"
                    rows={3}
                    className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-sky-500 transition-colors resize-none"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Brand Voice</label>
                    <select
                      value={socialVoice}
                      onChange={e => setSocialVoice(e.target.value)}
                      className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-sky-500 transition-colors"
                    >
                      {['Professional', 'Casual', 'Witty', 'Bold', 'Inspirational', 'Educational'].map(v => (
                        <option key={v} value={v}>{v}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Campaign Goal</label>
                    <input
                      type="text"
                      value={socialGoal}
                      onChange={e => setSocialGoal(e.target.value)}
                      placeholder="e.g., Drive engagement, Announce launch"
                      className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-sky-500 transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Platforms</label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { name: 'LinkedIn', icon: <FaLinkedin size={16} /> },
                      { name: 'Twitter/X', icon: <FaTwitter size={16} /> },
                      { name: 'Instagram', icon: <FaInstagram size={16} /> },
                      { name: 'Facebook', icon: <FaFacebook size={16} /> },
                    ].map(p => (
                      <button
                        key={p.name}
                        onClick={() => togglePlatform(p.name)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors border ${
                          socialPlatforms.includes(p.name)
                            ? 'bg-sky-600/20 text-sky-400 border-sky-500/30'
                            : 'bg-gray-800 text-gray-400 border-gray-700 hover:border-gray-600'
                        }`}
                      >
                        {p.icon} {p.name}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  onClick={handleSocialGenerate}
                  disabled={loadingSocial}
                  className="flex items-center gap-2 px-6 py-2.5 bg-sky-600 hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-white font-medium transition-colors"
                >
                  {loadingSocial ? <><FiLoader size={18} className="animate-spin" /> Generating...</> : <><FiZap size={18} /> Generate Social Posts</>}
                </button>
                {errorSocial && <p className="text-sm text-rose-400 flex items-center gap-1.5"><FiAlertCircle size={14} /> {errorSocial}</p>}
              </div>

              {/* Social Result */}
              {socialResult && (
                <div className="space-y-4">
                  {/* Theme & Audience */}
                  <div className="flex flex-wrap gap-3">
                    {socialResult.content_theme && (
                      <span className="px-3 py-1 bg-sky-600/20 text-sky-400 text-xs font-medium rounded-full">
                        Theme: {socialResult.content_theme}
                      </span>
                    )}
                    {socialResult.target_audience && (
                      <span className="px-3 py-1 bg-gray-800 text-gray-400 text-xs font-medium rounded-full">
                        Audience: {socialResult.target_audience}
                      </span>
                    )}
                  </div>

                  {/* Platform Tabs */}
                  <div className="flex gap-1 bg-gray-900 rounded-xl border border-gray-800 p-1">
                    {safeArray(socialResult.posts).map(post => {
                      const platformIcons: Record<string, React.ReactNode> = {
                        'LinkedIn': <FaLinkedin size={16} />,
                        'Twitter/X': <FaTwitter size={16} />,
                        'Twitter': <FaTwitter size={16} />,
                        'Instagram': <FaInstagram size={16} />,
                        'Facebook': <FaFacebook size={16} />,
                      }
                      return (
                        <button
                          key={post.platform}
                          onClick={() => setSocialTab(post.platform)}
                          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                            socialTab === post.platform
                              ? 'bg-gray-800 text-white'
                              : 'text-gray-500 hover:text-gray-300'
                          }`}
                        >
                          {platformIcons[post.platform] || <FiShare2 size={16} />}
                          {post.platform}
                        </button>
                      )
                    })}
                  </div>

                  {/* Active Post */}
                  {safeArray(socialResult.posts).filter(p => p.platform === socialTab).map((post, i) => (
                    <div key={i} className="bg-gray-900 rounded-xl border border-gray-800 p-6 space-y-4">
                      <div className="bg-gray-800 rounded-lg p-4">
                        <p className="text-gray-200 text-sm whitespace-pre-wrap leading-relaxed">{post.post_text}</p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {safeArray(post.hashtags).map((tag, j) => (
                          <span key={j} className="px-2 py-1 bg-sky-600/10 text-sky-400 text-xs rounded-full">{tag}</span>
                        ))}
                      </div>

                      <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                        <span className="flex items-center gap-1"><FiClock size={12} /> {post.best_posting_time}</span>
                        <span className="flex items-center gap-1"><FiTarget size={12} /> Hook: {post.engagement_hook}</span>
                        <span className="flex items-center gap-1"><FiFileText size={12} /> {post.character_count} chars</span>
                      </div>

                      <button
                        onClick={() => copyToClipboard(post.post_text + '\n\n' + safeArray(post.hashtags).join(' '), setCopiedKey, `social-${post.platform}`)}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm text-gray-300 transition-colors"
                      >
                        {copiedKey === `social-${post.platform}` ? <FiCheck size={16} className="text-emerald-400" /> : <FiCopy size={16} />}
                        Copy Post
                      </button>
                    </div>
                  ))}

                  <button
                    onClick={() => {
                      saveToLibrary('social', `Social: ${socialTopic.slice(0, 50)}`, socialResult.content_theme, socialResult)
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-700 rounded-lg text-sm text-white transition-colors"
                  >
                    <FiSave size={16} /> Save to Library
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ═══════════════════════ EMAIL CAMPAIGN ═══════════════════════ */}
          {activePage === 'email' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                  <FiMail size={24} className="text-amber-400" /> Email Campaign
                </h1>
                <p className="text-gray-400 mt-1">Create compelling email campaigns with AI</p>
              </div>

              {/* Form */}
              <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Campaign Type</label>
                    <select
                      value={emailType}
                      onChange={e => setEmailType(e.target.value)}
                      className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-amber-500 transition-colors"
                    >
                      {['Nurture', 'Promotion', 'Announcement', 'Re-engagement'].map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Target Audience</label>
                    <input
                      type="text"
                      value={emailAudience}
                      onChange={e => setEmailAudience(e.target.value)}
                      placeholder="e.g., Marketing managers at B2B SaaS companies"
                      className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Key Message</label>
                  <textarea
                    value={emailMessage}
                    onChange={e => setEmailMessage(e.target.value)}
                    placeholder="What is the main message or offer of this email?"
                    rows={3}
                    className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition-colors resize-none"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Brand Name</label>
                    <input
                      type="text"
                      value={emailBrand}
                      onChange={e => setEmailBrand(e.target.value)}
                      placeholder="Your Brand"
                      className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Sender Name</label>
                    <input
                      type="text"
                      value={emailSender}
                      onChange={e => setEmailSender(e.target.value)}
                      placeholder="John from Marketing"
                      className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition-colors"
                    />
                  </div>
                </div>
                <button
                  onClick={handleEmailGenerate}
                  disabled={loadingEmail}
                  className="flex items-center gap-2 px-6 py-2.5 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-white font-medium transition-colors"
                >
                  {loadingEmail ? <><FiLoader size={18} className="animate-spin" /> Generating...</> : <><FiZap size={18} /> Generate Email</>}
                </button>
                {errorEmail && <p className="text-sm text-rose-400 flex items-center gap-1.5"><FiAlertCircle size={14} /> {errorEmail}</p>}
              </div>

              {/* Email Result */}
              {emailResult && (
                <div className="space-y-4">
                  {/* Subject Lines */}
                  <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
                    <p className="text-sm font-medium text-gray-300 mb-3">Subject Line Variations (click to select)</p>
                    <div className="space-y-2">
                      {safeArray(emailResult.subject_lines).map((subj, i) => (
                        <button
                          key={i}
                          onClick={() => setSelectedSubject(i)}
                          className={`w-full text-left px-4 py-3 rounded-lg text-sm transition-colors border ${
                            selectedSubject === i
                              ? 'bg-amber-600/20 text-amber-300 border-amber-500/30'
                              : 'bg-gray-800 text-gray-300 border-gray-700 hover:border-gray-600'
                          }`}
                        >
                          <span className="text-xs text-gray-500 mr-2">#{i + 1}</span>
                          {subj}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Preview Text */}
                  {emailResult.preview_text && (
                    <div className="bg-amber-600/10 border border-amber-500/20 rounded-xl px-5 py-3">
                      <p className="text-xs font-medium text-amber-400 mb-1">Preview Text</p>
                      <p className="text-sm text-gray-300">{emailResult.preview_text}</p>
                    </div>
                  )}

                  {/* Email Body & Sidebar */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* Body */}
                    <div className="lg:col-span-2 bg-white rounded-xl p-6 shadow-lg">
                      <p className="text-gray-900 text-sm whitespace-pre-wrap leading-relaxed">{emailResult.email_body}</p>
                      <div className="mt-6 flex flex-wrap gap-3">
                        <span className="inline-block px-5 py-2.5 bg-amber-500 text-white text-sm font-medium rounded-lg">
                          {emailResult.primary_cta}
                        </span>
                        {emailResult.secondary_cta && (
                          <span className="inline-block px-5 py-2.5 bg-gray-200 text-gray-700 text-sm font-medium rounded-lg">
                            {emailResult.secondary_cta}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Sidebar info */}
                    <div className="space-y-3">
                      <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
                        <p className="text-xs font-medium text-gray-500 mb-2">Campaign Details</p>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-400">Type</span>
                            <span className="text-amber-400 font-medium">{emailResult.campaign_type}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-400">Send Time</span>
                            <span className="text-gray-300">{emailResult.suggested_send_time}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-400">Est. Open Rate</span>
                            <span className="text-emerald-400">{emailResult.estimated_open_rate}</span>
                          </div>
                        </div>
                      </div>

                      {safeArray(emailResult.personalization_tokens).length > 0 && (
                        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
                          <p className="text-xs font-medium text-gray-500 mb-2">Personalization Tokens</p>
                          <div className="flex flex-wrap gap-1.5">
                            {safeArray(emailResult.personalization_tokens).map((token, i) => (
                              <span key={i} className="px-2 py-1 bg-gray-800 text-amber-400 text-xs rounded font-mono">{token}</span>
                            ))}
                          </div>
                        </div>
                      )}

                      {emailResult.spam_score_notes && (
                        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
                          <p className="text-xs font-medium text-gray-500 mb-2">Spam Score Notes</p>
                          <p className="text-xs text-gray-400">{emailResult.spam_score_notes}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        const subj = safeArray(emailResult.subject_lines)[selectedSubject] || ''
                        const fullEmail = `Subject: ${subj}\nPreview: ${emailResult.preview_text}\n\n${emailResult.email_body}`
                        copyToClipboard(fullEmail, setCopiedKey, 'email-full')
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm text-gray-300 transition-colors"
                    >
                      {copiedKey === 'email-full' ? <FiCheck size={16} className="text-emerald-400" /> : <FiCopy size={16} />}
                      Copy Full Email
                    </button>
                    <button
                      onClick={() => {
                        const subj = safeArray(emailResult.subject_lines)[0] || 'Email Campaign'
                        saveToLibrary('email', subj, emailResult.preview_text, emailResult)
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 rounded-lg text-sm text-white transition-colors"
                    >
                      <FiSave size={16} /> Save to Library
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ═══════════════════════ IMAGE STUDIO ═══════════════════════ */}
          {activePage === 'image' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                  <FiImage size={24} className="text-emerald-400" /> Image Studio
                </h1>
                <p className="text-gray-400 mt-1">Generate marketing visuals with DALL-E 3</p>
              </div>

              {/* Form */}
              <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Content Brief</label>
                  <textarea
                    value={imageBrief}
                    onChange={e => setImageBrief(e.target.value)}
                    placeholder="Describe the image you want to generate..."
                    rows={3}
                    className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition-colors resize-none"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Style</label>
                    <select
                      value={imageStyle}
                      onChange={e => setImageStyle(e.target.value)}
                      className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-emerald-500 transition-colors"
                    >
                      {['Modern', 'Minimalist', 'Bold', 'Corporate', 'Artistic', 'Flat'].map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Colors</label>
                    <input
                      type="text"
                      value={imageColors}
                      onChange={e => setImageColors(e.target.value)}
                      placeholder="e.g., Blue, Teal"
                      className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Dimensions</label>
                    <select
                      value={imageDimensions}
                      onChange={e => setImageDimensions(e.target.value)}
                      className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-emerald-500 transition-colors"
                    >
                      {['1920x1080', '1080x1080', '1200x628', '800x600'].map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Usage</label>
                    <select
                      value={imageUsage}
                      onChange={e => setImageUsage(e.target.value)}
                      className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-emerald-500 transition-colors"
                    >
                      {['Blog', 'Social Media', 'Email Header', 'Ad Creative'].map(u => (
                        <option key={u} value={u}>{u}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <button
                  onClick={handleImageGenerate}
                  disabled={loadingImage}
                  className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-white font-medium transition-colors"
                >
                  {loadingImage ? <><FiLoader size={18} className="animate-spin" /> Generating Image...</> : <><FiZap size={18} /> Generate Image</>}
                </button>
                {errorImage && <p className="text-sm text-rose-400 flex items-center gap-1.5"><FiAlertCircle size={14} /> {errorImage}</p>}
              </div>

              {/* Image Result */}
              {imageResult && (
                <div className="space-y-4">
                  {/* Image Display */}
                  {imageResult.image_url && (
                    <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
                      <img
                        src={imageResult.image_url}
                        alt={imageResult.alt_text || 'Generated image'}
                        className="w-full rounded-lg object-contain max-h-[600px]"
                      />
                    </div>
                  )}

                  {/* Metadata */}
                  <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-xs font-medium text-gray-500 mb-1">Prompt Used</p>
                        <p className="text-gray-300">{imageResult.image_prompt}</p>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-400">Style</span>
                          <span className="text-emerald-400">{imageResult.style}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Dimensions</span>
                          <span className="text-gray-300">{imageResult.dimensions}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Usage</span>
                          <span className="text-gray-300">{imageResult.usage_suggestion}</span>
                        </div>
                      </div>
                    </div>
                    {imageResult.alt_text && (
                      <div>
                        <p className="text-xs font-medium text-gray-500 mb-1">Alt Text</p>
                        <p className="text-xs text-gray-400">{imageResult.alt_text}</p>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3">
                    {imageResult.image_url && (
                      <a
                        href={imageResult.image_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-sm text-gray-300 transition-colors"
                      >
                        <FiDownload size={16} /> Download Image
                      </a>
                    )}
                    <button
                      onClick={() => {
                        saveToLibrary('image', `Image: ${imageBrief.slice(0, 50)}`, imageResult.usage_suggestion, imageResult)
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg text-sm text-white transition-colors"
                    >
                      <FiSave size={16} /> Save to Library
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ═══════════════════════ STRATEGY HUB ═══════════════════════ */}
          {activePage === 'strategy' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                  <FiTarget size={24} className="text-violet-400" /> Strategy Hub
                </h1>
                <p className="text-gray-400 mt-1">AI-powered content strategy and planning</p>
              </div>

              {/* Form */}
              <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Business Niche</label>
                    <input
                      type="text"
                      value={stratNiche}
                      onChange={e => setStratNiche(e.target.value)}
                      placeholder="e.g., B2B SaaS, E-commerce, Health Tech"
                      className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">Target Audience</label>
                    <input
                      type="text"
                      value={stratAudience}
                      onChange={e => setStratAudience(e.target.value)}
                      placeholder="e.g., CMOs, Small business owners"
                      className="w-full px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Content Goals</label>
                  <div className="flex flex-wrap gap-2">
                    {['Brand Awareness', 'Lead Generation', 'Thought Leadership', 'Community Building'].map(g => (
                      <button
                        key={g}
                        onClick={() => toggleGoal(g)}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors border ${
                          stratGoals.includes(g)
                            ? 'bg-violet-600/20 text-violet-400 border-violet-500/30'
                            : 'bg-gray-800 text-gray-400 border-gray-700 hover:border-gray-600'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1.5">Current Posting Frequency</label>
                  <select
                    value={stratFrequency}
                    onChange={e => setStratFrequency(e.target.value)}
                    className="w-full sm:w-64 px-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-violet-500 transition-colors"
                  >
                    {['Daily', '3x per week', '2x per week', 'Weekly', 'Bi-weekly', 'Monthly'].map(f => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={handleStrategyGenerate}
                  disabled={loadingStrategy}
                  className="flex items-center gap-2 px-6 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-white font-medium transition-colors"
                >
                  {loadingStrategy ? <><FiLoader size={18} className="animate-spin" /> Generating Strategy...</> : <><FiZap size={18} /> Generate Strategy</>}
                </button>
                {errorStrategy && <p className="text-sm text-rose-400 flex items-center gap-1.5"><FiAlertCircle size={14} /> {errorStrategy}</p>}
              </div>

              {/* Strategy Result */}
              {strategyResult && (
                <div className="space-y-6">
                  {/* Content Calendar */}
                  <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
                    <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                      <FiCalendar size={18} className="text-violet-400" /> Content Calendar
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-gray-800">
                            <th className="text-left py-2.5 px-3 text-gray-500 font-medium">Day</th>
                            <th className="text-left py-2.5 px-3 text-gray-500 font-medium">Type</th>
                            <th className="text-left py-2.5 px-3 text-gray-500 font-medium">Topic</th>
                            <th className="text-left py-2.5 px-3 text-gray-500 font-medium">Platform</th>
                            <th className="text-left py-2.5 px-3 text-gray-500 font-medium">Priority</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                          {safeArray(strategyResult.calendar).map((item, i) => {
                            const priorityColors: Record<string, string> = {
                              'High': 'text-rose-400 bg-rose-600/10',
                              'Medium': 'text-amber-400 bg-amber-600/10',
                              'Low': 'text-emerald-400 bg-emerald-600/10',
                            }
                            return (
                              <tr key={i} className="hover:bg-gray-800/50">
                                <td className="py-2.5 px-3 text-gray-300">{item.day}</td>
                                <td className="py-2.5 px-3 text-gray-300">{item.content_type}</td>
                                <td className="py-2.5 px-3 text-white font-medium">{item.topic}</td>
                                <td className="py-2.5 px-3 text-gray-400">{item.platform}</td>
                                <td className="py-2.5 px-3">
                                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${priorityColors[item.priority] || 'text-gray-400 bg-gray-800'}`}>
                                    {item.priority}
                                  </span>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Two Column: Trending + Content Mix */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Trending Topics */}
                    <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
                      <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                        <FiTrendingUp size={18} className="text-violet-400" /> Trending Topics
                      </h3>
                      <div className="space-y-2">
                        {safeArray(strategyResult.trending_topics).map((topic, i) => (
                          <div key={i} className="flex items-center gap-3 px-3 py-2 bg-gray-800 rounded-lg">
                            <span className="w-6 h-6 rounded-full bg-violet-600/20 text-violet-400 text-xs flex items-center justify-center font-medium">{i + 1}</span>
                            <span className="text-sm text-gray-300">{topic}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Content Mix */}
                    <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
                      <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                        <FiBarChart2 size={18} className="text-violet-400" /> Content Mix
                      </h3>
                      <div className="space-y-4">
                        {[
                          { label: 'Blog', pct: strategyResult.content_mix.blog_percentage, color: 'bg-indigo-500' },
                          { label: 'Social', pct: strategyResult.content_mix.social_percentage, color: 'bg-sky-500' },
                          { label: 'Email', pct: strategyResult.content_mix.email_percentage, color: 'bg-amber-500' },
                        ].map(bar => (
                          <div key={bar.label}>
                            <div className="flex justify-between text-sm mb-1">
                              <span className="text-gray-300">{bar.label}</span>
                              <span className="text-gray-400">{bar.pct}%</span>
                            </div>
                            <div className="w-full h-2.5 bg-gray-800 rounded-full overflow-hidden">
                              <div className={`h-full ${bar.color} rounded-full transition-all duration-500`} style={{ width: `${bar.pct}%` }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Distribution Priorities */}
                  <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
                    <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                      <FiLayers size={18} className="text-violet-400" /> Distribution Priorities
                    </h3>
                    <div className="space-y-2">
                      {safeArray(strategyResult.distribution_priorities).map((prio, i) => (
                        <div key={i} className="flex items-center gap-3 text-sm">
                          <span className="w-6 h-6 rounded bg-violet-600/20 text-violet-400 text-xs flex items-center justify-center font-bold">{i + 1}</span>
                          <span className="text-gray-300">{prio}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* KPI Targets */}
                  <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
                    <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                      <FiStar size={18} className="text-violet-400" /> KPI Targets
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-gray-800">
                            <th className="text-left py-2.5 px-3 text-gray-500 font-medium">Metric</th>
                            <th className="text-left py-2.5 px-3 text-gray-500 font-medium">Target</th>
                            <th className="text-left py-2.5 px-3 text-gray-500 font-medium">Benchmark</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                          {safeArray(strategyResult.kpi_targets).map((kpi, i) => (
                            <tr key={i} className="hover:bg-gray-800/50">
                              <td className="py-2.5 px-3 text-white font-medium">{kpi.metric}</td>
                              <td className="py-2.5 px-3 text-emerald-400">{kpi.target}</td>
                              <td className="py-2.5 px-3 text-gray-400">{kpi.benchmark}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Repurposing Ideas */}
                  <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
                    <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                      <FiRefreshCw size={18} className="text-violet-400" /> Repurposing Ideas
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {safeArray(strategyResult.repurposing_ideas).map((idea, i) => (
                        <div key={i} className="flex items-start gap-3 px-4 py-3 bg-gray-800 rounded-lg">
                          <FiChevronRight size={14} className="text-violet-400 mt-0.5 shrink-0" />
                          <span className="text-sm text-gray-300">{idea}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Save */}
                  <button
                    onClick={() => {
                      saveToLibrary('strategy', `Strategy: ${stratNiche.slice(0, 50)}`, `${stratGoals.join(', ')} strategy plan`, strategyResult)
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-700 rounded-lg text-sm text-white transition-colors"
                  >
                    <FiSave size={16} /> Save to Library
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ═══════════════════════ CONTENT LIBRARY ═══════════════════════ */}
          {activePage === 'library' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-white flex items-center gap-3">
                    <FiBookOpen size={24} className="text-indigo-400" /> Content Library
                  </h1>
                  <p className="text-gray-400 mt-1">{library.length} saved items</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setLibraryView('grid')}
                    className={`p-2 rounded-lg transition-colors ${libraryView === 'grid' ? 'bg-gray-800 text-white' : 'text-gray-500 hover:text-gray-300'}`}
                  >
                    <FiGrid size={18} />
                  </button>
                  <button
                    onClick={() => setLibraryView('list')}
                    className={`p-2 rounded-lg transition-colors ${libraryView === 'list' ? 'bg-gray-800 text-white' : 'text-gray-500 hover:text-gray-300'}`}
                  >
                    <FiList size={18} />
                  </button>
                </div>
              </div>

              {/* Filter Tabs */}
              <div className="flex gap-1 bg-gray-900 rounded-xl border border-gray-800 p-1 overflow-x-auto">
                {[
                  { key: 'all' as const, label: 'All' },
                  { key: 'blog' as const, label: 'Blog' },
                  { key: 'social' as const, label: 'Social' },
                  { key: 'email' as const, label: 'Email' },
                  { key: 'image' as const, label: 'Image' },
                  { key: 'strategy' as const, label: 'Strategy' },
                ].map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => setLibraryFilter(tab.key)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      libraryFilter === tab.key
                        ? 'bg-gray-800 text-white'
                        : 'text-gray-500 hover:text-gray-300'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Library Items */}
              {filteredLibrary.length === 0 ? (
                <div className="bg-gray-900 rounded-xl border border-gray-800 p-12 text-center">
                  <FiBookOpen size={40} className="mx-auto mb-3 text-gray-700" />
                  <p className="text-gray-500">No saved content yet.</p>
                  <p className="text-gray-600 text-sm mt-1">Generate content and click "Save to Library" to add items here.</p>
                </div>
              ) : (
                <div className={libraryView === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-3'}>
                  {filteredLibrary.map(item => (
                    <div
                      key={item.id}
                      className="bg-gray-900 rounded-xl border border-gray-800 hover:border-gray-700 transition-colors overflow-hidden"
                    >
                      <div className="p-4">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2 min-w-0">
                            {typeIconMap[item.type]}
                            <span className="text-xs font-medium text-gray-500 uppercase">{item.type}</span>
                          </div>
                          <button
                            onClick={() => setLibrary(prev => prev.filter(x => x.id !== item.id))}
                            className="p-1 rounded hover:bg-gray-800 text-gray-600 hover:text-rose-400 transition-colors shrink-0"
                          >
                            <FiTrash2 size={14} />
                          </button>
                        </div>
                        <h3 className="text-sm font-medium text-white truncate">{item.title}</h3>
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{item.preview}</p>
                        <div className="flex items-center justify-between mt-3">
                          <span className="text-xs text-gray-600">
                            {new Date(item.createdAt).toLocaleDateString()}
                          </span>
                          <button
                            onClick={() => setExpandedItem(expandedItem === item.id ? null : item.id)}
                            className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1"
                          >
                            <FiEye size={12} /> {expandedItem === item.id ? 'Collapse' : 'View'}
                          </button>
                        </div>
                      </div>
                      {expandedItem === item.id && (
                        <div className="border-t border-gray-800 p-4 bg-gray-950">
                          <pre className="text-xs text-gray-400 whitespace-pre-wrap overflow-auto max-h-64">
                            {JSON.stringify(item.data, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </main>
    </div>
  )
}
